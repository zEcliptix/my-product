const statusRank = ['blocked', 'rejected', 'flagged', 'approved', 'purchased', 'closed'];

const defaultRules = {
  MIN_MARGIN_PCT: 0.18,
  MIN_ROI: 0.35,
  MIN_PROFIT_ABS: 4,
  BSR_MAX: 80000,
  OFFER_COUNT_MAX: 12,
  PRICE_MIN: 12,
  PRICE_MAX: 120,
  PRICE_FLOOR: 18,
  MAX_CAPITAL_PER_BUY: 1500,
  AMAZON_PRESENT_RULE: 'flag',
  ACCOUNT_DEFAULT_RETURN_RATE: '',
  ACCOUNT_DEFAULT_MONTHS_TO_SELL: '',
  ACCOUNT_DEFAULT_MONTHLY_STORAGE: '',
  ACCOUNT_DEFAULT_AD_COST: '',
  DEMAND_RULE_MIN_UNITS: '',
};

const ruleMeta = [
  ['MIN_MARGIN_PCT', 'Minimum margin %', 'number', 'Margin below this value rejects economics.'],
  ['MIN_ROI', 'Minimum ROI', 'number', 'ROI below this value rejects economics.'],
  ['MIN_PROFIT_ABS', 'Minimum profit/unit', 'currency', 'Net profit below this value rejects economics.'],
  ['BSR_MAX', 'Maximum BSR', 'number', 'Higher BSR flags demand risk.'],
  ['OFFER_COUNT_MAX', 'Maximum offer count', 'number', 'Higher offer count flags competition risk.'],
  ['PRICE_MIN', 'Minimum sale price', 'currency', 'Lower price rejects the deal.'],
  ['PRICE_MAX', 'Maximum sale price', 'currency', 'Higher price flags review.'],
  ['PRICE_FLOOR', 'Human price floor', 'currency', 'Price at or below this flags floor risk.'],
  ['MAX_CAPITAL_PER_BUY', 'Max capital per buy', 'currency', 'MOQ × landed cost above this flags capital risk.'],
  ['AMAZON_PRESENT_RULE', 'Amazon retail presence', 'select', 'Hard reject, flag, or ignore Amazon retail presence. Default: flag.'],
  ['ACCOUNT_DEFAULT_RETURN_RATE', 'Visible account default return rate', 'number', 'Optional visible account default; per-ASIN value still recorded.'],
  ['ACCOUNT_DEFAULT_MONTHS_TO_SELL', 'Visible account default months to sell', 'number', 'Optional visible account default; per-ASIN value still recorded.'],
  ['ACCOUNT_DEFAULT_MONTHLY_STORAGE', 'Visible account default storage/month', 'currency', 'Optional visible account default; per-ASIN value still recorded.'],
  ['ACCOUNT_DEFAULT_AD_COST', 'Visible account default ad cost/unit', 'currency', 'Optional visible account default; per-ASIN value still recorded.'],
  ['DEMAND_RULE_MIN_UNITS', 'Optional minimum demand units/month', 'number', 'Optional; blank keeps estimated demand informational in v2.'],
];

const demoCandidate = {
  asin: 'B0DEAL2026',
  owner: 'Leon',
  wholesaleCost: 11.2,
  inboundShipping: 1.35,
  prepCost: 0.55,
  moq: 96,
  adCost: 1.4,
  returnRate: 0.06,
  monthsToSell: 2.2,
  monthlyStorage: 0.22,
  supplierName: 'Acme Wholesale',
  quoteDate: '2026-06-22',
  sourceReference: 'supplier-tracker://demo-quote-20oz',
  estimatedDemand: '190 units/month',
  bsrSource: 'manual_keepa',
  bsrCaptureDate: '2026-06-22',
  bsrConfidence: 'medium',
  demandSource: 'manual_keepa',
  demandCaptureDate: '2026-06-22',
  demandConfidence: 'medium',
  eligibilityEvidence: 'present',
  eligibilityEvidenceRef: 'seller-central://add-product/demo-screenshot',
  authorizationNote: 'Supplier authorization note recorded in tracker.',
  notes: 'Demo supplier quote and ASIN-level eligibility screenshot attached in supplier tracker.',
  catalogStatus: 'ok',
  title: 'Insulated stainless travel tumbler, 20 oz',
  brand: 'Acme Home',
  category: 'Kitchen / Drinkware',
  bsr: 28400,
  dimensions: '8.2 x 3.4 x 3.4 in',
  weight: '0.9 lb',
  listingId: 'ATVPDKIKX0DER / SKU-DEMO-20OZ',
  pricingStatus: 'ok',
  salePrice: 29.99,
  featuredOffer: 'eligible',
  offerCount: 8,
  fbaOffers: 6,
  fbmOffers: 2,
  amazonPresent: 'false',
  pricingFloorRisk: 'false',
  competitiveSummary: 'Competitive summary available; no Amazon retail offer detected in latest snapshot.',
  feesStatus: 'ok',
  referralFee: 4.5,
  fbaFee: 4.18,
  totalAmazonFees: 8.68,
  feeEstimateReference: 'fees-demo-2026-06-22T20:00Z',
};

