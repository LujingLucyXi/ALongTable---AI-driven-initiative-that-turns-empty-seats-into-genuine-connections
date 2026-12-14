# ClinkTable website

The public marketing site is served from this directory.

- `/` — Seattle pilot landing page
- `/app/` — existing guest booking prototype
- `/partner/` — restaurant partner dashboard
- `/flows.html` — hosted table and product previews
- `/venues.html` — restaurant partner overview
- `/pilot-brief.html` — printable pilot discussion sheet

## Waitlist setup

The landing page is a static site with a Vercel function for interest signups. To enable signups:

1. Apply the SQL migrations in `supabase/migrations/` in filename order.
2. Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `APP_ORIGIN` in Vercel project settings.
3. Keep the service role key server-side. Do not place it in browser code.
4. Deploy and confirm the form reports a successful signup.

Until those steps are complete, the waitlist endpoint returns a setup message. The product previews use sample data and do not create real reservations or payments.
