import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb, getClientIp, verifyAdminRequest } from './_lib/firebaseAdmin';
import {
  checkIpRateLimit,
  isValidEmail,
  saveAndNotifyInquiry,
  verifyTurnstileToken,
} from './_lib/inquiryService';
import { buildClaudeSystemPrompt, getStudioContext } from './_lib/studioContext';

const dailyMemoryCounter = { dateKey: '', count: 0 };

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeSessionProof(sessionId: string, sessionToken: string): string {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || 'awais-chat-fallback';
  return crypto
    .createHmac('sha256', secret)
    .update(`${sessionId}:${sessionToken}`)
    .digest('hex');
}

function verifySessionProof(sessionId: string, sessionToken: string, proof?: string): boolean {
  if (!proof || typeof proof !== 'string') return false;
  const expected = makeSessionProof(sessionId, sessionToken);
  if (proof.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(proof), Buffer.from(expected));
}

async function incrementAndCheckDailyCap(dateKey: string, dailyCap: number): Promise<boolean> {
  if (dailyCap <= 0) return false;
  const db = getAdminDb();
  if (db) {
    try {
      const ref = db.collection('rate_limits').doc(`chat_daily_${dateKey}`);
      return await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const current = Number(snap.data()?.count || 0);
        if (current >= dailyCap) {
          return true;
        }
        tx.set(ref, { count: current + 1, dateKey, updatedAt: Date.now() }, { merge: true });
        return false;
      });
    } catch (err) {
      console.warn('[DAILY CAP FALLBACK]:', err);
    }
  }

  if (dailyMemoryCounter.dateKey !== dateKey) {
    dailyMemoryCounter.dateKey = dateKey;
    dailyMemoryCounter.count = 0;
  }
  if (dailyMemoryCounter.count >= dailyCap) return true;
  dailyMemoryCounter.count += 1;
  return false;
}

