# RealtyBridge — Private Market

A premium, mobile-first web UI for a verified real-estate partner network connecting
Dubai developers with Pakistani and GCC brokers. Commission is published upfront,
contact details stay masked, and every collaboration is recorded in writing.

## Stack

- React 19 + TypeScript + Vite
- React Router (hash routing — deploys cleanly to GitHub Pages)
- Custom design system, hand-drawn icon set, no UI framework
- Seed data + `localStorage` (ready to swap for a real API)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5190

## Demo access

On the sign-in screen use the **Demo access** panel — one click, no password:

| Role | Partner | ID |
| --- | --- | --- |
| Broker | Crescent Realty (Hamza Qureshi) | B1 |
| Developer | Palm Crest Developments (Layla Al Mansoori) | D1 |
| Admin | Platform operations (Imran Siddiqui) | — |

New registrations appear in **Admin → Approvals**.

## What is included

- Landing page, sign-in, and registration with document verification
- Broker discovery, project detail, commission requests, collaborations, saved shortlist
- Client-ready marketing kit (print / PDF)
- Secure in-platform chat that blocks phone numbers, emails and links
- Developer dashboard, projects, commission control, broker requests, campaigns
- Admin approvals, users, campaign moderation, subscriptions, reports and audit
- Developer membership tiers in PKR, campaign budgets and invoices

## Deploy

The GitHub Actions workflow in `.github/workflows/deploy.yml` builds and publishes
`dist/` to GitHub Pages on every push to `main`.

In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Notes

This build is a frontend prototype. Authentication, uploads, payments, notifications
and PDF generation are simulated and persist in the browser only.
