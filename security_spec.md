# Security Specification & Payload-First Verification

## 1. Data Invariants
1. **Public Read Isolation**: Only catalog collections (`services`, `packages`, `projects_showcase`, `faqs`, `knowledge_base`, `settings/public`, and `testimonials` where `approved == true`) are readable without authentication.
2. **PII & Transcript Protection**: `inquiries`, `chat_conversations`, `client_projects`, `media`, `activity_logs`, `trash`, and `admins` NEVER expose `read`, `list`, or `delete` access to unauthenticated visitors or non-admin users.
3. **Inquiry Create-Only Gate**: Unauthenticated visitors (and server inquiry tool submissions) may ONLY `create` documents in `inquiries/{inquiryId}` when:
   - `id` matches `^[a-zA-Z0-9_-]+$` (`<= 128` chars)
   - Required fields (`name`, `email`, `service`, `budget`, `message`, `status`, `createdAt`) exist and NO unexpected shadow keys exist (`hasOnly`)
   - `status` is strictly `'New'`
   - `source` (if supplied) is `'Contact form'` or `'AI chat'`
   - `createdAt == request.time` (server timestamp enforced)
   - Email matches valid email pattern and string bounds are respected.
4. **Chat Conversation Session Isolation**: Public clients/server may create a `chat_conversations/{convId}` doc with a random 16..128 char `sessionToken`, and may ONLY update `'transcript'`, `'messageCount'`, `'linkedInquiryId'`, and `'updatedAt'` when `incoming().sessionToken == existing().sessionToken`. Public `get` and `list` remain completely denied.
5. **Admin Authorization**: `isAdmin()` requires `request.auth != null`, `request.auth.token.email_verified == true`, and either `request.auth.token.email == 'danishdanishawais1@gmail.com'` or an existing `admins/$(request.auth.uid)` document.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Inquiry Read**: `GET /inquiries/inq_1` -> `PERMISSION_DENIED`.
2. **Unauthenticated Chat Transcript List**: `LIST /chat_conversations` -> `PERMISSION_DENIED`.
3. **Cross-Session Chat Overwrite**: `UPDATE /chat_conversations/conv_other` with wrong `sessionToken` -> `PERMISSION_DENIED`.
4. **Chat Session Token Hijack**: `UPDATE /chat_conversations/conv_1` modifying `sessionToken` or `dateKey` -> `PERMISSION_DENIED`.
5. **Inquiry Status Forgery on Create**: `CREATE /inquiries/inq_bad` with `status: "Won"` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection on Inquiry**: `CREATE /inquiries/inq_shadow` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Timestamp Backdating**: `CREATE /chat_conversations/conv_bad` with client string `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
8. **Oversized Transcript DoS**: `CREATE /chat_conversations/conv_big` with `transcript` > 15000 chars -> `PERMISSION_DENIED`.
9. **Unverified Email Spoof Attack**: Authenticated user with `email: "danishdanishawais1@gmail.com"` and `email_verified: false` reading `chat_conversations` -> `PERMISSION_DENIED`.
10. **Public Write to Knowledge Base / Settings**: Unauthenticated `UPDATE /knowledge_base/kb_1` or `/settings/public` -> `PERMISSION_DENIED`.
11. **Self-Assigned Admin Escalation**: Non-admin user `CREATE /admins/{uid}` -> `PERMISSION_DENIED`.
12. **Client Project / Activity Log Snooping**: Non-admin authenticated user `LIST /client_projects` or `LIST /activity_logs` -> `PERMISSION_DENIED`.
