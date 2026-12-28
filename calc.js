'use strict';

// Mexico Infonavit Subcuenta de Vivienda (5% employer contribution),
// Infonavit vs Bank mortgage comparison, and 30% DTI affordability engine.
// All monetary amounts are computed in integer centavos (1 MXN = 100 centavos)
// to prevent floating-point drift and ensure exact amortization balance closure.

const LAW_META = Object.freeze({
  region: 'MX',
  taxYear: '2025-2026',
  effectiveFrom: '2026-02-01',
  reviewDue: '2027-02-01',
  authority: 'Infonavit & INEGI (UMA 2026)',
  officialUrl: 'https://portalmx.infonavit.org.mx/'
});

// INEGI 2026 UMA (effective Feb 1, 2026): daily $117.31, monthly $3,566.22, annual $42,794.64
const UMA_DAILY_CENTS = 11731;
const UMA_MONTHLY_CENTS = 356622;
const UMA_ANNUAL_CENTS = 4279464;
const EMPLOYER_CONTRIB_BPS = 500; // 5.00% of SBC
const DTI_SAFE_PCT = 30;
const DTI_CAUTION_PCT = 35;
const MAX_AMOUNT_CENTS = 10_000_000_000; // $100,000,000.00 MXN

// Infonavit Crédito Tradicional differentiated fixed annual rates (basis points)
// indexed by salary in monthly UMAs (tenths from 2.6 to 6.6+).
const INFONAVIT_RATE_TABLE = Object.freeze([
  [26, 369], [27, 388], [28, 407], [29, 426], [30, 445],
  [31, 464], [32, 483], [33, 502], [34, 521], [35, 540],
  [36, 559], [37, 578], [38, 596], [39, 615], [40, 634],
  [41, 653], [42, 672], [43, 691], [44, 710], [45, 729],
  [46, 748], [47, 767], [48, 786], [49, 805], [50, 819],
  [51, 833], [52, 847], [53, 861], [54, 876], [55, 890],
  [56, 904], [57, 918], [58, 932], [59, 946], [60, 960],
  [61, 974], [62, 989], [63, 1003], [64, 1017], [65, 1031],
  [66, 1045]
]);

