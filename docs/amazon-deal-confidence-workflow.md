# Amazon Deal-Confidence Sourcing Workflow

## Scope

This iteration implements the v3 PRD as a static, browser-persisted pilot-ready workflow prototype. It makes the connected-account health checks, evidence provenance, deterministic economics, qualification rules, human decision controls, notification handling, and audit snapshots concrete before live SP-API credentials and a durable backend are wired.

Because there is no live deployment URL yet, product copy intentionally avoids public signup or launch claims and frames the app as an internal/pilot workflow.

## Connected-account health

The app exposes Amazon SP-API health for required and optional coverage:

- Catalog Items: `searchCatalogItems`, `getCatalogItem`
- Product Pricing: `getCompetitivePricing`, `getItemOffers`, `getCompetitiveSummary`
- Product Fees: `getMyFeesEstimateForASIN`
- Notifications: `ANY_OFFER_CHANGED`, `PRICING_HEALTH`

Catalog, pricing, and fees must be `connected` before an evaluation can be approved. Status values are `connected`, `demo`, `unavailable`, and `needs_permission`; demo data visibly blocks approval so it is never presented as live Amazon data. Notification availability is displayed separately; unavailable notification coverage creates visible risk but does not hide the evaluation.

## Evidence model

Each evaluation captures these evidence groups:

1. **Human-entered supplier quote and assumptions** — ASIN, owner, supplier name, quote date, source reference, wholesale cost, inbound shipping, prep cost, MOQ, ad cost, return rate, months-to-sell, monthly storage cost, notes.
2. **Demand evidence** — BSR and estimated demand/sales with source name, capture date, and confidence. v2 supports `api`, `manual_keepa`, `manual_jungle_scout`, `manual_other`, and `unknown`. BSR rules cannot pass unless BSR has a non-unknown source and capture date. Demand remains informational unless `DEMAND_RULE_MIN_UNITS` is configured.
3. **Eligibility evidence** — ASIN-level Seller Central listing/add-product eligibility evidence or equivalent dated reference, plus brand/category/supplier authorization note. Broad category ungating alone is treated as insufficient; missing or uncertain evidence blocks approval as `eligibility_evidence_missing`.
4. **Catalog Items evidence** — fields expected from `searchCatalogItems` and `getCatalogItem`: title, brand, category/product type, BSR when available, package dimensions/weight, identifiers, and timestamps/references.
5. **Product Pricing evidence** — fields expected from `getCompetitivePricing`, `getItemOffers`, and `getCompetitiveSummary`: competitive sale price, Featured Offer signal, offer count, FBA/FBM mix, Amazon retail presence, pricing-floor risk, and summary notes.
6. **Product Fees evidence** — fields expected from `getMyFeesEstimateForASIN`: referral fee, FBA fee, total fee estimate, fee input price/reference, and estimate timestamp/reference.
7. **Notification evidence** — tracked `ANY_OFFER_CHANGED` and `PRICING_HEALTH` events refresh price, offer count, Amazon presence, pricing-floor risk, and rerun rules when coverage is available.

Every dashboard/detail value is labeled by source category: SP-API, human entry, imported/manual evidence, computed formula, or unknown.

## No-confidence gates

Approval is blocked when any of the following are true:

- required Catalog, Pricing, or Fees API coverage is not `connected`;
- required supplier quote provenance is missing;
- required supplier/assumption cost fields are missing and no visible account default exists;
- ASIN is missing;
- catalog data is missing;
- Product Fees estimate failed or fee components are missing;
- ASIN-level eligibility evidence is absent or uncertain;
- pricing/offer data is materially contradictory;
- demo data is being used for required API evidence.

Pricing data gaps can produce a flagged decision instead of a silent estimate; fee and eligibility gaps block approval.

## Economics

The front-end computes the PRD-required formulas deterministically and displays them in the ASIN detail profit waterfall:

- `landedCost = wholesaleCost + inboundShipping + prepCost`
- `storageCost = monthlyStorage * monthsToSell`
- `returnAllowance = salePrice * returnRate`
- `totalCost = landedCost + referralFee + fbaFee + storageCost + adCost + returnAllowance`
- `netProfit = salePrice - totalCost`
- `marginPct = netProfit / salePrice`
- `roi = netProfit / landedCost`
- `capitalRequired = landedCost * moq`

## Assumptions and rules

v2 ships no hidden default assumptions for return rate, months-to-sell, monthly storage, or ad cost. Values must be entered per ASIN or set as visible account-level defaults in the rules panel.

Configurable rules include:

- `MIN_MARGIN_PCT`
- `MIN_ROI`
- `MIN_PROFIT_ABS`
- `BSR_MAX`
- `OFFER_COUNT_MAX`
- `PRICE_MIN`
- `PRICE_MAX`
- `PRICE_FLOOR`
- `MAX_CAPITAL_PER_BUY`
- `AMAZON_PRESENT_RULE` (`hard_reject`, `flag`, or `ignore`; default `flag`)
- `ACCOUNT_DEFAULT_RETURN_RATE`
- `ACCOUNT_DEFAULT_MONTHS_TO_SELL`
- `ACCOUNT_DEFAULT_MONTHLY_STORAGE`
- `ACCOUNT_DEFAULT_AD_COST`
- `DEMAND_RULE_MIN_UNITS`

Failed economics rules reject. Competitive, demand, capital, price-floor, Amazon-presence, notification, and data-quality risk rules flag unless configured to hard reject.

## Human controls

The app lets a human approve, reject, flag, mark purchased, or close an ASIN. It never places orders, contacts suppliers, publishes outreach, changes Amazon prices, or overrides price floors. Blocked evaluations cannot be approved until missing evidence is resolved.

## Persistence

The prototype persists evaluations, connection health, rules, human actions, outcomes, and immutable snapshots in browser `localStorage`. In production, snapshots should be append-only server records with raw input references, SP-API response identifiers/timestamps, assumptions, computed economics, rule results, decision state, actor/action, actual sell-through days, realized margin, and returns.


## Pilot validation surface

The pilot page explains DealScope as a human-approved Amazon sourcing safety system, not an AI product finder. The only CTA is reply/DM or owner-approved pilot feedback routing until a real public URL and owner approval exist. Lightweight interest capture records source channel, timestamp, request type, contact/handle, and notes in local browser storage.

## Concrete static-host handoff

Iteration 3 chooses Netlify Drop as the concrete manual publishing path. Run `npm run build` and publish `dist/dealscope-pilot/`. Keep `deploy.json.url` null until the generated URL is publicly reachable.

## Outreach approval

Use `docs/validation-outreach-packet.md` to approve or edit the existing 10 iteration-2 drafts. Do not create another full draft batch, and do not post until owner approval plus phase-state/phase ladder allow it.
