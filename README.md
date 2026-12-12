# Awais Digital Studio

Independent design and web development studio website (`https://www.awaisdigitalstudio.com`) built with React, TypeScript, Vite, Tailwind CSS, Firebase, Resend, Cloudflare Turnstile, Anthropic Claude, and Vercel Serverless Functions.

## Deploy on Vercel

1. **Connect Repository**
   - Import the project into Vercel with the **Vite** framework preset (`npm run build`, output directory `dist`).
   - `/api/*.ts` runs automatically as Vercel Node.js Functions.

2. **Add Environment Variables in Vercel**
   Go to **Vercel Dashboard -> Project -> Settings -> Environment Variables** and add every variable from `.env.example`:

   - **Client Firebase SDK (`VITE_*`, safe for browser bundle)**
     Found in **Firebase Console -> Project settings -> Your apps -> Web app config**:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_FIREBASE_DATABASE_ID` (set to your Firestore database ID if using a named database; leave `(default)` if using the default database)

   - **Site & Turnstile Client**
     - `VITE_SITE_URL`: `https://www.awaisdigitalstudio.com`
     - `VITE_TURNSTILE_SITE_KEY`: Public Site Key from **Cloudflare Dashboard -> Turnstile -> Add widget (Managed)**

   - **Server Secrets (Never prefix with `VITE_`)**
     - `FIREBASE_SERVICE_ACCOUNT_BASE64`: Download JSON key from **Firebase Console -> Project settings -> Service accounts -> Generate new private key**, then base64-encode the file contents on a single line:
       ```bash
       base64 -w 0 service-account.json
       ```
     - `FIREBASE_DATABASE_ID`: Same Firestore database ID used above
     - `RESEND_API_KEY`: API key from **Resend Dashboard -> API Keys**
     - `FROM_EMAIL`: Verified sender address, e.g. `Awais Digital Studio <hello@awaisdigitalstudio.com>` (or `Awais Digital Studio <onboarding@resend.dev>` while testing)
     - `NOTIFY_EMAIL`: One or two comma-separated email addresses to receive inquiry alerts
     - `TURNSTILE_SECRET_KEY`: Secret Key from **Cloudflare Dashboard -> Turnstile**
     - `ANTHROPIC_API_KEY`: API key from **Anthropic Console** for the AI chat assistant
     - `SITE_URL`: `https://www.awaisdigitalstudio.com`

3. **Redeploy After Changing Environment Variables**
   `VITE_*` variables are compiled into the static bundle during `npm run build`. After adding or updating any environment variable in Vercel, trigger **Deployments -> Redeploy** (with build cache cleared if updating `VITE_*` values).

4. **Firebase Authorized Domains & Sign-In Providers**
   In **Firebase Console -> Authentication -> Settings -> Authorized domains**, add:
   - `www.awaisdigitalstudio.com`
   - `awaisdigitalstudio.com`
   - Any Vercel preview domain you test with (`*.vercel.app` or specific preview host)
   In **Authentication -> Sign-in method**, ensure both **Google** and **Email/Password** are enabled.
