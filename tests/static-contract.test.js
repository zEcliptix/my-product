const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');

const html = readFileSync('index.html', 'utf8');
const js = readFileSync('script.js', 'utf8');
const docs = readFileSync('docs/amazon-deal-confidence-workflow.md', 'utf8');
const deployDocs = readFileSync('docs/deploy.md', 'utf8');
const outreach = readFileSync('docs/validation-outreach-packet.md', 'utf8');
const combined = `${html}\n${js}\n${docs}\n${deployDocs}\n${outreach}`;

[
  'searchCatalogItems',
  'getCatalogItem',
  'getCompetitivePricing',
  'getItemOffers',
  'getCompetitiveSummary',
  'getMyFeesEstimateForASIN',
  'ANY_OFFER_CHANGED',
  'PRICING_HEALTH',
  'eligibility_evidence_missing',
  'AMAZON_PRESENT_RULE',
  'hard_reject',
  'manual_keepa',
  'manual_jungle_scout',
  'ACCOUNT_DEFAULT_RETURN_RATE',
  'ACCOUNT_DEFAULT_MONTHS_TO_SELL',
  'ACCOUNT_DEFAULT_MONTHLY_STORAGE',
  'ACCOUNT_DEFAULT_AD_COST',
  'connected',
  'demo',
  'unavailable',
  'needs_permission',
  'Netlify Drop',
  'dist/dealscope-pilot',
  'owner-approval',
].forEach((needle) => assert.ok(combined.includes(needle), `missing ${needle}`));

[
  'landedCost = wholesaleCost + inboundShipping + prepCost',
  'storageCost = monthlyStorage * monthsToSell',
  'returnAllowance = salePrice * returnRate',
  'totalCost = landedCost + referralFee + fbaFee + storageCost + adCost + returnAllowance',
  'netProfit = salePrice - totalCost',
  'marginPct = netProfit / salePrice',
  'roi = netProfit / landedCost',
  'capitalRequired = landedCost * moq',
].forEach((needle) => assert.ok(js.includes(needle) || docs.includes(needle), `missing formula ${needle}`));

assert.ok(!html.toLowerCase().includes('sign up'), 'must avoid public signup language before live URL');
assert.ok(!html.toLowerCase().includes('available now'), 'must avoid launch availability claims before live URL');
assert.ok(html.includes('Internal/pilot workflow only'), 'must include pilot-only deployment constraint language');
assert.ok(js.includes("blockers.push('demo data cannot be approved')"), 'demo data must block approval');
assert.ok(existsSync('netlify.toml'), 'must include concrete static host config');
console.log('static contract tests passed');
