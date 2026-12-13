# Operations runbook

## Roll back a bad website release

1. Check `https://vishwakarmadesigns.in/api/health`, the GitHub **Deploy** workflow, Vercel deployment logs, and the open `site-monitor` issue.
2. From a trusted terminal with the Vercel CLI authenticated and the correct project linked, run `vercel rollback`, then `vercel rollback status`. The Deploy workflow requests the same rollback automatically if its production smoke test fails.
3. Confirm the previous version returns 200 from `/api/health`, `/api/rates`, `/checkout`, and the configured product URL. Check GitHub Actions issue/Telegram/email alerts.
4. A Vercel code rollback does not reverse PostgreSQL migrations. Keep production migrations additive and backward-compatible until the old code is no longer used. If a migration is incompatible, restore via the database procedure below with the owner approving the recovery point.

## Restore the PostgreSQL database

Backups run at 02:00 IST as `pg_dump` custom-format files encrypted with `age`, then stored in the private R2/S3-compatible `postgres/` prefix. A bucket lifecycle rule expires objects after 30 days.

1. Pause production deployments and scheduled jobs. Create a fresh empty recovery database; do not overwrite the only current database.
2. Download the chosen `*.dump.age` from the private bucket and decrypt it using the protected age identity file: `age -d -i <protected-identity-file> <backup.dump.age> > recovery.dump`.
3. Inspect the archive with `pg_restore --list recovery.dump`, then restore into the empty recovery database with `pg_restore --clean --if-exists --no-owner --dbname="$RECOVERY_DATABASE_URL" recovery.dump`.
4. Run `npx prisma migrate deploy` against the recovery database only if the archive is behind the checked-out schema. Validate counts, recent orders, rate history, stock, and a read-only storefront/API check.
5. Point Vercel Production `DATABASE_URL` at the recovery database, redeploy or promote a compatible version, and check payments/webhooks before reopening checkout. Keep the original database intact until the owner verifies reconciliation.
6. Securely remove the local decrypted dump and rotate any temporary credentials. The `age` identity is required for recovery; keep it outside GitHub and the database account.

## Rotate secrets

1. Generate replacements in the target provider. Never paste secrets into commits, workflow logs, issue comments, or chat.
2. Update GitHub repository/environment secrets and Vercel Production variables together for `DATABASE_URL`, `NEXTAUTH_SECRET`, `CRON_SECRET`, `MOBILE_JWT_ACCESS_SECRET`, `MOBILE_JWT_REFRESH_SECRET`, Razorpay, SMTP, Upstash, Shiprocket, Twilio, Sentry, and backup credentials as applicable.
3. Rotate mobile JWT signing secrets together; this invalidates existing mobile sessions. Notify staff to sign in again.
4. For Razorpay webhook key changes, update the Razorpay dashboard webhook and Vercel secret in a coordinated window, then send a test event and verify signature handling.
5. Redeploy, run `npm run doctor`, and verify order creation, callbacks, notifications, backups, and alerts. Revoke old credentials only after the new values pass checks.

## If the site is down

1. Check Vercel status/deployment logs, `/api/health`, DNS/TLS, the Neon service, Upstash status, and GitHub **Website monitoring** results.
2. If the deployment caused the outage, use the rollback steps. If health reports a database error, do not accept orders until database connectivity and stock consistency are confirmed.
3. The monitor opens one GitHub issue labelled `site-monitor`, sends a configured email/Telegram alert, and closes the issue after all monitored endpoints recover.
4. Do not replay captured payment callbacks manually. Confirm Razorpay payment state and order records through provider dashboards and the order audit log before correcting an order.
5. After recovery, reconcile all orders around the incident window and verify stock, emails, consent-based messaging, staff push, and courier status.

## Scheduled jobs and credential inventory

- GitHub `Scheduled business jobs`: order expiry/stock release, staff reminders, encrypted daily backups, and expiry cleanup.
- GitHub `Website monitoring`: HTTP/DB health, checkout, rates, product page, alert issue lifecycle, and daily sales summary.
- Runtime job routes require `CRON_SECRET`; never expose it in public URLs or logs.
- Backup requires `BACKUP_R2_*` and `BACKUP_AGE_RECIPIENT`; recovery additionally needs the matching protected private identity.
- Alerts require SMTP and/or `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`.
- Automated rates stay pending until Store Settings `autoRate` is enabled. Verify `RATE_API_UNIT=INR_PER_GRAM`, INR currency, and provider data before enabling it. A manual rate edit disables auto-apply.