async function streamAnthropicTurn(params: {
  apiKey: string;
  model: string;
  system: string;
  messages: Array<{ role: 'user' | 'assistant'; content: any }>;
  tools: any[];
  onTextDelta: (chunk: string) => void;
}): Promise<{
  text: string;
  stopReason: string;
  toolUses: Array<{ id: string; name: string; input: any }>;
  rawContentBlocks: any[];
}> {
  const resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: params.model,
      max_tokens: 500,
      stream: true,
      system: params.system,
      messages: params.messages,
      tools: params.tools,
    }),
  });

  if (!resp.ok || !resp.body) {
    const errBody = await resp.text().catch(() => '');
    throw new Error(`Anthropic API error ${resp.status}: ${errBody.slice(0, 300)}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let stopReason = 'end_turn';
  let fullText = '';

  const blockState: Record<
    number,
    { type: 'text' | 'tool_use'; text?: string; id?: string; name?: string; inputJson?: string }
  > = {};

  const processEventData = (rawJson: string) => {
    if (!rawJson || rawJson === '[DONE]') return;
    let evt: any;
    try {
      evt = JSON.parse(rawJson);
    } catch {
      return;
    }

    if (evt.type === 'content_block_start' && typeof evt.index === 'number') {
      const cb = evt.content_block;
      if (cb?.type === 'text') {
        blockState[evt.index] = { type: 'text', text: '' };
      } else if (cb?.type === 'tool_use') {
        blockState[evt.index] = {
          type: 'tool_use',
          id: cb.id,
          name: cb.name,
          inputJson: '',
        };
      }
    } else if (evt.type === 'content_block_delta' && typeof evt.index === 'number') {
      const target = blockState[evt.index];
      if (!target) return;
      if (evt.delta?.type === 'text_delta' && typeof evt.delta.text === 'string') {
        target.text = (target.text || '') + evt.delta.text;
        fullText += evt.delta.text;
        params.onTextDelta(evt.delta.text);
      } else if (
        evt.delta?.type === 'input_json_delta' &&
        typeof evt.delta.partial_json === 'string'
      ) {
        target.inputJson = (target.inputJson || '') + evt.delta.partial_json;
      }
    } else if (evt.type === 'message_delta' && evt.delta?.stop_reason) {
      stopReason = evt.delta.stop_reason;
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data:')) {
        processEventData(trimmed.slice(5).trim());
      }
    }
  }
  if (buffer.trim().startsWith('data:')) {
    processEventData(buffer.trim().slice(5).trim());
  }

  const rawContentBlocks: any[] = [];
  const toolUses: Array<{ id: string; name: string; input: any }> = [];
  const indices = Object.keys(blockState)
    .map(Number)
    .sort((a, b) => a - b);

  for (const idx of indices) {
    const b = blockState[idx];
    if (b.type === 'text' && b.text) {
      rawContentBlocks.push({ type: 'text', text: b.text });
    } else if (b.type === 'tool_use' && b.id && b.name) {
      let parsedInput: any = {};
      try {
        parsedInput = b.inputJson ? JSON.parse(b.inputJson) : {};
      } catch {
        parsedInput = {};
      }
      rawContentBlocks.push({
        type: 'tool_use',
        id: b.id,
        name: b.name,
        input: parsedInput,
      });
      toolUses.push({ id: b.id, name: b.name, input: parsedInput });
    }
  }

  return { text: fullText, stopReason, toolUses, rawContentBlocks };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const {
    messages = [],
    sessionId,
    sessionToken,
    sessionProof,
    turnstileToken,
    adminTest = false,
    modelOverride,
  } = (req.body || {}) as Record<string, any>;

  const isAdminTest = Boolean(adminTest) && Boolean(await verifyAdminRequest(req));

  const initSse = () => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
    }
  };
  const sendSse = (payload: Record<string, any>) => {
    initSse();
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Messages array is required.' });
  }

  const sanitizedMessages: Array<{ role: 'user' | 'assistant'; content: string }> = messages
    .filter(
      (m: any) =>
        m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0,
    )
    .slice(-40)
    .map((m: any) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1500),
    }));

  const lastUserMsg = sanitizedMessages[sanitizedMessages.length - 1];
  if (!lastUserMsg || lastUserMsg.role !== 'user') {
    return res.status(400).json({ error: 'Last message must be from the visitor.' });
  }
  if (lastUserMsg.content.length > 500) {
    return res.status(400).json({ error: 'Message must be 500 characters or fewer.' });
  }

  const userTurnCount = sanitizedMessages.filter((m) => m.role === 'user').length;
  if (userTurnCount > 20) {
    sendSse({
      type: 'limit',
      text: 'This chat has reached the 20-message limit. Please continue directly on WhatsApp or start a project on the Contact page.',
    });
    return res.end();
  }

  const ctx = await getStudioContext(isAdminTest);
  if (ctx.settings?.chatEnabled === false && !isAdminTest) {
    sendSse({
      type: 'fallback',
      text: 'The assistant is unavailable right now, please message me on WhatsApp.',
    });
    return res.end();
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!anthropicKey) {
    sendSse({
      type: 'fallback',
      text: 'The assistant is unavailable right now, please message me on WhatsApp.',
    });
    return res.end();
  }

  const clientIp = getClientIp(req);
  const validSessionId =
    typeof sessionId === 'string' && /^[a-zA-Z0-9_-]{8,128}$/.test(sessionId)
      ? sessionId
      : '';
  const validSessionToken =
    typeof sessionToken === 'string' && sessionToken.length >= 16 ? sessionToken : '';

  const adminDb = getAdminDb();

  // Turnstile verification before calling Anthropic (verified on first turn, then proof/session checked)
  let issuedSessionProof: string | undefined;
  let sessionTurnstileVerified = false;

  if (!isAdminTest && process.env.TURNSTILE_SECRET_KEY?.trim()) {
    const proofValid =
      validSessionId &&
      validSessionToken &&
      verifySessionProof(validSessionId, validSessionToken, sessionProof);

    let dbSessionVerified = false;
    if (!proofValid && adminDb && validSessionId && validSessionToken) {
      try {
        const snap = await adminDb.collection('chat_conversations').doc(validSessionId).get();
        if (
          snap.exists &&
          snap.data()?.sessionToken === validSessionToken &&
          snap.data()?.turnstileVerified === true
        ) {
          dbSessionVerified = true;
        }
      } catch {}
    }

    if (proofValid || dbSessionVerified) {
      sessionTurnstileVerified = true;
    } else {
      const check = await verifyTurnstileToken(
        typeof turnstileToken === 'string' ? turnstileToken : undefined,
        clientIp,
      );
      if (!check.ok) {
        return res.status(403).json({
          code: 'turnstile_failed',
          error: 'Please complete the human check',
        });
      }
      sessionTurnstileVerified = true;
      if (validSessionId && validSessionToken) {
        issuedSessionProof = makeSessionProof(validSessionId, validSessionToken);
      }
    }
  }

  const hourlyLimit = Math.max(1, Math.min(500, Number(ctx.settings?.chatHourlyLimit) || 20));
  const dailyCap = Math.max(0, Math.min(50000, Number(ctx.settings?.chatDailyCap) || 300));
  const todayKey = getTodayDateKey();

  if (!isAdminTest) {
    const ipBlocked = await checkIpRateLimit({
      namespace: 'chat_ip',
      key: clientIp,
      maxRequests: hourlyLimit,
      windowMs: 60 * 60 * 1000,
    });
    const sessionBlocked = await checkIpRateLimit({
      namespace: 'chat_session',
      key: validSessionId || `anon_${clientIp}`,
      maxRequests: hourlyLimit,
      windowMs: 60 * 60 * 1000,
    });
    const dailyExceeded = await incrementAndCheckDailyCap(todayKey, dailyCap);

    if (ipBlocked || sessionBlocked || dailyExceeded) {
      sendSse({
        type: 'limit',
        text: 'You have reached the chat message limit for now. Please message Awais directly on WhatsApp and he will reply personally.',
      });
      return res.end();
    }
  }

  if (issuedSessionProof) {
    sendSse({ type: 'verified', sessionProof: issuedSessionProof });
  }

  const modelName =
    isAdminTest && typeof modelOverride === 'string' && modelOverride.trim()
      ? modelOverride.trim().slice(0, 80)
      : typeof ctx.settings?.chatModel === 'string' && ctx.settings.chatModel.trim()
        ? ctx.settings.chatModel.trim().slice(0, 80)
        : 'claude-haiku-5-5';

  const systemPrompt = buildClaudeSystemPrompt(ctx);

  const createInquiryTool = {
    name: 'create_inquiry',
    description:
      'Save a qualified client inquiry for Awais Digital Studio ONLY after the visitor provides their name, a valid email address, the service needed, and a short description, and explicitly confirms they want their inquiry submitted.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Visitor full name' },
        email: { type: 'string', description: 'Visitor email address' },
        phone: { type: 'string', description: 'Optional visitor phone or WhatsApp number' },
        service: { type: 'string', description: 'Requested service name' },
        budget: { type: 'string', description: 'Mentioned budget or "To be discussed"' },
        message: { type: 'string', description: 'Short summary of what the visitor needs' },
      },
      required: ['name', 'email', 'service', 'message'],
    },
  };

  let assistantFullReply = '';
  let linkedInquiryId = '';

  const formatTranscript = (msgs: Array<{ role: string; content: string }>, finalReply: string) => {
    const rows = msgs.map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.content}`);
    if (finalReply) rows.push(`Assistant: ${finalReply}`);
    return rows.join('\n\n').slice(0, 14800);
  };

  try {
    const firstTurn = await streamAnthropicTurn({
      apiKey: anthropicKey,
      model: modelName,
      system: systemPrompt,
      messages: sanitizedMessages,
      tools: [createInquiryTool],
      onTextDelta: (chunk) => {
        assistantFullReply += chunk;
        sendSse({ type: 'delta', text: chunk });
      },
    });

    if (firstTurn.stopReason === 'tool_use' && firstTurn.toolUses.length > 0) {
      const toolResults: any[] = [];

      for (const toolCall of firstTurn.toolUses) {
        if (toolCall.name === 'create_inquiry') {
          const inp = toolCall.input || {};
          const cleanName = typeof inp.name === 'string' ? inp.name.trim() : '';
          const cleanEmail = typeof inp.email === 'string' ? inp.email.trim() : '';
          const cleanPhone = typeof inp.phone === 'string' ? inp.phone.trim().slice(0, 40) : '';
          const cleanService =
            typeof inp.service === 'string' && inp.service.trim()
              ? inp.service.trim()
              : 'Website Design';
          const cleanBudget =
            typeof inp.budget === 'string' && inp.budget.trim()
              ? inp.budget.trim().slice(0, 80)
              : 'From AI chat';
          const cleanMsg = typeof inp.message === 'string' ? inp.message.trim() : '';

          if (cleanName.length < 2 || !isValidEmail(cleanEmail) || cleanMsg.length < 5) {
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolCall.id,
              is_error: true,
              content:
                'Validation failed: a valid name, valid email address, and short project description are required.',
            });
          } else {
            const transcriptText = formatTranscript(sanitizedMessages, assistantFullReply);
            const saveRes = await saveAndNotifyInquiry({
              name: cleanName,
              email: cleanEmail,
              phone: cleanPhone || undefined,
              service: cleanService,
              budget: cleanBudget,
              message: cleanMsg,
              source: 'AI chat',
              sourcePage: '/chat',
              transcript: transcriptText,
            });

            linkedInquiryId = saveRes.inquiryId;
            sendSse({
              type: 'inquiry_created',
              inquiryId: saveRes.inquiryId,
              savedToDb: saveRes.saved,
            });
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolCall.id,
              content: JSON.stringify({
                success: true,
                inquiryId: saveRes.inquiryId,
                note: 'Inquiry saved and emailed to Awais. Confirm clearly that Awais will reply within 24 hours.',
              }),
            });
          }
        }
      }

      if (toolResults.length > 0) {
        await streamAnthropicTurn({
          apiKey: anthropicKey,
          model: modelName,
          system: systemPrompt,
          messages: [
            ...sanitizedMessages,
            { role: 'assistant', content: firstTurn.rawContentBlocks },
            { role: 'user', content: toolResults },
          ],
          tools: [createInquiryTool],
          onTextDelta: (chunk) => {
            assistantFullReply += chunk;
            sendSse({ type: 'delta', text: chunk });
          },
        });
      }
    }

    if (!isAdminTest && adminDb && validSessionId && validSessionToken) {
      try {
        const ref = adminDb.collection('chat_conversations').doc(validSessionId);
        const snap = await ref.get();
        const firstUser = sanitizedMessages.find((m) => m.role === 'user')?.content || '';
        const fullTranscript = formatTranscript(sanitizedMessages, assistantFullReply);

        if (!snap.exists) {
          await ref.set({
            id: validSessionId,
            sessionToken: validSessionToken.slice(0, 128),
            dateKey: todayKey,
            firstMessage: firstUser.slice(0, 500),
            transcript: fullTranscript,
            messageCount: Math.min(100, Math.max(1, userTurnCount)),
            turnstileVerified: sessionTurnstileVerified,
            ...(linkedInquiryId ? { linkedInquiryId } : {}),
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
          });
        } else {
          await ref.update({
            transcript: fullTranscript,
            messageCount: Math.min(100, Math.max(1, userTurnCount)),
            ...(sessionTurnstileVerified ? { turnstileVerified: true } : {}),
            ...(linkedInquiryId ? { linkedInquiryId } : {}),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('[CHAT CONVERSATION LOG NOTE]:', err);
      }
    }

    sendSse({ type: 'done' });
    return res.end();
  } catch (err) {
    console.error('[CLAUDE CHAT ERROR]:', err);
    sendSse({
      type: 'fallback',
      text: 'The assistant is unavailable right now, please message me on WhatsApp.',
    });
    return res.end();
  }
}