const defaultConnectionHealth = { catalog: 'demo', pricing: 'demo', fees: 'demo', anyOfferChanged: 'needs_permission', pricingHealth: 'needs_permission' };

const state = {
  rules: loadJson('dealscope.rules', defaultRules),
  connectionHealth: loadJson('dealscope.connectionHealth', defaultConnectionHealth),
  evaluations: loadJson('dealscope.evaluations', []),
  interest: loadJson('dealscope.interest', []),
  selectedAsin: null,
  filters: { query: '', status: 'all' },
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
const number = new Intl.NumberFormat('en-US');

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('#nav-links');
const evaluationForm = document.querySelector('#evaluation-form');
const rulesForm = document.querySelector('#rules-form');
const tableBody = document.querySelector('#deal-table-body');
const detailPanel = document.querySelector('#detail-panel');
const detailTitle = document.querySelector('#detail-title');
const detailSubtitle = document.querySelector('#detail-subtitle');
const auditLog = document.querySelector('#audit-log');
const notificationForm = document.querySelector('#notification-form');
const notificationAsin = document.querySelector('#notification-asin');
const connectionForm = document.querySelector('#connection-form');
const interestForm = document.querySelector('#interest-form');
const interestStatus = document.querySelector('#interest-status');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    navLinks.classList.toggle('is-open', !isOpen);
  });

  navLinks.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      navToggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('is-open');
    }
  });
}

renderRules();
renderConnectionForm();
renderAll();

if (interestForm) {
  interestForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(interestForm).entries());
    const entry = { ...data, timestamp: new Date().toISOString() };
    state.interest.unshift(entry);
    saveState();
    interestForm.reset();
    if (interestStatus) interestStatus.textContent = `Saved ${entry.requestType} from ${entry.sourceChannel} at ${formatDate(entry.timestamp)}.`;
  });
}

if (connectionForm) {
  connectionForm.addEventListener('change', () => {
    const data = new FormData(connectionForm);
    state.connectionHealth = Object.fromEntries(data.entries());
    state.evaluations = state.evaluations.map((evaluation) => {
      const recomputed = evaluateCandidate(evaluation.inputs, 'connection_health_recompute');
      return { ...recomputed, audit: [...evaluation.audit, recomputed.snapshot], humanAction: evaluation.humanAction, outcome: evaluation.outcome };
    });
    saveState();
    renderAll();
  });
}

if (evaluationForm) {
  evaluationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const candidate = formToCandidate(evaluationForm);
    upsertEvaluation(candidate, 'manual_evaluation');
    evaluationForm.reset();
  });
}

document.querySelector('#reset-form')?.addEventListener('click', () => evaluationForm.reset());
document.querySelector('#seed-demo')?.addEventListener('click', () => upsertEvaluation(demoCandidate, 'demo_seed'));
document.querySelector('#dashboard-search')?.addEventListener('input', (event) => {
  state.filters.query = event.target.value.toLowerCase();
  renderDashboard();
});
document.querySelector('#dashboard-status-filter')?.addEventListener('change', (event) => {
  state.filters.status = event.target.value;
  renderDashboard();
});

if (notificationForm) {
  notificationForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(notificationForm);
    const asin = form.get('asin');
    const existing = state.evaluations.find((evaluation) => evaluation.asin === asin);
    if (!existing) return;
    const candidate = { ...existing.inputs };
    const salePrice = parseNumber(form.get('salePrice'));
    const offerCount = parseNumber(form.get('offerCount'));
    const amazonPresent = form.get('amazonPresent');
    if (salePrice !== null) candidate.salePrice = salePrice;
    if (offerCount !== null) candidate.offerCount = offerCount;
    if (amazonPresent !== 'unchanged') candidate.amazonPresent = amazonPresent;
    candidate.pricingFloorRisk = Number(candidate.salePrice) <= Number(state.rules.PRICE_FLOOR) ? 'true' : candidate.pricingFloorRisk;
    const updated = upsertEvaluation(candidate, `notification:${form.get('type')}`);
    notificationForm.reset();
    if (updated) selectAsin(updated.asin);
  });
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem('dealscope.rules', JSON.stringify(state.rules));
  localStorage.setItem('dealscope.connectionHealth', JSON.stringify(state.connectionHealth));
  localStorage.setItem('dealscope.evaluations', JSON.stringify(state.evaluations));
  localStorage.setItem('dealscope.interest', JSON.stringify(state.interest));
}