const DEFAULT_CONFIG = Object.freeze({
  salaryMxn: 28000,
  subcuentaMxn: 140000,
  horizonYears: 2,
  propertyPriceMxn: 1200000,
  downPaymentMxn: 120000,
  existingDebtMxn: 0,
  termYears: 20,
  bankRatePct: 10.5,
  subcuentaYieldPct: 5.0,
  applyOngoing5Pct: true,
  customInfonavitRate: false,
  infonavitRatePct: 10.45,
  bimestres: 9
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function clampFloat(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function mxnToCents(mxn, fallbackMxn = 0) {
  const n = Number(mxn);
  if (!Number.isFinite(n)) return Math.round(fallbackMxn * 100);
  return clampInt(Math.round(n * 100), 0, MAX_AMOUNT_CENTS, Math.round(fallbackMxn * 100));
}

function normalizeConfig(raw = {}) {
  const salaryCents = mxnToCents(raw.salaryMxn, DEFAULT_CONFIG.salaryMxn);
  const subcuentaCents = mxnToCents(raw.subcuentaMxn, DEFAULT_CONFIG.subcuentaMxn);
  const horizonYears = clampInt(raw.horizonYears, 0, 15, DEFAULT_CONFIG.horizonYears);
  const propertyPriceCents = mxnToCents(raw.propertyPriceMxn, DEFAULT_CONFIG.propertyPriceMxn);
  const downPaymentCents = mxnToCents(raw.downPaymentMxn, DEFAULT_CONFIG.downPaymentMxn);
  const existingDebtCents = mxnToCents(raw.existingDebtMxn, DEFAULT_CONFIG.existingDebtMxn);
  const termYears = clampInt(raw.termYears, 5, 30, DEFAULT_CONFIG.termYears);
  const bankRateBps = clampInt(
    Math.round(clampFloat(raw.bankRatePct, 1, 30, DEFAULT_CONFIG.bankRatePct) * 100),
    100, 3000, 1050
  );
  const subcuentaYieldBps = clampInt(
    Math.round(clampFloat(raw.subcuentaYieldPct, 0, 15, DEFAULT_CONFIG.subcuentaYieldPct) * 100),
    0, 1500, 500
  );
  const applyOngoing5Pct = raw.applyOngoing5Pct === undefined ? DEFAULT_CONFIG.applyOngoing5Pct : Boolean(raw.applyOngoing5Pct);
  const customInfonavitRate = Boolean(raw.customInfonavitRate);
  const infonavitOverrideBps = clampInt(
    Math.round(clampFloat(raw.infonavitRatePct, 1, 20, DEFAULT_CONFIG.infonavitRatePct) * 100),
    100, 2000, 904
  );
  const bimestres = clampInt(raw.bimestres, 0, 60, DEFAULT_CONFIG.bimestres);

  return {
    salaryCents,
    subcuentaCents,
    horizonYears,
    propertyPriceCents,
    downPaymentCents,
    existingDebtCents,
    termYears,
    bankRateBps,
    subcuentaYieldBps,
    applyOngoing5Pct,
    customInfonavitRate,
    infonavitOverrideBps,
    bimestres
  };
}

function getUmaRatio(salaryCents) {
  if (salaryCents <= 0) return 0;
  return salaryCents / UMA_MONTHLY_CENTS;
}

function getInfonavitRateBps(salaryCents) {
  if (salaryCents <= 0) return INFONAVIT_RATE_TABLE[0][1];
  const umaTenths = Math.round(getUmaRatio(salaryCents) * 10);
  if (umaTenths <= 26) return 369;
  if (umaTenths >= 66) return 1045;
  const hit = INFONAVIT_RATE_TABLE.find(([u]) => u === umaTenths);
  return hit ? hit[1] : 1045;
}

// Bimonthly Subcuenta de Vivienda projection (6 employer deposits/year = 5% of SBC)
function projectSubcuenta(startBalanceCents, salaryCents, horizonYears, yieldBps) {
  const monthlyContribCents = Math.round((salaryCents * EMPLOYER_CONTRIB_BPS) / 10000);
  const bimonthlyContribCents = monthlyContribCents * 2;
  const bimonthlyRate = (yieldBps / 10000) / 6;

  let balance = Math.max(0, Math.round(startBalanceCents));
  let totalDeposits = 0;
  let totalYield = 0;
  const yearlyRows = [];

  for (let yr = 1; yr <= horizonYears; yr++) {
    let yearDeposits = 0;
    let yearYield = 0;
    for (let b = 0; b < 6; b++) {
      const periodYield = Math.round(balance * bimonthlyRate);
      balance += periodYield + bimonthlyContribCents;
      yearYield += periodYield;
      yearDeposits += bimonthlyContribCents;
    }
    totalDeposits += yearDeposits;
    totalYield += yearYield;
    yearlyRows.push({
      year: yr,
      depositsCents: yearDeposits,
      yieldCents: yearYield,
      endBalanceCents: balance
    });
  }

  return {
    startBalanceCents,
    monthlyContribCents,
    bimonthlyContribCents,
    totalDepositsCents: totalDeposits,
    totalYieldCents: totalYield,
    projectedBalanceCents: balance,
    yearlyRows
  };
}

function calcScheduledPaymentCents(principalCents, rateBps, termMonths) {
  if (principalCents <= 0 || termMonths <= 0) return 0;
  if (rateBps <= 0) return Math.round(principalCents / termMonths);
  const r = (rateBps / 10000) / 12;
  const factor = Math.pow(1 + r, -termMonths);
  return Math.round((principalCents * r) / (1 - factor));
}

function maxPrincipalFromPaymentCents(maxPaymentCents, rateBps, termMonths) {
  if (maxPaymentCents <= 0 || termMonths <= 0) return 0;
  if (rateBps <= 0) return maxPaymentCents * termMonths;
  const r = (rateBps / 10000) / 12;
  const factor = Math.pow(1 + r, -termMonths);
  return Math.round((maxPaymentCents * (1 - factor)) / r);
}

// Month-by-month amortization in integer centavos with optional bimonthly 5% abono a capital.
// Guarantees sum(principalPaid + extraAbono) === principalCents with zero residual tail drift.
function simulateMortgage(principalCents, rateBps, termYears, bimonthlyAbonoCents = 0) {
  const termMonths = termYears * 12;
  const principal = Math.max(0, Math.round(principalCents));
  const scheduledPaymentCents = calcScheduledPaymentCents(principal, rateBps, termMonths);

  if (principal === 0) {
    return {
      principalCents: 0,
      rateBps,
      termMonths,
      scheduledPaymentCents: 0,
      effectiveMonths: 0,
      totalInterestCents: 0,
      totalPrincipalCents: 0,
      totalAbonoCents: 0,
      totalPaidCents: 0,
      yearlyRows: []
    };
  }

  const r = (rateBps / 10000) / 12;
  let balance = principal;
  let totalInterestCents = 0;
  let totalPrincipalCents = 0;
  let totalAbonoCents = 0;
  let effectiveMonths = 0;
  const yearlyRows = [];

  for (let yr = 1; yr <= termYears; yr++) {
    const startBal = balance;
    let yrInterest = 0;
    let yrPrincipal = 0;
    let yrAbono = 0;

    for (let m = 1; m <= 12; m++) {
      if (balance <= 0) break;
      const monthIdx = (yr - 1) * 12 + m;
      effectiveMonths = monthIdx;
      const interest = Math.round(balance * r);
      let regularPrincipal = 0;

      if (monthIdx === termMonths && bimonthlyAbonoCents === 0) {
        regularPrincipal = balance;
      } else {
        regularPrincipal = Math.min(balance, Math.max(0, scheduledPaymentCents - interest));
        if (regularPrincipal === 0 && balance > 0) {
          regularPrincipal = Math.min(balance, 1);
        }
      }

      balance -= regularPrincipal;
      yrInterest += interest;
      yrPrincipal += regularPrincipal;
      totalInterestCents += interest;
      totalPrincipalCents += regularPrincipal;

      if (bimonthlyAbonoCents > 0 && monthIdx % 2 === 0 && balance > 0) {
        const abono = Math.min(balance, bimonthlyAbonoCents);
        balance -= abono;
        yrAbono += abono;
        totalAbonoCents += abono;
      }

      // Close tiny final residual if reaching scheduled end with ongoing abono
      if (monthIdx === termMonths && balance > 0) {
        yrPrincipal += balance;
        totalPrincipalCents += balance;
        balance = 0;
      }
    }

    yearlyRows.push({
      year: yr,
      startBalanceCents: startBal,
      interestCents: yrInterest,
      principalCents: yrPrincipal,
      abonoCents: yrAbono,
      endBalanceCents: balance
    });

    if (balance <= 0) break;
  }

  return {
    principalCents: principal,
    rateBps,
    termMonths,
    scheduledPaymentCents,
    effectiveMonths,
    totalInterestCents,
    totalPrincipalCents,
    totalAbonoCents,
    totalPaidCents: totalInterestCents + totalPrincipalCents + totalAbonoCents,
    yearlyRows
  };
}

function evaluateDti(paymentCents, existingDebtCents, salaryCents) {
  if (salaryCents <= 0) {
    return {
      housingDtiPct: 0,
      totalDtiPct: 0,
      status: paymentCents + existingDebtCents > 0 ? 'over' : 'none',
      maxSafeDebtCents: 0,
      maxSafePaymentCents: 0
    };
  }
  const housingDtiPct = (paymentCents / salaryCents) * 100;
  const totalDtiPct = ((paymentCents + existingDebtCents) / salaryCents) * 100;
  const maxSafeDebtCents = Math.round((salaryCents * DTI_SAFE_PCT) / 100);
  const maxSafePaymentCents = Math.max(0, maxSafeDebtCents - existingDebtCents);

  let status = 'viable';
  if (totalDtiPct > DTI_CAUTION_PCT) status = 'over';
  else if (totalDtiPct > DTI_SAFE_PCT) status = 'tight';

  return {
    housingDtiPct,
    totalDtiPct,
    status,
    maxSafeDebtCents,
    maxSafePaymentCents
  };
}

function estimateInfonavitReadiness(cfg, umaRatio, projectedSubcuentaCents) {
  // T100 track targets lower-income brackets (approx <= 5.3 UMA / 2 minimum wages) with >= 3 bimestres (100 pts).
  // Traditional track requires >= 1,080 pts (typically >= 6 continuous bimestres + age + salary + Subcuenta).
  const isT100Band = umaRatio > 0 && umaRatio <= 5.3;
  const t100Ready = isT100Band && cfg.bimestres >= 3 && cfg.salaryCents > 0;

  // Indicative traditional point band (0..1200 scale, never claiming exact Mi Cuenta Infonavit result)
  const bimPts = cfg.bimestres >= 18 ? 330 : cfg.bimestres >= 9 ? 245 : cfg.bimestres >= 6 ? 191 : cfg.bimestres >= 3 ? 115 : 0;
  const salPts = umaRatio >= 4.2 ? 144 : umaRatio >= 2.7 ? 128 : umaRatio > 0 ? 111 : 0;
  const subPts = projectedSubcuentaCents >= 10_000_000 ? 124 : projectedSubcuentaCents >= 5_000_000 ? 116 : projectedSubcuentaCents > 0 ? 108 : 100;
  const baseProfilePts = cfg.salaryCents > 0 ? 520 : 0; // representative age/contract/employer baseline
  const approxTraditionalPts = Math.min(1200, bimPts + salPts + subPts + baseProfilePts);
  const traditionalReady = cfg.salaryCents > 0 && cfg.bimestres >= 6 && approxTraditionalPts >= 1080;

  return {
    isT100Band,
    t100Ready,
    approxTraditionalPts,
    traditionalReady
  };
}

// DST-proof UTC calendar math for payoff target month/year (R132 #4)
function computeUtcTargetMonth(monthsFromNow, now = new Date()) {
  const baseYear = now.getUTCFullYear();
  const baseMonth = now.getUTCMonth();
  const totalMonths = baseYear * 12 + baseMonth + Math.max(0, Math.round(monthsFromNow));
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  return new Date(Date.UTC(targetYear, targetMonth, 1));
}

function isLawReviewDue(now = new Date()) {
  const [y, m, d] = LAW_META.reviewDue.split('-').map(Number);
  const dueUtc = Date.UTC(y, m - 1, d);
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayUtc > dueUtc;
}

function evaluateScenario(rawInput, now = new Date()) {
  const cfg = normalizeConfig(rawInput);
  const umaRatio = getUmaRatio(cfg.salaryCents);
  const autoInfonavitRateBps = getInfonavitRateBps(cfg.salaryCents);
  const infonavitRateBps = cfg.customInfonavitRate ? cfg.infonavitOverrideBps : autoInfonavitRateBps;

  const subcuenta = projectSubcuenta(
    cfg.subcuentaCents,
    cfg.salaryCents,
    cfg.horizonYears,
    cfg.subcuentaYieldBps
  );

  // Infonavit uses Subcuenta + Cash Down Payment; Bank uses Cash Down Payment only
  // (Bank Cofinavit is optional, here we compare direct Infonavit vs traditional Bank mortgage).
  const infonavitTotalDownCents = cfg.downPaymentCents + subcuenta.projectedBalanceCents;
  const infonavitPrincipalCents = Math.max(0, cfg.propertyPriceCents - infonavitTotalDownCents);
  const bankPrincipalCents = Math.max(0, cfg.propertyPriceCents - cfg.downPaymentCents);

  const bimonthlyAbono = cfg.applyOngoing5Pct ? subcuenta.bimonthlyContribCents : 0;
  const infonavit = simulateMortgage(infonavitPrincipalCents, infonavitRateBps, cfg.termYears, bimonthlyAbono);
  const infonavitNoAbono = simulateMortgage(infonavitPrincipalCents, infonavitRateBps, cfg.termYears, 0);
  const bank = simulateMortgage(bankPrincipalCents, cfg.bankRateBps, cfg.termYears, 0);

  const infonavitDti = evaluateDti(infonavit.scheduledPaymentCents, cfg.existingDebtCents, cfg.salaryCents);
  const bankDti = evaluateDti(bank.scheduledPaymentCents, cfg.existingDebtCents, cfg.salaryCents);

  const termMonths = cfg.termYears * 12;
  const maxSafeInfonavitLoanCents = maxPrincipalFromPaymentCents(
    infonavitDti.maxSafePaymentCents, infonavitRateBps, termMonths
  );
  const maxSafeBankLoanCents = maxPrincipalFromPaymentCents(
    bankDti.maxSafePaymentCents, cfg.bankRateBps, termMonths
  );

  const maxSafePropertyInfonavitCents = maxSafeInfonavitLoanCents + infonavitTotalDownCents;
  const maxSafePropertyBankCents = maxSafeBankLoanCents + cfg.downPaymentCents;

  const monthlyDiffCents = bank.scheduledPaymentCents - infonavit.scheduledPaymentCents;
  const totalInterestDiffCents = bank.totalInterestCents - infonavit.totalInterestCents;
  const abonoMonthsSaved = Math.max(0, infonavitNoAbono.effectiveMonths - infonavit.effectiveMonths);
  const abonoInterestSavedCents = Math.max(0, infonavitNoAbono.totalInterestCents - infonavit.totalInterestCents);

  const readiness = estimateInfonavitReadiness(cfg, umaRatio, subcuenta.projectedBalanceCents);
  const payoffDateUtc = computeUtcTargetMonth(
    cfg.horizonYears * 12 + infonavit.effectiveMonths,
    now
  );

  return {
    lawMeta: LAW_META,
    reviewDueExceeded: isLawReviewDue(now),
    config: cfg,
    umaRatio,
    autoInfonavitRateBps,
    subcuenta,
    infonavitTotalDownCents,
    infonavit,
    bank,
    infonavitDti,
    bankDti,
    maxSafePropertyInfonavitCents,
    maxSafePropertyBankCents,
    monthlyDiffCents,
    totalInterestDiffCents,
    abonoMonthsSaved,
    abonoInterestSavedCents,
    readiness,
    payoffDateUtc
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    UMA_DAILY_CENTS,
    UMA_MONTHLY_CENTS,
    UMA_ANNUAL_CENTS,
    EMPLOYER_CONTRIB_BPS,
    DTI_SAFE_PCT,
    DTI_CAUTION_PCT,
    INFONAVIT_RATE_TABLE,
    DEFAULT_CONFIG,
    mxnToCents,
    normalizeConfig,
    getUmaRatio,
    getInfonavitRateBps,
    projectSubcuenta,
    calcScheduledPaymentCents,
    maxPrincipalFromPaymentCents,
    simulateMortgage,
    evaluateDti,
    estimateInfonavitReadiness,
    computeUtcTargetMonth,
    isLawReviewDue,
    evaluateScenario
  };
}
