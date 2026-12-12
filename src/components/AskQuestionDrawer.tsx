import React, { startTransition, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, MessageCircle, Send, X } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { usePrefersReducedMotion } from './MotionPrimitives';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  showWhatsappCta?: boolean;
}

interface StoredChatSession {
  sessionId: string;
  sessionToken: string;
  messages: ChatMessage[];
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const SESSION_KEY = 'awais_chat_session_v1';
const MAX_MESSAGE_CHARS = 500;
const MAX_TURNS = 20;

function generateRandomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  window.crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const AskQuestionDrawer: React.FC = () => {
  const { settings } = useStudioData();
  const reduced = usePrefersReducedMotion();
  const navigate = useNavigate();

  const chatEnabled = settings.chatEnabled !== false;
  const greetingText =
    settings.chatGreeting?.trim() ||
    'Hello. Ask me about logo design, custom websites, starting prices, or how projects work at Awais Digital Studio.';
  const quickReplies =
    Array.isArray(settings.chatQuickReplies) && settings.chatQuickReplies.length > 0
      ? settings.chatQuickReplies.slice(0, 3)
      : ['Logo design pricing', 'Website cost', 'How does the process work?'];

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState(settings.turnstileSiteKey || '');
  const [turnstileRequired, setTurnstileRequired] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [statusError, setStatusError] = useState('');

  const [sessionId, setSessionId] = useState<string>('');
  const [sessionToken, setSessionToken] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);