function formToCandidate(form) {
  const data = new FormData(form);
  return Object.fromEntries([...data.entries()].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
}

function parseNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function upsertEvaluation(candidate, source) {
  const computed = evaluateCandidate(candidate, source);
  const existingIndex = state.evaluations.findIndex((evaluation) => evaluation.asin === computed.asin);
  if (existingIndex >= 0) {
    const previous = state.evaluations[existingIndex];
    computed.audit = [...previous.audit, computed.snapshot];
    computed.humanAction = previous.humanAction ?? null;
    computed.outcome = previous.outcome ?? emptyOutcome();
    state.evaluations[existingIndex] = computed;
  } else {
    computed.audit = [computed.snapshot];
    computed.humanAction = null;
    computed.outcome = emptyOutcome();
    state.evaluations.unshift(computed);
  }
  state.selectedAsin = computed.asin;
  saveState();
  renderAll();
  return computed;
}

function evaluateCandidate(input, source) {
  const now = new Date().toISOString();
  const normalized = normalizeInput(input);
  const economics = computeEconomics(normalized);
  const evidence = evaluateEvidence(normalized);
  const rules = evaluateRules(normalized, economics, evidence);
  const recommendation = decide(evidence, rules);
  const snapshot = {
    id: `${normalized.asin}-${Date.now()}`,
    source,
    createdAt: now,
    inputs: normalized,
    apiEvidence: buildApiEvidence(normalized),
    computed: economics,
    rules,
    decision: recommendation.status,
    topReason: recommendation.topReason,
    humanAction: null,
    outcome: emptyOutcome(),
  };

  return {
    asin: normalized.asin,
    title: normalized.title,
    brand: normalized.brand,
    category: normalized.category,
    status: recommendation.status,
    topReason: recommendation.topReason,
    reasons: recommendation.reasons,
    flags: recommendation.flags,
    inputs: normalized,
    economics,
    rules,
    updatedAt: now,
    snapshot,
  };
}

function normalizeInput(input) {
  const normalized = { ...input };
  const numericFields = [
    'wholesaleCost', 'inboundShipping', 'prepCost', 'moq', 'adCost', 'returnRate', 'monthsToSell',
    'monthlyStorage', 'bsr', 'salePrice', 'offerCount', 'fbaOffers', 'fbmOffers', 'referralFee', 'fbaFee',
    'totalAmazonFees',
  ];
  numericFields.forEach((field) => {
    normalized[field] = parseNumber(input[field]);
  });
  normalized.asin = String(input.asin || '').toUpperCase();
  normalized.owner = input.owner || 'Unassigned';
  normalized.adCost = normalized.adCost ?? visibleDefault('ACCOUNT_DEFAULT_AD_COST');
  normalized.returnRate = normalized.returnRate ?? visibleDefault('ACCOUNT_DEFAULT_RETURN_RATE');
  normalized.monthsToSell = normalized.monthsToSell ?? visibleDefault('ACCOUNT_DEFAULT_MONTHS_TO_SELL');
  normalized.monthlyStorage = normalized.monthlyStorage ?? visibleDefault('ACCOUNT_DEFAULT_MONTHLY_STORAGE');
  normalized.totalAmazonFees = normalized.totalAmazonFees ?? sumPresent(normalized.referralFee, normalized.fbaFee);
  return normalized;
}

function visibleDefault(key) {
  const raw = state.rules[key];
  if (raw === '' || raw === null || raw === undefined) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

function sumPresent(...values) {
  if (values.some((value) => value === null)) return null;
  return values.reduce((sum, value) => sum + value, 0);
}

function computeEconomics(input) {
  const landedCost = sumPresent(input.wholesaleCost, input.inboundShipping, input.prepCost);
  const storageCost = input.monthlyStorage === null || input.monthsToSell === null ? null : input.monthlyStorage * input.monthsToSell;
  const returnAllowance = input.salePrice === null || input.returnRate === null ? null : input.salePrice * input.returnRate;
  const totalCost = [landedCost, input.referralFee, input.fbaFee, storageCost, input.adCost, returnAllowance].some((value) => value === null)
    ? null
    : landedCost + input.referralFee + input.fbaFee + storageCost + input.adCost + returnAllowance;
  const netProfit = input.salePrice === null || totalCost === null ? null : input.salePrice - totalCost;
  const marginPct = input.salePrice === null || input.salePrice === 0 || netProfit === null ? null : netProfit / input.salePrice;
  const roi = landedCost === null || landedCost === 0 || netProfit === null ? null : netProfit / landedCost;
  const capitalRequired = landedCost === null || input.moq === null ? null : landedCost * input.moq;

  return {
    landedCost,
    storageCost,
    returnAllowance,
    totalCost,
    netProfit,
    marginPct,
    roi,
    capitalRequired,
    formulas: {
      landedCost: 'wholesale + inbound shipping + prep',
      storageCost: 'monthly storage × months to sell',
      returnAllowance: 'sale price × expected return rate',
      totalCost: 'landed cost + referral fee + FBA fee + storage + ad cost + return allowance',
      netProfit: 'sale price − total cost',
      marginPct: 'net profit ÷ sale price',
      roi: 'net profit ÷ landed cost',
    },
  };
}

function evaluateEvidence(input) {
  const requiredCosts = ['wholesaleCost', 'inboundShipping', 'prepCost', 'moq', 'adCost', 'returnRate', 'monthsToSell', 'monthlyStorage'];
  const missingCosts = requiredCosts.filter((field) => input[field] === null);
  const blockers = [];
  const flags = [];

  if (missingCosts.length) blockers.push(`missing supplier/assumption costs: ${missingCosts.join(', ')}`);
  if (!input.asin) blockers.push('missing ASIN');
  if (input.catalogStatus !== 'ok' || !input.title) blockers.push('missing_catalog_data');
  if (input.feesStatus !== 'ok' || input.referralFee === null || input.fbaFee === null) blockers.push('missing_fee_estimate');
  if (state.connectionHealth.catalog !== 'connected') blockers.push(`catalog API ${state.connectionHealth.catalog}`);
  if (state.connectionHealth.pricing !== 'connected') blockers.push(`pricing API ${state.connectionHealth.pricing}`);
  if (state.connectionHealth.fees !== 'connected') blockers.push(`fees API ${state.connectionHealth.fees}`);
  if (input.eligibilityEvidence !== 'present' || !input.eligibilityEvidenceRef) blockers.push('eligibility_evidence_missing');
  if (!input.supplierName || !input.quoteDate || !input.sourceReference) blockers.push('missing supplier quote provenance');
  if ([state.connectionHealth.catalog, state.connectionHealth.pricing, state.connectionHealth.fees].includes('demo')) blockers.push('demo data cannot be approved');
  if (input.pricingStatus === 'missing') flags.push('missing pricing/offer data');
  if (input.pricingStatus === 'conflict') blockers.push('contradictory pricing/offer data');
  if (input.salePrice === null) flags.push('missing sale price');
  if (input.amazonPresent === 'unknown') flags.push('Amazon retail presence unknown');
  if (input.featuredOffer === 'unknown') flags.push('Featured Offer signal unknown');

  return { blockers, flags };
}

function evaluateRules(input, economics, evidence) {
  const results = [];
  const rules = state.rules;
  addRule(results, 'MIN_MARGIN_PCT', economics.marginPct, '>=', Number(rules.MIN_MARGIN_PCT), 'reject', economics.marginPct !== null && economics.marginPct >= Number(rules.MIN_MARGIN_PCT));
  addRule(results, 'MIN_ROI', economics.roi, '>=', Number(rules.MIN_ROI), 'reject', economics.roi !== null && economics.roi >= Number(rules.MIN_ROI));
  addRule(results, 'MIN_PROFIT_ABS', economics.netProfit, '>=', Number(rules.MIN_PROFIT_ABS), 'reject', economics.netProfit !== null && economics.netProfit >= Number(rules.MIN_PROFIT_ABS));
  const hasSourcedBsr = input.bsr !== null && input.bsrSource && input.bsrSource !== 'unknown' && input.bsrCaptureDate;
  addRule(results, 'BSR_MAX', hasSourcedBsr ? input.bsr : 'missing sourced BSR', '<=', Number(rules.BSR_MAX), 'flag', hasSourcedBsr && input.bsr <= Number(rules.BSR_MAX));
  addRule(results, 'OFFER_COUNT_MAX', input.offerCount, '<=', Number(rules.OFFER_COUNT_MAX), 'flag', input.offerCount !== null && input.offerCount <= Number(rules.OFFER_COUNT_MAX));
  addRule(results, 'PRICE_MIN', input.salePrice, '>=', Number(rules.PRICE_MIN), 'reject', input.salePrice !== null && input.salePrice >= Number(rules.PRICE_MIN));
  addRule(results, 'PRICE_MAX', input.salePrice, '<=', Number(rules.PRICE_MAX), 'flag', input.salePrice !== null && input.salePrice <= Number(rules.PRICE_MAX));
  addRule(results, 'PRICE_FLOOR', input.salePrice, '>', Number(rules.PRICE_FLOOR), 'flag', input.salePrice !== null && input.salePrice > Number(rules.PRICE_FLOOR));
  addRule(results, 'MAX_CAPITAL_PER_BUY', economics.capitalRequired, '<=', Number(rules.MAX_CAPITAL_PER_BUY), 'flag', economics.capitalRequired !== null && economics.capitalRequired <= Number(rules.MAX_CAPITAL_PER_BUY));

  if (rules.AMAZON_PRESENT_RULE !== 'ignore') {
    const passes = input.amazonPresent === 'false';
    const severity = rules.AMAZON_PRESENT_RULE === 'hard_reject' ? 'reject' : 'flag';
    addRule(results, 'AMAZON_PRESENT_RULE', input.amazonPresent, `== no Amazon retail (${rules.AMAZON_PRESENT_RULE} applied)`, rules.AMAZON_PRESENT_RULE, severity, passes);
  }

  const demandRule = Number(rules.DEMAND_RULE_MIN_UNITS);
  if (Number.isFinite(demandRule) && demandRule > 0) {
    const demandUnits = Number(String(input.estimatedDemand || '').match(/\d+(\.\d+)?/)?.[0]);
    const hasSourcedDemand = input.demandSource && input.demandSource !== 'unknown' && input.demandCaptureDate;
    addRule(results, 'DEMAND_RULE_MIN_UNITS', hasSourcedDemand ? demandUnits : 'missing sourced demand', '>=', demandRule, 'flag', hasSourcedDemand && demandUnits >= demandRule);
  }

  if (input.pricingFloorRisk === 'true') {
    results.push({ key: 'PRICING_FLOOR_RISK', actual: true, operator: 'must be', expected: false, severity: 'flag', passed: false, reason: 'pricing floor risk indicated by competitive summary' });
  }

  if (evidence.flags.length) {
    evidence.flags.forEach((reason) => results.push({ key: 'DATA_QUALITY', actual: reason, operator: 'must resolve', expected: 'complete data', severity: 'flag', passed: false, reason }));
  }

  return results;
}

function addRule(results, key, actual, operator, expected, severity, passed) {
  results.push({ key, actual, operator, expected, severity, passed, reason: `${key}: ${formatValue(actual)} ${operator} ${formatValue(expected)}` });
}

function decide(evidence, rules) {
  const failedRejects = rules.filter((rule) => !rule.passed && rule.severity === 'reject');
  const failedFlags = rules.filter((rule) => !rule.passed && rule.severity === 'flag');
  const reasons = [...evidence.blockers, ...failedRejects.map((rule) => rule.reason), ...failedFlags.map((rule) => rule.reason)];
  if (evidence.blockers.length) return { status: 'blocked', topReason: evidence.blockers[0], reasons, flags: failedFlags.map((rule) => rule.reason) };
  if (failedRejects.length) return { status: 'rejected', topReason: failedRejects[0].reason, reasons, flags: failedFlags.map((rule) => rule.reason) };
  if (failedFlags.length) return { status: 'flagged', topReason: failedFlags[0].reason, reasons, flags: failedFlags.map((rule) => rule.reason) };
  return { status: 'approved', topReason: 'all required evidence and qualification rules pass', reasons: ['all required evidence and qualification rules pass'], flags: [] };
}

function buildApiEvidence(input) {
  return {
    catalog: {
      endpoints: ['searchCatalogItems', 'getCatalogItem'],
      status: input.catalogStatus,
      title: input.title,
      brand: input.brand,
      category: input.category,
      dimensions: input.dimensions,
      weight: input.weight,
      listingId: input.listingId,
    },
    pricing: {
      endpoints: ['getCompetitivePricing', 'getItemOffers', 'getCompetitiveSummary'],
      status: input.pricingStatus,
      salePrice: input.salePrice,
      featuredOffer: input.featuredOffer,
      offerCount: input.offerCount,
      fbaOffers: input.fbaOffers,
      fbmOffers: input.fbmOffers,
      amazonPresent: input.amazonPresent,
      pricingFloorRisk: input.pricingFloorRisk,
    },
    fees: {
      endpoint: 'getMyFeesEstimateForASIN',
      status: input.feesStatus,
      referralFee: input.referralFee,
      fbaFee: input.fbaFee,
      totalAmazonFees: input.totalAmazonFees,
      reference: input.feeEstimateReference,
    },
    connectionHealth: state.connectionHealth,
    demand: { bsrSource: input.bsrSource, bsrCaptureDate: input.bsrCaptureDate, bsrConfidence: input.bsrConfidence, demandSource: input.demandSource, demandCaptureDate: input.demandCaptureDate, demandConfidence: input.demandConfidence },
    eligibility: { status: input.eligibilityEvidence, reference: input.eligibilityEvidenceRef, authorizationNote: input.authorizationNote },
    notifications: { ANY_OFFER_CHANGED: state.connectionHealth.anyOfferChanged, PRICING_HEALTH: state.connectionHealth.pricingHealth },
  };
}

function renderAll() {
  renderDashboard();
  renderHero();
  renderNotificationOptions();
  renderAuditLog();
  renderDetail();
}

function renderDashboard() {
  if (!tableBody) return;
  const rows = filteredEvaluations();
  tableBody.innerHTML = rows.length
    ? rows.map((evaluation) => `
      <tr data-asin="${escapeHtml(evaluation.asin)}" tabindex="0">
        <td><strong>${escapeHtml(evaluation.asin)}</strong><br><span>${escapeHtml(evaluation.title || 'Untitled')}</span></td>
        <td><span class="status ${evaluation.status}">${evaluation.status}</span></td>
        <td>${formatMoney(evaluation.inputs.salePrice)}</td>
        <td>${formatNumber(evaluation.inputs.bsr)}</td>
        <td>${formatNumber(evaluation.inputs.offerCount)}</td>
        <td>${escapeHtml(evaluation.inputs.amazonPresent || 'unknown')}</td>
        <td>${escapeHtml(evaluation.inputs.estimatedDemand || 'unknown')}</td>
        <td>${escapeHtml(sourceSummary(evaluation.inputs))}</td>
        <td>${escapeHtml(healthSummary())}</td>
        <td>${formatPercent(evaluation.economics.marginPct)}</td>
        <td>${formatPercent(evaluation.economics.roi)}</td>
        <td>${formatMoney(evaluation.economics.netProfit)}</td>
        <td>${formatMoney(evaluation.economics.capitalRequired)}</td>
        <td>${escapeHtml(evaluation.topReason)}</td>
        <td>${escapeHtml(evaluation.inputs.owner)}</td>
        <td>${formatDate(evaluation.updatedAt)}</td>
      </tr>`).join('')
    : '<tr><td colspan="16" class="empty-state">No evaluations match the current filters. Load the demo candidate or submit an ASIN.</td></tr>';

  tableBody.querySelectorAll('tr[data-asin]').forEach((row) => {
    row.addEventListener('click', () => selectAsin(row.dataset.asin));
    row.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') selectAsin(row.dataset.asin);
    });
  });
}

