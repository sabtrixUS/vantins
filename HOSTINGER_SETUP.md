# Vantins — Hostinger Node.js deployment

Use a **Node.js Web App**, not the Advanced → Git PHP/HTML deployment. Copying the repository to `public_html` serves the raw `index.html` and TypeScript rather than a running app.

## Build settings

- Repository: `sabtrixUS/vantins`; branch: `main`; app root: `./`
- Framework preset: Next.js (full stack)
- Runtime: Node.js 22 (22.12+), or 24 if supported
- Package manager: npm (`npm ci`)
- Build: `npm run build` (`next build --webpack`)
- Output directory: `.next` if requested by Hostinger
- Start: `npm start` (`next start`); use the port assigned by the platform

Keep runtime secrets in Hostinger's environment configuration. The lead forms require `GHL_TRUCKING_WEBHOOK_URL`. The payment API supports Hostinger MySQL/MariaDB using `DATABASE_URL=mysql://...` or the five `DB_*` variables provided by hPanel. See `.env.example` and `PAYMENTS_SETUP.md`. The three payment tables are created automatically on the first database operation. Preserve the existing PostgreSQL database and migrate any historical payment rows before switching live checkout. Keep `PAYMENT_CHECKOUT_ENABLED` and `PAYMENT_AUTHORIZATION_APPROVED` false until the authorized end-to-end Stripe test is complete.

The original Sites build remains available as `npm run build:sites`; the original ChatGPT-hosted project is separate and unchanged. `npm run build:pages` is a static GitHub Pages build and is not suitable for hosting the full Vantins payment and lead API.

Test on the temporary Node.js app URL first. Verify home, `/campaign`, `/application`, `/get-quote`, `/trucking/registro`, `/payment`, `/api/payments/config`, images and videos. Then move the custom domain after checking DNS, SSL, CRM webhook and payments. Never commit `.env` or any production credentials.

Initialize and verify the database from the deployed Node.js environment with `npm run db:init`, or import `db/mysql-schema.sql` into the Vantins database in phpMyAdmin. The script creates missing tables without dropping existing data. Do not run it against an unrelated database.

If a previous deployment used Next.js Turbopack and failed during CSS or resource processing, redeploy the current main branch with `npm run build`. The package now selects Webpack and uses one static-generation worker; no page, style, asset or API is removed.
