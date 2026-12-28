# Devesh Dolas — Portfolio

Dark tactical HUD portfolio with a single-tree **Recruiter View** toggle, server-sanitized Markdown & Mermaid project dossiers, daily GitHub GraphQL Signal sync, Passkey + TOTP owner workspace, and DB-first Contact dispatch.

## Stack

- **Framework:** Next.js 16.5 (App Router, Cache Components, Turbopack, TypeScript)
- **Styling & Fonts:** Tailwind CSS 4 (`Newsreader`, `Plus Jakarta Sans`, `JetBrains Mono`, `Caveat` via `next/font/google`)
- **Database & Storage:** Neon PostgreSQL (`@prisma/client` / `prisma`) + Vercel Blob (`@vercel/blob`)
- **Authentication:** WebAuthn Passkeys (`@simplewebauthn/server` & `@simplewebauthn/browser`), RFC 6238 TOTP (`otplib`, AES-256-GCM encrypted at rest), single-use SHA-256 backup codes, and HMAC-SHA256 `pf_admin` sessions
- **Content & UX:** `next-mdx-remote`, `mermaid` (lazy client island), `motion`, `cmdk`, `resend`, `@vercel/analytics`
- **Testing:** Vitest (`npm test`)

## Local Development

1. Copy `.env.example` to `.env` and populate the required database, auth, and integration keys.
2. Apply database migrations and seed initial content:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Verification Gates

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```