function filteredEvaluations() {
  return [...state.evaluations]
    .filter((evaluation) => state.filters.status === 'all' || evaluation.status === state.filters.status)
    .filter((evaluation) => {
      if (!state.filters.query) return true;
      const haystack = [evaluation.asin, evaluation.title, evaluation.brand, evaluation.inputs.owner, evaluation.topReason].join(' ').toLowerCase();
      return haystack.includes(state.filters.query);
    })
    .sort((a, b) => statusRank.indexOf(a.status) - statusRank.indexOf(b.status) || new Date(b.updatedAt) - new Date(a.updatedAt));
}

function renderHero() {
  const count = document.querySelector('#hero-candidate-count');
  const stack = document.querySelector('#hero-decision-stack');
  if (count) count.textContent = String(state.evaluations.length);
  if (stack) {
    const counts = statusRank.map((status) => [status, state.evaluations.filter((evaluation) => evaluation.status === status).length]).filter(([, total]) => total);
    stack.innerHTML = counts.length
      ? counts.map(([status, total]) => `<span class="status ${status}">${total} ${status}</span>`).join('')
      : '<span class="status blocked">No evaluations yet</span>';
  }
}

function renderDetail() {
  const evaluation = state.evaluations.find((item) => item.asin === state.selectedAsin) || state.evaluations[0];
  const actions = document.querySelector('#human-actions');
  if (!evaluation) {
    if (detailPanel) detailPanel.innerHTML = 'No ASIN selected yet.';
    if (actions) actions.innerHTML = '';
    return;
  }
  state.selectedAsin = evaluation.asin;
  if (detailTitle) detailTitle.textContent = `${evaluation.asin} — ${evaluation.title || 'Untitled ASIN'}`;
  if (detailSubtitle) detailSubtitle.textContent = `${evaluation.brand || 'Unknown brand'} · ${evaluation.category || 'Unknown category'} · ${evaluation.status.toUpperCase()}`;
  if (actions) actions.innerHTML = ['approved', 'rejected', 'flagged', 'purchased', 'closed'].map((action) => `<button class="button button-small" data-action="${action}" type="button">Mark ${action}</button>`).join('');
  actions?.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => setHumanAction(evaluation.asin, button.dataset.action)));
  if (!detailPanel) return;
  detailPanel.classList.remove('empty-state');
  detailPanel.innerHTML = `
    <div class="detail-grid">
      <article class="panel-card">
        <h3>Decision</h3>
        <p><span class="status ${evaluation.status}">${evaluation.status}</span></p>
        <p><strong>Recommended reason:</strong> ${escapeHtml(evaluation.topReason)}</p>
        <p><strong>Human action:</strong> ${escapeHtml(evaluation.humanAction || 'None yet')}</p>
      </article>
      <article class="panel-card">
        <h3>SP-API sourced values</h3>
        ${definitionList([
          ['Catalog endpoints', 'searchCatalogItems, getCatalogItem'],
          ['Title', evaluation.inputs.title],
          ['Brand', evaluation.inputs.brand],
          ['Category', evaluation.inputs.category],
          ['Package', `${evaluation.inputs.dimensions || 'unknown'}, ${evaluation.inputs.weight || 'unknown'}`],
          ['Pricing endpoints', 'getCompetitivePricing, getItemOffers, getCompetitiveSummary'],
          ['Price', formatMoney(evaluation.inputs.salePrice)],
          ['Featured Offer', evaluation.inputs.featuredOffer],
          ['Offer mix', `${formatNumber(evaluation.inputs.fbaOffers)} FBA / ${formatNumber(evaluation.inputs.fbmOffers)} FBM`],
          ['Amazon present', evaluation.inputs.amazonPresent],
          ['Fees endpoint', 'getMyFeesEstimateForASIN'],
          ['Referral fee', formatMoney(evaluation.inputs.referralFee)],
          ['FBA fee', formatMoney(evaluation.inputs.fbaFee)],
        ])}
      </article>
      <article class="panel-card">
        <h3>Human-entered supplier assumptions</h3>
        ${definitionList([
          ['Supplier', evaluation.inputs.supplierName || 'unknown'],
          ['Quote date', evaluation.inputs.quoteDate || 'unknown'],
          ['Source reference', evaluation.inputs.sourceReference || 'unknown'],
          ['Wholesale', formatMoney(evaluation.inputs.wholesaleCost)],
          ['Inbound shipping', formatMoney(evaluation.inputs.inboundShipping)],
          ['Prep', formatMoney(evaluation.inputs.prepCost)],
          ['MOQ', formatNumber(evaluation.inputs.moq)],
          ['Ad cost', formatMoney(evaluation.inputs.adCost)],
          ['Return rate', formatPercent(evaluation.inputs.returnRate)],
          ['Months to sell', formatNumber(evaluation.inputs.monthsToSell)],
          ['Storage/month', formatMoney(evaluation.inputs.monthlyStorage)],
          ['BSR evidence', `${evaluation.inputs.bsr ?? 'unknown'} · ${sourceSummary(evaluation.inputs)}`],
          ['Demand', `${evaluation.inputs.estimatedDemand || 'unknown'} · ${evaluation.inputs.demandSource || 'unknown'} · ${evaluation.inputs.demandCaptureDate || 'no date'} · ${evaluation.inputs.demandConfidence || 'unknown confidence'}`],
          ['Eligibility evidence', `${evaluation.inputs.eligibilityEvidence || 'missing'} · ${evaluation.inputs.eligibilityEvidenceRef || 'no ASIN-level reference'}`],
          ['Authorization note', evaluation.inputs.authorizationNote || 'missing'],
          ['Notification coverage', healthSummary()],
        ])}
      </article>
      <article class="panel-card waterfall">
        <h3>Profit waterfall</h3>
        ${waterfall(evaluation)}
      </article>
      <article class="panel-card wide-card">
        <h3>Rule pass/fail reasons</h3>
        <ul class="rule-results">${evaluation.rules.map((rule) => `<li class="${rule.passed ? 'pass' : 'fail'}"><strong>${escapeHtml(rule.key)}</strong> — ${rule.passed ? 'Pass' : 'Fail'} · ${escapeHtml(rule.reason)}</li>`).join('')}</ul>
      </article>
      <article class="panel-card wide-card">
        <h3>Audit history</h3>
        ${auditEntries(evaluation.audit)}
      </article>
    </div>`;
}

