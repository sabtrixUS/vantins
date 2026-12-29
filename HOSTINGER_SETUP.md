# Vantins — Hostinger Node.js deployment

Use a **Node.js Web App**, not the Advanced → Git PHP/HTML deployment. Copying the repository to `public_html` serves the raw `index.html` and TypeScript rather than a running app.

## Build settings

- Repository: `sabtrixUS/vantins`; branch: `main`; app root: `./`
- Framework preset: Next.js (full stack)
- Runtime: Node.js 22 (22.12+), or 24 if supported
- Package manager: npm (`npm ci`)
- Build: `npm run build` (`next build`)
- Output directory: `.next` if requested by Hostinger
- Start: `npm start` (`next start`); use the port assigned by the platform

Keep runtime secrets in Hostinger's environment configuration. The lead forms require `GHL_TRUCKING_WEBHOOK_URL`. The payment API uses PostgreSQL via `DATABASE_URL`; see `.env.example` and `PAYMENTS_SETUP.md`. Do not substitute a MySQL database or turn on live payments without the existing payment validation. Keep `PAYMENT_CHECKOUT_ENABLED` and `PAYMENT_AUTHORIZATION_APPROVED` false until the authorized end-to-end Stripe test is complete.

The original Sites build remains available as `npm run build:sites`; the original ChatGPT-hosted project is separate and unchanged. `npm run build:pages` is a static GitHub Pages build and is not suitable for hosting the full Vantins payment and lead API.

Test on the temporary Node.js app URL first. Verify home, `/campaign`, `/application`, `/get-quote`, `/trucking/registro`, `/payment`, `/api/payments/config`, images and videos. Then move the custom domain after checking DNS, SSL, CRM webhook and payments. Never commit `.env` or any production credentials.
