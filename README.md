# API CRM - LAS Media Agency

WhatsApp Cloud API CRM: users connect their own Meta WhatsApp number, import contacts, sync/create templates,
send bulk campaigns, see delivery/read reports and reply to customers. Admin panel for users, plans and payments
(Razorpay).

Stack: Next.js 16 (App Router) · PostgreSQL (Neon) + Drizzle ORM · Razorpay · Vercel.

## Pages

| Area | Path |
| --- | --- |
| Landing, pricing, legal | `/`, `/privacy`, `/terms`, `/contact` |
| Auth | `/signup`, `/login` |
| User | `/app` dashboard, `/app/whatsapp`, `/app/contacts`, `/app/templates`, `/app/campaigns`, `/app/inbox`, `/app/billing` |
| Admin | `/admin`, `/admin/users`, `/admin/plans`, `/admin/payments` |
| API | `/api/webhooks/whatsapp` (Meta), `/api/cron/send` (queue), `/api/billing/*` (Razorpay) |

## Deploy on Vercel

1. Import this repo in Vercel.
2. Storage → add **Neon Postgres** (sets `DATABASE_URL`).
3. Add the env vars from `.env.example` (generate secrets with `openssl rand -hex 32`).
   Put your own email in `ADMIN_EMAILS`, then sign up with it to get the admin panel.
4. Deploy. `vercel-build` runs the database migrations, then builds.
5. Domains → add `apicrm.lasmediaagency.online` and set the DNS record Vercel shows.
6. In Meta App → WhatsApp → Configuration set Callback URL `https://apicrm.lasmediaagency.online/api/webhooks/whatsapp`,
   Verify token = `WHATSAPP_VERIFY_TOKEN`, and subscribe to `messages` (and `message_template_status_update`).

### Sending queue

Campaigns are queued in Postgres. "Send now" starts sending right away in the background. For scheduled campaigns
and as a safety net, call `GET /api/cron/send` every minute with header `Authorization: Bearer $CRON_SECRET`
(Vercel Pro cron, or a free external cron such as cron-job.org using `?secret=$CRON_SECRET`).
The included `vercel.json` cron runs once a day, which works on the Hobby plan.

## Local development

```bash
cp .env.example .env.local   # fill DATABASE_URL etc.
npm install
npm run db:migrate
npm run dev
```

After changing `src/db/schema.ts`, run `npm run db:generate` and commit the new file in `drizzle/`.
