# Production deployment: vishwakarmadesigns.in

## Services and repository

1. Run `npm run setup` from an authenticated machine to create/link the private GitHub repository, Neon production database, Upstash, Vercel, EAS, and required repository secrets. Enter the separate Neon preview branch URL when prompted. The wizard does not commit `.env` or `.setup-state.json`.
2. Push to GitHub. `.github/workflows/ci.yml` runs lint, TypeScript, pricing/API/mobile tests, dependency audits, migration/build, and Playwright E2E. The Deploy workflow runs production migration and deployment only after checks pass. Require the `quality` check before merging.
3. The setup wizard creates managed PostgreSQL on Neon and Upstash Redis. Configure Vercel Blob, SMTP, Shiprocket, Twilio, Sentry and backup credentials in the corresponding environment variables when used.
4. Configure Razorpay test keys and add `https://vishwakarmadesigns.in/api/payments/webhook` for `payment.captured`. Keep the webhook secret separate from the API secret.

## Vercel environment

1. Import the GitHub repository in Vercel with the Next.js preset and production branch `main`.
2. Add the variables in `.env.example`. Generate a fresh `NEXTAUTH_SECRET` and two separate random 32+ character secrets for `MOBILE_JWT_ACCESS_SECRET` and `MOBILE_JWT_REFRESH_SECRET`; set `NEXTAUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `https://vishwakarmadesigns.in`.
3. Add database, Upstash, `CRON_SECRET`, Razorpay test keys, SMTP, Shiprocket, Blob, and NEFT bank details. Keep Production, Preview, and Development credentials separate.
4. Set build command to `npm run build`. It applies `prisma migrate deploy`, generates Prisma Client, and runs the optimized Next.js build. GitHub scheduled workflows handle expiry, reminders, rates, tracking, backups, maintenance, and monitoring. Confirm `/api/health` returns 200.

## First run and real catalog data

1. Run `npm run setup` from a trusted machine with the required GitHub, Vercel, EAS, Neon, Upstash, preview database, and owner credentials ready. The idempotent wizard creates or links the services, applies production migrations, creates the initial Super Admin without resetting an existing account, configures preview isolation, and asks whether to enter the real catalog and rates. It does not print secrets or commit `.env`.
2. Use the first-run catalog prompt or run `npm run setup:store` to enter real 999 and 925 rates and actual product details. Add images, stock, serviceable PIN codes, bank details, policy pages, and contact information before launch.
3. The development seed is only for local and CI use and refuses to run with `NODE_ENV=production`. Production deploys must not run `npm run db:seed`.
4. Setup pushes to `main`. The deployment workflow runs lint, type checks, pricing/API/mobile tests, dependency audits, migration/build, and Playwright E2E against a disposable CI database before production migrations and Vercel deployment. Require checks in GitHub branch protection as an additional merge safeguard.

## Domain and DNS

1. In Vercel → Project → Settings → Domains, add `vishwakarmadesigns.in` and `www.vishwakarmadesigns.in`.
2. Copy the current apex and `www` DNS records Vercel displays into the registrar. Wait for validation and TLS certificates.
3. Verify HTTPS, the `www` to apex redirect, canonical and Open Graph URLs, `/sitemap.xml`, `/robots.txt`, and HSTS.

## Payment and service checks

1. Keep Razorpay in test mode while checking server signature and webhook verification, amount matching, duplicate events, failed payments, manual NEFT confirmation, and 30-minute unpaid-order expiry with stock release.
2. Verify the webhook URL exactly: `https://vishwakarmadesigns.in/api/payments/webhook`. After all test cases pass, change only Vercel Production to live Razorpay keys and recheck webhook delivery.
3. Verify SMTP order received, payment confirmed, shipped, and delivered messages, including sender authentication and logo URL.
4. Use a paid test order to check Shiprocket shipment creation, courier, AWB, label, and tracking; check graceful behavior when credentials are missing.

## Final go-live checklist

- [ ] Production migrations and database backup/restore plan checked.
- [ ] Real silver rates, products, weights, purity, making charges, images, stock, coupons, banners, settings, and serviceable PINs reviewed.
- [ ] Development seed data and sample testimonials are absent from the production storefront.
- [ ] Super Admin, Manager, and Staff access tested on admin pages and APIs.
- [ ] Cookie choice, required policy consent, optional messaging consent, and click-only location prompt verified.
- [ ] Razorpay test payment, signature, webhook, failed payment, and expiry/stock release cases passed.
- [ ] NEFT confirmation, status emails, PDF invoice, Shiprocket label/AWB, and customer tracking checked.
- [ ] HTTPS, security headers, rate limits, `www` redirect, sitemap, robots, and health endpoint checked.
- [ ] Live Razorpay credentials are only in Production; webhook is rechecked.
- [ ] Place and reconcile one monitored live order before broader promotion.
- [ ] `npm run doctor` reports database, Upstash, required sales secrets, health, webhook route, and configured product URL correctly.
- [ ] GitHub Actions secrets include `DATABASE_URL`, `PREVIEW_DATABASE_URL` (separate Neon branch), `CRON_SECRET`, Vercel token/org/project IDs, Expo token, and `PRODUCT_SMOKE_SLUG`.
- [ ] R2 bucket, `age` recovery identity, alert email/Telegram, Twilio consented messaging, rate provider, Shiprocket, and Sentry are configured only if those optional services are enabled.
- [ ] Verify scheduled workflows run at their configured UTC times; GitHub scheduled jobs can be delayed during heavy GitHub load.

## Vishwakarma Orders mobile app

1. Apply the same production database migration before installing the app. The mobile API accepts only staff, manager, and super-admin accounts and checks the user's role on each request.
2. Install the Expo CLI/EAS CLI, create an Expo project, replace the placeholder EAS project ID in `mobile/app.json`, and set up Android FCM V1 credentials in the Expo project. Push notifications require an EAS development or production build; Expo Go is not supported for this app's push setup.
3. In `mobile/`, install dependencies with `npm ci --legacy-peer-deps`, run `npm run typecheck` and `npm test`, then create an installable Android APK with `eas build --profile preview --platform android`. The `production` profile builds an Android AAB for Google Play.
4. Configure the mobile app against `https://vishwakarmadesigns.in`, install the APK on the shop device, sign in with a staff account, grant notifications, and verify new-order sound/channel, order deep link, bank transfer queue, offline cached list, and role restrictions. Configure the optional 10-minute pending-order reminders from app Settings.
5. Confirm Expo project and FCM credentials are valid, then test on physical Android devices with the app foregrounded, backgrounded, and closed. Repeat on iOS before an iOS release.


