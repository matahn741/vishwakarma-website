# Vishwakarma Designs

Silver ornaments storefront and online-only checkout for Vishwakarma Designs, built with Next.js 16, TypeScript, Tailwind CSS, Prisma and PostgreSQL.

## Local setup

1. Use Node.js 22.13+ and PostgreSQL. For local development, copy `.env.example` to `.env` and set `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_SITE_URL`.
2. Run `npm ci`, `npm run db:deploy`, and `npm run dev`. `npm run db:seed` is development-only and inserts sample catalog data.

## Setup in 10 minutes

Run `npm run setup` from a private terminal after installing Node 22.13+. The wizard generates application secrets, creates/links services, creates the private GitHub repository, stores deployment secrets, migrates the production database, creates the initial Super Admin, optionally enters real rates/products, configures Vercel domains and starts HTTPS checks. It never prints generated or entered secret values.

Have these ready once:

- Neon API key and the Neon organization ID shown in the console.
- A separate Neon branch/database URL for Vercel Preview (the wizard asks for this so preview builds never migrate the live production database).
- Upstash account email and API key.
- `gh`, Vercel, and EAS CLI accounts already authenticated; a Vercel automation token and Expo access token for GitHub Actions.
- Real silver rates and product details, plus live Razorpay key ID/secret/webhook secret, production SMTP credentials, bank transfer details, and Shiprocket credentials if using automated shipping.
- Optional but needed for all requested automations: Twilio credentials for consented WhatsApp/SMS, Cloudflare R2 credentials and an `age` recipient key for encrypted backups, Telegram bot/chat or owner email for alerts, Sentry DSNs, and a verified INR-per-gram rate API.

Cloud account authentication, domain DNS edits, payment/provider accounts, and the owner's real product data cannot be invented by the wizard. It prints the Vercel DNS instructions and `npm run doctor` shows any remaining configuration gaps. The GitHub schedules run in UTC: order expiry every 5 minutes, reminders every 10 minutes, and the 02:00 IST backup at 20:30 UTC.

## Scripts

- `npm run build` applies committed Prisma migrations, generates Prisma Client, and builds Next.js.
- `npm run check` runs ESLint, TypeScript checking, and the pricing calculation checks.
- `npm run test:e2e` runs Playwright storefront, checkout, product-page, health, and rate smoke tests.
- `npm run setup` runs the interactive infrastructure setup wizard; `npm run doctor` checks configuration, database and live endpoints without displaying secret values.
- `npm run monitor` and `npm run summary:daily` run the monitoring and daily business summary tasks.
- `npm run db:deploy` applies committed migrations.
- `npm run db:seed` seeds sample rates/products (repeatable).

Read [DEPLOY.md](./DEPLOY.md) and [docs/RUNBOOK.md](./docs/RUNBOOK.md) before using a production database or enabling live payments. The sample catalog and rates must be replaced with the business's actual inventory and prices.