function renderRules() {
  if (!rulesForm) return;
  rulesForm.innerHTML = ruleMeta.map(([key, label, type, help]) => {
    if (type === 'select') {
      return `<label>${label}<select name="${key}"><option value="hard_reject">Hard reject when present</option><option value="flag">Flag when present</option><option value="ignore">Ignore</option></select><span>${help}</span></label>`;
    }
    return `<label>${label}<input name="${key}" type="number" step="0.01" value="${state.rules[key]}"><span>${help}</span></label>`;
  }).join('');
  Object.entries(state.rules).forEach(([key, value]) => {
    const field = rulesForm.elements[key];
    if (field) field.value = value;
  });
  rulesForm.addEventListener('input', () => {
    const data = new FormData(rulesForm);
    ruleMeta.forEach(([key, , type]) => {
      const value = data.get(key);
      state.rules[key] = type === 'select' ? value : (value === '' ? '' : Number(value));
    });
    state.evaluations = state.evaluations.map((evaluation) => {
      const recomputed = evaluateCandidate(evaluation.inputs, 'rules_recompute');
      return { ...recomputed, audit: [...evaluation.audit, recomputed.snapshot], humanAction: evaluation.humanAction, outcome: evaluation.outcome };
    });
    saveState();
    renderAll();
  });
}

