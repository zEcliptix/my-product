# Amazon Deal-Confidence Sourcing Workflow

## Scope

This iteration implements the full PRD as a static, browser-persisted workflow prototype. It is designed to make the decision model, UI states, and no-confidence gates concrete before wiring live Amazon SP-API credentials and a durable backend.

## Evidence model

Each evaluation captures these evidence groups:

1. **Human-entered supplier and assumption inputs** — ASIN, owner, wholesale cost, inbound shipping, prep cost, MOQ, ad cost, return rate, months-to-sell, monthly storage cost, demand estimate, eligibility evidence, notes/source reference.
2. **Catalog Items evidence** — fields expected from `searchCatalogItems` and `getCatalogItem`: title, brand, category/product type, BSR, package dimensions/weight, and listing identifiers.
3. **Product Pricing evidence** — fields expected from `getCompetitivePricing`, `getItemOffers`, and `getCompetitiveSummary`: competitive sale price, Featured Offer signal, offer count, FBA/FBM mix, Amazon retail presence, pricing-floor risk, and summary notes.
4. **Product Fees evidence** — fields expected from `getMyFeesEstimateForASIN`: referral fee, FBA fee, total fee estimate, and estimate reference/timestamp.
5. **Notification evidence** — tracked `ANY_OFFER_CHANGED` and `PRICING_HEALTH` style events refresh price, offer count, Amazon presence, pricing-floor risk, and rerun rules.

## No-confidence gates

Approval is blocked when any of the following are true:

- required supplier/assumption cost fields are missing;
- ASIN is missing;
- catalog data is missing;
- Product Fees estimate failed or fee components are missing;
- eligibility/restriction evidence is absent.

Pricing data gaps or contradictions produce a flagged decision instead of a silent estimate.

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

## Rules

The configurable rules panel includes:

- `MIN_MARGIN_PCT`
- `MIN_ROI`
- `MIN_PROFIT_ABS`
- `BSR_MAX`
- `OFFER_COUNT_MAX`
- `PRICE_MIN`
- `PRICE_MAX`
- `PRICE_FLOOR`
- `MAX_CAPITAL_PER_BUY`
- `AMAZON_PRESENT_RULE`
- `DEFAULT_RETURN_RATE`
- `DEFAULT_MONTHS_TO_SELL`

Failed economics rules reject. Competitive, demand, capital, price-floor, Amazon-presence, and data-quality risk rules flag unless configured to reject.

## Persistence

The prototype persists evaluations, rules, human actions, outcomes, and immutable snapshots in browser `localStorage`. In production, snapshots should be append-only server records with raw input references, SP-API response identifiers/timestamps, computed economics, rule results, decision state, human action, actual sell-through days, realized margin, and returns.