  const cleanWa = settings.whatsapp.replace(/[^0-9]/g, '');
  const waPrefillUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello Awais Digital Studio, I would like to discuss a project.',
  )}`;
  const waHumanUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello Awais, I was chatting on your website and would like to speak with you directly.',
  )}`;

  // Initialize / restore sessionStorage conversation
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredChatSession;
        if (parsed?.sessionId && parsed?.sessionToken && Array.isArray(parsed.messages)) {
          setSessionId(parsed.sessionId);
          setSessionToken(parsed.sessionToken);
          setMessages(parsed.messages);
          return;
        }
      }
    } catch {}

    const newId = `conv_${generateRandomHex(12)}`;
    const newToken = generateRandomHex(24);
    const initial: ChatMessage[] = [{ id: 'greet', role: 'assistant', content: greetingText }];
    setSessionId(newId);
    setSessionToken(newToken);
    setMessages(initial);
  }, [greetingText]);

  // Persist session updates during current tab session only
  useEffect(() => {
    if (!sessionId || !sessionToken || messages.length === 0) return;
    try {
      const payload: StoredChatSession = { sessionId, sessionToken, messages };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch {}
  }, [sessionId, sessionToken, messages]);

  // Check server Turnstile status once when chat opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/chat/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setTurnstileRequired(Boolean(data.turnstileRequired));
        if (data.turnstileSiteKey) setTurnstileSiteKey(data.turnstileSiteKey);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open]);

  // Load & render Cloudflare Turnstile only when site key is configured and drawer opens
  useEffect(() => {
    const activeSiteKey = (turnstileSiteKey || settings.turnstileSiteKey || '').trim();
    if (!open || !activeSiteKey) return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileContainerRef.current) return;
      if (turnstileWidgetIdRef.current) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {}
      }
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: activeSiteKey,
        theme: 'light',
        size: 'flexible',
        callback: (token: string) => {
          setTurnstileToken(token);
          setStatusError('');
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else if (!document.getElementById('cf-turnstile-script')) {
      const script = document.createElement('script');
      script.id = 'cf-turnstile-script';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    }

    return () => {
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {}
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [open, turnstileSiteKey, settings.turnstileSiteKey]);

  // Lock background scroll on mobile when full-screen chat drawer is open
  useEffect(() => {
    if (!open) return;
    const isMobile = window.innerWidth < 768;
    if (!isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Auto-scroll smoothly when messages stream
  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }, [messages, streaming, open, reduced]);

  const userTurns = messages.filter((m) => m.role === 'user').length;
  const activeTurnstileKey = (turnstileSiteKey || settings.turnstileSiteKey || '').trim();
  const needsTurnstileToken = Boolean(turnstileRequired && activeTurnstileKey && !turnstileToken);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!trimmed || streaming) return;

    if (userTurns >= MAX_TURNS) {
      setMessages((prev) => [
        ...prev,
        {
          id: `lim_${Date.now()}`,
          role: 'assistant',
          content:
            'This chat has reached the 20-message session limit. Please message Awais directly on WhatsApp or send your details on the Contact page.',
          showWhatsappCta: true,
        },
      ]);
      return;
    }

    if (needsTurnstileToken) {
      setStatusError('Please complete the verification check below first.');
      return;
    }

    setStatusError('');
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const assistantMsgId = `a_${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
    };

    const historyForApi = [...messages.filter((m) => m.id !== 'greet'), userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setInput('');
    setStreaming(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          sessionId,
          sessionToken,
          turnstileToken,
        }),
      });

      if (!resp.ok || !resp.body) {
        const errJson = await resp.json().catch(() => ({}));
        throw new Error(errJson.error || 'Assistant unavailable');
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const applyDelta = (chunk: string, showWhatsapp = false) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: m.content + chunk,
                  ...(showWhatsapp ? { showWhatsappCta: true } : {}),
                }
              : m,
          ),
        );
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine.startsWith('data:')) continue;
          const payloadStr = trimmedLine.slice(5).trim();
          if (!payloadStr) continue;
          try {
            const evt = JSON.parse(payloadStr);
            if (evt.type === 'delta' && typeof evt.text === 'string') {
              applyDelta(evt.text);
            } else if ((evt.type === 'fallback' || evt.type === 'limit') && evt.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: evt.text, showWhatsappCta: true }
                    : m,
                ),
              );
            }
          } catch {}
        }
      }
    } catch (err: any) {
      const fallbackText =
        err?.message && err.message !== 'Assistant unavailable'
          ? err.message
          : 'The assistant is unavailable right now, please message me on WhatsApp.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: fallbackText,
                showWhatsappCta: true,
              }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.reset(turnstileWidgetIdRef.current);
          setTurnstileToken('');
        } catch {}
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const showQuickChips = messages.length <= 1 && !streaming;

  return (
    <>
      {/* Desktop Chat Launcher */}
      {chatEnabled && !open && (
        <div className="hidden md:block fixed bottom-6 right-6 z-30">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[#0B1F3A] text-white border border-white/15 shadow-md hover:bg-[#07152B] transition-all duration-75 active:scale-[0.97] text-sm font-medium cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-[#9CC3E8]" />
            <span>Ask about our services</span>
          </button>
        </div>
      )}

      {/* Mobile Launchers: Chat stacked cleanly ABOVE WhatsApp, zero overlap */}
      {!open && (
        <div
          className="md:hidden fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          {chatEnabled && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Ask about our services"
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-white text-[#0B1F3A] border border-[#E3E9F2] shadow-md text-xs font-semibold cursor-pointer transition-transform duration-75 active:scale-[0.97]"
            >
              <MessageCircle className="w-4 h-4 text-[#0B1F3A]" />
              <span>Ask AI</span>
            </button>
          )}
          <a
            href={waPrefillUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message on WhatsApp"
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[#0B1F3A] text-white border border-white/15 shadow-md text-xs font-semibold transition-transform duration-75 active:scale-[0.97]"
          >
            <MessageCircle className="w-4 h-4 text-[#9CC3E8]" />
            <span>WhatsApp</span>
          </a>
        </div>
      )}

      {/* Responsive Chat Drawer (Full screen 100dvh on mobile, 380px card on desktop) */}
      {open && chatEnabled && (
        <div className="fixed inset-0 md:inset-auto md:bottom-6 md:right-6 z-50 flex items-end justify-end pointer-events-none">
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Ask about our services"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            className="pointer-events-auto w-full h-[100dvh] md:w-[380px] md:h-[min(640px,84dvh)] bg-white text-[#0B1F3A] md:rounded-[12px] md:border md:border-[#E3E9F2] md:shadow-xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#0B1F3A] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="font-display text-lg text-white leading-tight truncate">
                  Ask about our services
                </h2>
                <p className="text-xs text-[#9CC3E8] mt-0.5">
                  AI assistant · Awais Digital Studio
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="w-11 h-11 rounded-[8px] border border-white/15 inline-flex items-center justify-center text-white hover:bg-white/10 transition-all duration-75 active:scale-[0.95] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Feed (stable height on mobile keyboards) */}
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#F6F8FB]">
              {messages.map((m) => {
                const isUser = m.role === 'user';
                const showTyping = !isUser && m.content === '' && streaming;

                return (
                  <div
                    key={m.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[86%] rounded-[10px] px-3.5 py-2.5 text-sm leading-relaxed space-y-2.5 ${
                        isUser
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-white text-[#0B1F3A] border border-[#E3E9F2]'
                      }`}
                    >
                      {showTyping ? (
                        <div className="flex items-center gap-1.5 py-1" aria-label="Typing">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#5B6B82] animate-bounce [animation-delay:-0.2s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#5B6B82] animate-bounce [animation-delay:-0.1s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#5B6B82] animate-bounce" />
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap break-words">{m.content}</p>
                      )}

                      {m.showWhatsappCta && (
                        <a
                          href={waPrefillUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-[8px] bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#07152B] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#9CC3E8]" />
                          <span>Message on WhatsApp</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* 3 Quick-reply chips at start of session */}
              {showQuickChips && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {quickReplies.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendMessage(chip)}
                      className="min-h-[38px] px-3 py-1.5 rounded-[8px] bg-white border border-[#E3E9F2] hover:border-[#0B1F3A] text-xs font-medium text-[#0B1F3A] transition-all duration-75 active:scale-[0.97] text-left cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Footer: Input + Always-Visible Actions + Privacy Notice */}
            <div className="bg-white border-t border-[#E3E9F2] px-4 pt-3 pb-3.5 space-y-2.5 shrink-0">
              {activeTurnstileKey && (
                <div ref={turnstileContainerRef} className="min-h-[32px]" />
              )}

              {statusError && (
                <p role="alert" className="text-xs text-[#0B1F3A] bg-[#F6F8FB] px-3 py-2 rounded-[6px] border border-[#E3E9F2]">
                  {statusError}
                </p>
              )}

              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  maxLength={MAX_MESSAGE_CHARS}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about logos, websites, or pricing..."
                  aria-label="Ask a question"
                  className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-[8px] bg-[#F6F8FB] border border-[#E3E9F2] focus:border-[#0B1F3A] text-base sm:text-sm text-[#0B1F3A] placeholder:text-[#5B6B82]/70"
                />
                <button
                  type="submit"
                  disabled={streaming || !input.trim()}
                  aria-label="Send message"
                  className="w-11 h-11 rounded-[8px] bg-[#0B1F3A] text-white inline-flex items-center justify-center disabled:opacity-45 hover:bg-[#07152B] transition-all duration-75 active:scale-[0.95] cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {input.length > 400 && (
                <p className="text-[11px] text-[#5B6B82] text-right tabular-nums">
                  {input.length}/{MAX_MESSAGE_CHARS}
                </p>
              )}

              {/* Always-visible action bar */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={waPrefillUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-2.5 rounded-[8px] border border-[#E3E9F2] hover:border-[#0B1F3A] bg-white text-[#0B1F3A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all duration-75 active:scale-[0.97] whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    startTransition(() => navigate('/contact'));
                  }}
                  className="min-h-[40px] px-2.5 rounded-[8px] bg-[#9CC3E8]/35 hover:bg-[#9CC3E8]/55 text-[#0B1F3A] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all duration-75 active:scale-[0.97] whitespace-nowrap cursor-pointer"
                >
                  <span>Start a project</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>

              {/* Human hand-off link + Privacy notice */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[#5B6B82]">
                <span>
                  AI assistant. Chats may be saved to respond to your inquiry.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      startTransition(() => navigate('/privacy'));
                    }}
                    className="underline text-[#0B1F3A] hover:text-[#5B6B82] cursor-pointer"
                  >
                    Privacy
                  </button>
                </span>
                <a
                  href={waHumanUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0B1F3A] hover:underline whitespace-nowrap"
                >
                  Talk to a human
                </a>
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