function renderConnectionForm() {
  if (!connectionForm) return;
  Object.entries(state.connectionHealth).forEach(([key, value]) => {
    const field = connectionForm.elements[key];
    if (field) field.value = value;
  });
}

function renderNotificationOptions() {
  if (!notificationAsin) return;
  notificationAsin.innerHTML = state.evaluations.length
    ? state.evaluations.map((evaluation) => `<option value="${escapeHtml(evaluation.asin)}">${escapeHtml(evaluation.asin)}</option>`).join('')
    : '<option value="">No tracked ASINs yet</option>';
}

function renderAuditLog() {
  if (!auditLog) return;
  const snapshots = state.evaluations.flatMap((evaluation) => evaluation.audit.map((snapshot) => ({ ...snapshot, asin: evaluation.asin }))).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  auditLog.innerHTML = snapshots.length
    ? snapshots.slice(0, 18).map((snapshot) => `<article><strong>${escapeHtml(snapshot.asin)}</strong><span>${escapeHtml(snapshot.decision)}</span><p>${escapeHtml(snapshot.source)} · ${formatDate(snapshot.createdAt)} · ${escapeHtml(snapshot.topReason)}</p></article>`).join('')
    : '<p class="empty-state">No audit snapshots yet. Submit an evaluation to create the first immutable snapshot.</p>';
}

