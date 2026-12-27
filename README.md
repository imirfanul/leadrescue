# LeadRescue

LeadRescue helps sales teams and agencies find website enquiries missing from a CRM export. Select two CSV files and match by email address. Check the unmatched list for false positives before following up.

**Project status** — Working demo with simulated monthly subscriptions. No payment provider is connected and no real charges are made.

## Try it

Open **Enquiry audit** and choose **Try sample audit**. The sample has 12 website rows, 9 matches and 3 addresses to review. To check your own exports, activate a demo plan, enter the website domain and select the email column in each file. Export unmatched addresses before leaving the session.

The comparison runs in the browser. CSV contents and email addresses stay in the tab. The server records the website domain, dates, summary counts, plan and usage in a per-user Cloudflare D1 record. Repeated addresses count once in the comparison. All nonempty website rows count toward the monthly allowance.

## Demo plans

| Plan | USD per month | Websites | Enquiry rows per month | Audit history | Exports |
| --- | ---: | ---: | ---: | --- | --- |
| Starter | $9 | 1 | 1,000 | 7 days | CSV |
| Professional | $29 | 5 | 10,000 | 90 days | CSV, printable PDF |
| Agency | $99 | 25 | 50,000 | 1 year | CSV, branded printable PDF |

Switching plans keeps the current usage and reset date. A downgrade must fit existing usage. Cancellation stops the next renewal and can be reversed before that date. History is capped at 500 summaries and filtered by the plan window.

## Run locally

The app uses TypeScript, React, Vinext, Vite and Cloudflare Workers with D1. Use Node.js 22.13 or later and npm. From a fresh checkout run the following commands in order. The build generates the local Wrangler configuration. Apply the migration only once per new local database.

```sh
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_many_chamber.sql
npm run dev
```

Open the local URL printed by the development server. Local development can use a test identity. For hosted use, configure a trusted authentication layer that sets the user ID and email headers expected by `app/chatgpt-auth.ts`, and a D1 binding named `DB`. The public manifest contains the binding configuration only. It has no private deployment identifier.

## Tests and maintenance

```sh
node --import tsx --test tests/*.test.mjs
node node_modules/typescript/bin/tsc --noEmit
```

| File | Purpose |
| --- | --- |
| [lib/plans.ts](lib/plans.ts) | Plan catalog, quotas, renewal and cancellation rules |
| [lib/audit.ts](lib/audit.ts) | CSV parsing, matching, sample data and export |
| [app/api/account/route.ts](app/api/account/route.ts) | Per-user account updates with a revision check |
| [app/workspace.tsx](app/workspace.tsx) | Pricing, navigation and activity |
| [app/dialog.tsx](app/dialog.tsx) | Plan confirmations and management |
| [app/audit.tsx](app/audit.tsx) | File input, results and printable reports |
| [tests/leadrescue.test.mjs](tests/leadrescue.test.mjs) | Subscription and matching tests |

Run `node scripts/coast.mjs` to regenerate the three original plan illustrations.

## Before commercial launch

The current version works with CSV exports. Direct WordPress, Elementor and HubSpot sync, automated checks and alerts remain future work. Live billing would need a payment provider, verified subscription events and independently enforceable usage metering. The demo trusts aggregate counts reported by the browser.

The bundled fonts, vendor styles and build tooling retain their respective license notices.
