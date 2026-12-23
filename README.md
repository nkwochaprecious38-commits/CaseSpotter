# CaseSpotter

Legal intelligence workspace for plaintiff firms. Next.js, TypeScript, Tailwind, Supabase, Gemini.

## Status
Public site (28 pages plus 6 articles) and workspace: accounts, portfolio, case screening, valuation,
conflict register, plaintiff intake, matter assistant, billing. Contact and newsletter forms save to `cs_enquiries`.

Needs configuration before it works: the SQL migration (all workspace data and forms), a Gemini key and model
(screening and assistant), and the Stripe webhook (upgrades).

## Setup
1. Run `supabase/migrations/0001_casespotter.sql` in the Supabase SQL editor. Tables are prefixed `cs_`.
2. Copy `.env.example` to `.env.local` and fill it in.
3. Supabase > Authentication > URL Configuration: add `<SITE_URL>/auth/confirm**` to redirect URLs (password reset).
4. `npm install`, then `npm run dev`.

## Stripe
Add a webhook to `<SITE_URL>/api/stripe/webhook` for `checkout.session.completed`,
`checkout.session.async_payment_succeeded`, `customer.subscription.updated` and
`customer.subscription.deleted`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
Plans are matched by pre-discount amount ($47, $57, $97), in `lib/plans.ts`.
Plan names and monthly limits are provisional; change them in `lib/plans.ts` and the SQL function together.

## Hostinger
Use a Node.js web app (Node 20.9 or later; static hosting will not work).
Connect this repository, set the variables from `.env.example`, build with `npm run build`, start with `npm start`.
The build uses Webpack because Hostinger's glibc is too old for Turbopack; do not remove `--webpack`.
`NEXT_PUBLIC_*` values are read at build time, so set them before building.