function selectAsin(asin) {
  state.selectedAsin = asin;
  renderDetail();
  document.querySelector('#detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setHumanAction(asin, action) {
  const index = state.evaluations.findIndex((evaluation) => evaluation.asin === asin);
  if (index < 0) return;
  const evaluation = state.evaluations[index];
  if (action === 'approved' && evaluation.status === 'blocked') {
    alert('Blocked evaluations cannot be approved until missing evidence is resolved.');
    return;
  }
  const snapshot = {
    ...evaluation.snapshot,
    id: `${asin}-human-${Date.now()}`,
    source: `human_action:${action}`,
    createdAt: new Date().toISOString(),
    humanAction: action,
    finalDecision: action,
    outcome: evaluation.outcome || emptyOutcome(),
  };
  state.evaluations[index] = { ...evaluation, status: action, humanAction: action, audit: [...evaluation.audit, snapshot], updatedAt: snapshot.createdAt };
  saveState();
  renderAll();
}

function emptyOutcome() {
  return { actualSellThroughDays: null, realizedMargin: null, returns: null };
}

function definitionList(items) {
  return `<dl>${items.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value ?? 'unknown')}</dd></div>`).join('')}</dl>`;
}

function waterfall(evaluation) {
  const rows = [
    ['Sale price', evaluation.inputs.salePrice, 'positive'],
    ['Landed cost', -evaluation.economics.landedCost, 'negative', evaluation.economics.formulas.landedCost],
    ['Referral fee', -evaluation.inputs.referralFee, 'negative'],
    ['FBA fee', -evaluation.inputs.fbaFee, 'negative'],
    ['Storage cost', -evaluation.economics.storageCost, 'negative', evaluation.economics.formulas.storageCost],
    ['Ad cost', -evaluation.inputs.adCost, 'negative'],
    ['Return allowance', -evaluation.economics.returnAllowance, 'negative', evaluation.economics.formulas.returnAllowance],
    ['Net profit', evaluation.economics.netProfit, evaluation.economics.netProfit >= 0 ? 'positive' : 'negative', evaluation.economics.formulas.netProfit],
  ];
  return `<div class="waterfall-list">${rows.map(([label, value, kind, formula]) => `<div><span>${escapeHtml(label)}${formula ? `<small>${escapeHtml(formula)}</small>` : ''}</span><strong class="${kind}">${formatMoney(value)}</strong></div>`).join('')}</div>
    ${definitionList([
      ['Total cost', `${formatMoney(evaluation.economics.totalCost)} (${evaluation.economics.formulas.totalCost})`],
      ['Margin %', `${formatPercent(evaluation.economics.marginPct)} (${evaluation.economics.formulas.marginPct})`],
      ['ROI', `${formatPercent(evaluation.economics.roi)} (${evaluation.economics.formulas.roi})`],
      ['Capital required', formatMoney(evaluation.economics.capitalRequired)],
    ])}`;
}

function auditEntries(entries) {
  return `<div class="snapshot-list">${entries.slice().reverse().map((entry) => `<details><summary>${escapeHtml(entry.source)} · ${formatDate(entry.createdAt)} · ${escapeHtml(entry.decision || entry.finalDecision)}</summary><pre>${escapeHtml(JSON.stringify(entry, null, 2))}</pre></details>`).join('')}</div>`;
}

function sourceSummary(input) {
  const bsr = input.bsrSource && input.bsrSource !== 'unknown' ? `BSR ${input.bsrSource} ${input.bsrCaptureDate || 'no date'} ${input.bsrConfidence || ''}` : 'BSR unknown';
  const demand = input.demandSource && input.demandSource !== 'unknown' ? `demand ${input.demandSource} ${input.demandCaptureDate || 'no date'} ${input.demandConfidence || ''}` : 'demand unknown';
  return `${bsr}; ${demand}`;
}

function healthSummary() {
  return `catalog:${state.connectionHealth.catalog} pricing:${state.connectionHealth.pricing} fees:${state.connectionHealth.fees} ANY_OFFER_CHANGED:${state.connectionHealth.anyOfferChanged} PRICING_HEALTH:${state.connectionHealth.pricingHealth}`;
}

function formatMoney(value) {
  return value === null || value === undefined || Number.isNaN(Number(value)) ? '—' : money.format(Number(value));
}

function formatPercent(value) {
  return value === null || value === undefined || Number.isNaN(Number(value)) ? '—' : percent.format(Number(value));
}

function formatNumber(value) {
  return value === null || value === undefined || value === '' || Number.isNaN(Number(value)) ? '—' : number.format(Number(value));
}

function formatValue(value) {
  if (typeof value === 'number' && Math.abs(value) < 2) return percent.format(value);
  if (typeof value === 'number') return number.format(value);
  return value ?? 'unknown';
}

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
