# DealScope — Amazon Deal-Confidence Sourcing Workflow

DealScope is a static prototype for a deterministic Amazon sourcing decision workflow. It helps sellers evaluate a manually supplied ASIN and supplier quote against SP-API evidence, configurable qualification rules, fee inputs, pricing risk, and immutable audit snapshots.

## What this build includes

- Candidate intake for ASIN, supplier quote, MOQ, ad cost, expected return rate, months-to-sell, storage cost, eligibility evidence, notes, and source references.
- SP-API evidence sections for Catalog Items (`searchCatalogItems`, `getCatalogItem`), Product Pricing (`getCompetitivePricing`, `getItemOffers`, `getCompetitiveSummary`), Product Fees (`getMyFeesEstimateForASIN`), and tracked notifications (`ANY_OFFER_CHANGED`, `PRICING_HEALTH`).
- Deterministic economics:
  - landed cost = wholesale + inbound shipping + prep
  - storage cost = monthly storage × months to sell
  - return allowance = sale price × expected return rate
  - total cost = landed cost + referral fee + FBA fee + storage + ad cost + return allowance
  - net profit = sale price − total cost
  - margin % = net profit ÷ sale price
  - ROI = net profit ÷ landed cost
- Dashboard rows for decision status, price, BSR, offers, Amazon presence, demand, margin, ROI, profit, capital, top reason, owner, and update time.
- ASIN detail view separating API-sourced values from human-entered supplier/assumption values.
- Configurable rule panel for margin, ROI, profit, BSR, offers, price bounds, price floor, max capital, Amazon presence behavior, default return rate, and default months-to-sell.
- Human controls for approve, reject, flag, purchase, and close. Blocked evaluations cannot be approved until missing evidence is resolved.
- Notification simulator that recomputes tracked ASINs on `ANY_OFFER_CHANGED` or `PRICING_HEALTH` style events.
- Local immutable audit snapshots stored in browser `localStorage` for every evaluation, rule recompute, notification recompute, and human action.

## Run locally

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Notes

This is a front-end workflow prototype. It models the required SP-API fields and no-confidence gates without making live SP-API calls. A production implementation should replace the manual API evidence fields with server-side SP-API integrations and persist audit snapshots in an append-only datastore.
