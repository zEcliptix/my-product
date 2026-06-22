# DealScope — Amazon Deal-Confidence Pilot

DealScope is a pilot-ready static prototype for a deterministic Amazon sourcing safety workflow. It helps sellers evaluate a manually supplied ASIN and supplier quote against SP-API evidence status, configurable qualification rules, fee inputs, pricing risk, eligibility evidence, and immutable audit snapshots before money moves.

It is explicitly **not** an AI product finder, autonomous buyer, repricer, or public self-serve launch while `deploy.json.url` is null.

## What this build includes

- Pilot landing surface with deploy/owner-approval/phase-state gates and reply/DM-led feedback CTA.
- Local pilot-interest capture for source channel, timestamp, request type, contact/handle, and notes.
- Connected-account SP-API coverage labels: `connected`, `demo`, `unavailable`, and `needs_permission` for Catalog, Pricing, Fees, `ANY_OFFER_CHANGED`, and `PRICING_HEALTH`.
- Candidate intake for ASIN, supplier quote provenance, MOQ, ad cost, expected return rate, months-to-sell, storage cost, eligibility evidence, demand evidence, notes, and source references.
- Explicit BSR/demand provenance with source, capture date, and confidence.
- ASIN-level eligibility evidence gate; broad category ungating alone is insufficient.
- Deterministic economics:
  - landed cost = wholesale + inbound shipping + prep
  - storage cost = monthly storage × months to sell
  - return allowance = sale price × expected return rate
  - total cost = landed cost + referral fee + FBA fee + storage + ad cost + return allowance
  - net profit = sale price − total cost
  - margin % = net profit ÷ sale price
  - ROI = net profit ÷ landed cost
  - capital required = landed cost × MOQ
- Configurable rules including `AMAZON_PRESENT_RULE` as `hard_reject`, `flag`, or `ignore`.
- Human controls for approve, reject, flag, purchase, and close. Blocked/demo evaluations cannot be approved until missing evidence is resolved.
- Local immutable audit snapshots stored in browser `localStorage` for every evaluation, rule recompute, notification recompute, and human action.
- Netlify Drop static artifact build path: `dist/dealscope-pilot/`.

## Run locally

```bash
npm test
npm start
```

Then visit <http://localhost:8000>.

## Build deploy artifact

```bash
npm run build
```

Publish `dist/dealscope-pilot/` using the concrete handoff in `docs/deploy.md`.

## Validation and outreach

Use `docs/validation-outreach-packet.md`. Do not post outreach or claim public availability until the owner approves and a real public URL exists.
