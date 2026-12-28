'use strict';

(() => {
  const STORAGE_KEY = 'mx-infonavit-pts:v1:state';
  const LANG_KEY = 'mx-infonavit-pts:v1:lang';
  const SHORT_MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const SHORT_MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  const $ = id => document.getElementById(id);

  const els = {
    version: $('version'),
    activeVersion: $('activeVersion'),
    help: $('help'),
    dialog: document.querySelector('dialog[aria-labelledby="guide"]'),
    language: $('language'),
    share: $('share'),
    lawReviewBanner: $('lawReviewBanner'),
    liveInf: $('liveInf'),
    liveBank: $('liveBank'),
    liveDti: $('liveDti'),
    liveDtiWrap: $('liveDtiWrap'),
    tabInputs: $('tabInputs'),
    tabCompare: $('tabCompare'),
    tabSchedule: $('tabSchedule'),
    panelInputs: $('panelInputs'),
    panelCompare: $('panelCompare'),
    panelSchedule: $('panelSchedule'),
    umaBadge: $('umaBadge'),
    salaryInput: $('salaryInput'),
    salaryHint: $('salaryHint'),
    subcuentaInput: $('subcuentaInput'),
    horizonYears: $('horizonYears'),
    propertyPriceInput: $('propertyPriceInput'),
    downPaymentInput: $('downPaymentInput'),
    existingDebtInput: $('existingDebtInput'),
    termYears: $('termYears'),
    bankRateInput: $('bankRateInput'),
    apply5PctToggle: $('apply5PctToggle'),
    customRateToggle: $('customRateToggle'),
    customRateWrap: $('customRateWrap'),
    infonavitRateInput: $('infonavitRateInput'),
    subcuentaYieldInput: $('subcuentaYieldInput'),
    bimestresInput: $('bimestresInput'),
    loadSampleBtn: $('loadSampleBtn'),
    resetBtn: $('resetBtn'),
    dtiBadge: $('dtiBadge'),
    infRateTag: $('infRateTag'),
    bankRateTag: $('bankRateTag'),
    infMonthlyOut: $('infMonthlyOut'),
    bankMonthlyOut: $('bankMonthlyOut'),
    infDtiText: $('infDtiText'),
    bankDtiText: $('bankDtiText'),
    dtiCapMark: $('dtiCapMark'),
    dtiFill: $('dtiFill'),
    verdictText: $('verdictText'),
    bdDepositVal: $('bdDepositVal'),
    bdSubLabel: $('bdSubLabel'),
    bdSubVal: $('bdSubVal'),
    bdPrincipalVal: $('bdPrincipalVal'),
    bdPtsVal: $('bdPtsVal'),
    cmpInfPrincipal: $('cmpInfPrincipal'),
    cmpBankPrincipal: $('cmpBankPrincipal'),
    cmpInfMonthly: $('cmpInfMonthly'),
    cmpBankMonthly: $('cmpBankMonthly'),
    cmpInfInterest: $('cmpInfInterest'),
    cmpBankInterest: $('cmpBankInterest'),
    cmpInfTerm: $('cmpInfTerm'),
    cmpBankTerm: $('cmpBankTerm'),
    cmpInfMax: $('cmpInfMax'),
    cmpBankMax: $('cmpBankMax'),
    abonoNote: $('abonoNote'),
    copySummaryBtn: $('copySummaryBtn'),
    printBtn: $('printBtn'),
    schDepLabel: $('schDepLabel'),
    schDepVal: $('schDepVal'),
    schYieldVal: $('schYieldVal'),
    schFinalVal: $('schFinalVal'),
    scheduleBody: $('scheduleBody'),
    scheduleEmpty: $('scheduleEmpty'),
    toast: $('toast'),
    toastText: $('toastText'),
    toastUndo: $('toastUndo')
  };

  let state = { ...DEFAULT_CONFIG };
  let currentLang = 'en';
  let mobileTab = 'inputs';
  let desktopRightTab = 'compare';
  let lastResult = null;
  let toastTimer = null;
  let undoSnapshot = null;

  function loadStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Storage unavailable in private browsing or quota full. */
    }
  }

  function removeStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Ignore storage cleanup failures. */
    }
  }

  function restoreState() {
    const raw = loadStorage(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state = { ...DEFAULT_CONFIG, ...parsed };
      }
    } catch {
      state = { ...DEFAULT_CONFIG };
    }
  }

  function persistState() {
    saveStorage(STORAGE_KEY, JSON.stringify(state));
  }

  function dict() {
    return messages[currentLang] || messages.en;
  }

  function fmt(key, vars = {}) {
    let text = dict()[key] ?? messages.en[key] ?? '';
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  }

  function formatMxn(cents) {
    const whole = Math.round(cents / 100);
    const loc = currentLang === 'es' ? 'es-MX' : 'en-US';
    return '$' + whole.toLocaleString(loc);
  }

  function formatRate(bps) {
    return (bps / 100).toFixed(2);
  }

  function formatTermMonths(totalMonths) {
    if (totalMonths <= 0) return '—';
    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;
    return fmt('termMonthsFmt', { yrs, mos });
  }

  function formatUtcMonth(dateObj) {
    const m = dateObj.getUTCMonth();
    const y = dateObj.getUTCFullYear();
    const names = currentLang === 'es' ? SHORT_MONTHS_ES : SHORT_MONTHS_EN;
    return `${names[m]} ${y}`;
  }

  function initLanguageOptions() {
    const sel = els.language;
    sel.textContent = '';
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = dict().auto;
    sel.appendChild(autoOpt);
    for (const [code, entry] of Object.entries(messages)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = entry.name;
      sel.appendChild(opt);
    }
    const manual = loadStorage(LANG_KEY);
    sel.value = manual && Object.hasOwn(messages, manual) ? manual : 'auto';
  }

  function resolveLang() {
    const urlLang = new URLSearchParams(location.search).get('lang');
    const urlMatch = matchLanguage(urlLang);
    if (urlMatch) return urlMatch;
    const manual = loadStorage(LANG_KEY);
    if (manual && Object.hasOwn(messages, manual)) return manual;
    return detectLanguage(navigator.languages, navigator.language);
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = 'ltr';
    document.title = dict().appTitle;

    for (const el of document.querySelectorAll('[data-text]')) {
      const key = el.dataset.text;
      if (Object.hasOwn(dict(), key)) {
        el.textContent = dict()[key];
      }
    }

    const autoOpt = els.language.querySelector('option[value="auto"]');
    if (autoOpt) autoOpt.textContent = dict().auto;

    for (const opt of els.termYears.options) {
      opt.textContent = fmt('termOption', { years: opt.value });
    }

    els.help.setAttribute('aria-label', dict().help);
    const closeBtn = els.dialog.querySelector('#close');
    if (closeBtn) closeBtn.setAttribute('aria-label', dict().close);
  }

  function syncInputsFromState() {
    els.salaryInput.value = state.salaryMxn;
    els.subcuentaInput.value = state.subcuentaMxn;
    els.horizonYears.value = String(state.horizonYears);
    els.propertyPriceInput.value = state.propertyPriceMxn;
    els.downPaymentInput.value = state.downPaymentMxn;
    els.existingDebtInput.value = state.existingDebtMxn;
    els.termYears.value = String(state.termYears);
    els.bankRateInput.value = state.bankRatePct;
    els.apply5PctToggle.checked = Boolean(state.applyOngoing5Pct);
    els.customRateToggle.checked = Boolean(state.customInfonavitRate);
    els.customRateWrap.hidden = !state.customInfonavitRate;
    els.infonavitRateInput.value = state.infonavitRatePct;
    els.subcuentaYieldInput.value = state.subcuentaYieldPct;
    els.bimestresInput.value = state.bimestres;

    for (const btn of document.querySelectorAll('.preset-btn[data-salary]')) {
      const active = Number(btn.dataset.salary) === Number(state.salaryMxn);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function readStateFromInputs() {
    state.salaryMxn = Math.max(0, Number(els.salaryInput.value) || 0);
    state.subcuentaMxn = Math.max(0, Number(els.subcuentaInput.value) || 0);
    state.horizonYears = Number(els.horizonYears.value) || 0;
    state.propertyPriceMxn = Math.max(0, Number(els.propertyPriceInput.value) || 0);
    state.downPaymentMxn = Math.max(0, Number(els.downPaymentInput.value) || 0);
    state.existingDebtMxn = Math.max(0, Number(els.existingDebtInput.value) || 0);
    state.termYears = Number(els.termYears.value) || 20;
    state.bankRatePct = Math.max(1, Number(els.bankRateInput.value) || 10.5);
    state.applyOngoing5Pct = els.apply5PctToggle.checked;
    state.customInfonavitRate = els.customRateToggle.checked;
    els.customRateWrap.hidden = !state.customInfonavitRate;
    state.infonavitRatePct = Math.max(1, Number(els.infonavitRateInput.value) || 9.04);
    state.subcuentaYieldPct = Math.max(0, Number(els.subcuentaYieldInput.value) || 0);
    state.bimestres = Math.max(0, Math.round(Number(els.bimestresInput.value) || 0));

    for (const btn of document.querySelectorAll('.preset-btn[data-salary]')) {
      const active = Number(btn.dataset.salary) === Number(state.salaryMxn);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function renderSchedule(res) {
    const tbody = els.scheduleBody;
    tbody.textContent = '';

    els.schDepLabel.textContent = fmt('schSubDeposit', { years: res.config.horizonYears });
    els.schDepVal.textContent = formatMxn(res.subcuenta.totalDepositsCents);
    els.schYieldVal.textContent = formatMxn(res.subcuenta.totalYieldCents);
    els.schFinalVal.textContent = formatMxn(res.subcuenta.projectedBalanceCents);

    const maxYears = Math.max(
      res.subcuenta.yearlyRows.length,
      res.infonavit.yearlyRows.length,
      res.bank.yearlyRows.length
    );

    if (maxYears === 0) {
      els.scheduleEmpty.hidden = false;
      return;
    }
    els.scheduleEmpty.hidden = true;

    let cumInfInt = 0;
    let cumBankInt = 0;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < maxYears; i++) {
      const subRow = res.subcuenta.yearlyRows[i];
      const infRow = res.infonavit.yearlyRows[i];
      const bankRow = res.bank.yearlyRows[i];
      if (infRow) cumInfInt += infRow.interestCents;
      if (bankRow) cumBankInt += bankRow.interestCents;

      const tr = document.createElement('tr');
      const cells = [
        String(i + 1),
        subRow ? formatMxn(subRow.endBalanceCents) : '—',
        infRow ? formatMxn(infRow.endBalanceCents) : '$0',
        bankRow ? formatMxn(bankRow.endBalanceCents) : '$0',
        formatMxn(cumBankInt - cumInfInt)
      ];
      cells.forEach((val, idx) => {
        const td = document.createElement('td');
        if (idx > 0) td.className = 'num tabular';
        else td.className = 'tabular';
        td.dir = 'ltr';
        td.textContent = val;
        tr.appendChild(td);
      });
      frag.appendChild(tr);
    }

    tbody.appendChild(frag);
  }

  function render() {
    const res = evaluateScenario(state);
    lastResult = res;

    // Cross-year reviewDue check (R130): display subtle yellow banner while keeping calculator open
    const pastReview = Boolean(LAW_META.reviewDue && res.reviewDueExceeded);
    els.lawReviewBanner.hidden = !pastReview;

    const umaTxt = res.umaRatio.toFixed(2);
    const infRateTxt = formatRate(res.infonavit.rateBps);
    const bankRateTxt = formatRate(res.bank.rateBps);

    els.umaBadge.textContent = fmt('umaBadge', { uma: umaTxt, rate: infRateTxt });
    els.salaryHint.textContent = fmt('salaryHint', {
      monthly: formatMxn(res.subcuenta.monthlyContribCents),
      bimonthly: formatMxn(res.subcuenta.bimonthlyContribCents)
    });

    // Mobile live bar
    els.liveInf.textContent = formatMxn(res.infonavit.scheduledPaymentCents);
    els.liveBank.textContent = formatMxn(res.bank.scheduledPaymentCents);
    els.liveDti.textContent = `${res.infonavitDti.totalDtiPct.toFixed(1)}%`;
    els.liveDtiWrap.className = `live-dti is-${res.infonavitDti.status}`;

    // DTI Badge
    const dtiStatus = res.infonavitDti.status;
    const badgeKey = dtiStatus === 'viable' ? 'dtiViable' :
      dtiStatus === 'tight' ? 'dtiTight' :
      dtiStatus === 'over' ? 'dtiOver' : 'dtiNone';
    els.dtiBadge.textContent = dict()[badgeKey];
    els.dtiBadge.className = `status-badge is-${dtiStatus}`;

    // Monthly comparison tiles
    els.infRateTag.textContent = fmt('rateTag', { rate: infRateTxt });
    els.bankRateTag.textContent = fmt('rateTag', { rate: bankRateTxt });
    els.infMonthlyOut.textContent = formatMxn(res.infonavit.scheduledPaymentCents);
    els.bankMonthlyOut.textContent = formatMxn(res.bank.scheduledPaymentCents);
    els.infDtiText.textContent = fmt('dtiBreakdown', {
      housing: res.infonavitDti.housingDtiPct.toFixed(1),
      total: res.infonavitDti.totalDtiPct.toFixed(1)
    });
    els.bankDtiText.textContent = fmt('dtiBreakdown', {
      housing: res.bankDti.housingDtiPct.toFixed(1),
      total: res.bankDti.totalDtiPct.toFixed(1)
    });

    // 30% DTI gauge (0..50% visual range so 30% marker is at 60%)
    const clampedPct = Math.min(50, Math.max(0, res.infonavitDti.totalDtiPct));
    els.dtiFill.style.width = `${(clampedPct / 50) * 100}%`;
    els.dtiFill.className = `meter-fill is-${dtiStatus}`;
    els.dtiCapMark.textContent = fmt('dtiCapMark', { amount: formatMxn(res.infonavitDti.maxSafePaymentCents) });

    // Verdict copy
    if (res.config.salaryCents <= 0 || res.config.propertyPriceCents <= 0) {
      els.verdictText.textContent = dict().verdictZero;
    } else if (res.monthlyDiffCents >= 0) {
      els.verdictText.textContent = fmt('verdictSave', {
        diff: formatMxn(res.monthlyDiffCents),
        totalSaved: formatMxn(Math.max(0, res.totalInterestDiffCents)),
        maxProp: formatMxn(res.maxSafePropertyInfonavitCents)
      });
    } else {
      els.verdictText.textContent = fmt('verdictBankCheaper', {
        diff: formatMxn(Math.abs(res.monthlyDiffCents)),
        subcuenta: formatMxn(res.subcuenta.projectedBalanceCents),
        maxProp: formatMxn(res.maxSafePropertyInfonavitCents)
      });
    }

    // Subcuenta & Precalificación breakdown
    els.bdDepositVal.textContent = formatMxn(res.subcuenta.monthlyContribCents);
    els.bdSubLabel.textContent = fmt('bdProjectedSub', { years: res.config.horizonYears });
    els.bdSubVal.textContent = formatMxn(res.subcuenta.projectedBalanceCents);
    els.bdPrincipalVal.textContent = formatMxn(res.infonavit.principalCents);

    if (res.readiness.t100Ready) {
      els.bdPtsVal.textContent = fmt('ptsT100Ready', { bim: res.config.bimestres });
    } else if (res.readiness.traditionalReady) {
      els.bdPtsVal.textContent = fmt('ptsTradReady', { pts: res.readiness.approxTraditionalPts });
    } else {
      els.bdPtsVal.textContent = fmt('ptsBuilding', { pts: res.readiness.approxTraditionalPts });
    }

    // Comparison Table
    els.cmpInfPrincipal.textContent = formatMxn(res.infonavit.principalCents);
    els.cmpBankPrincipal.textContent = formatMxn(res.bank.principalCents);
    els.cmpInfMonthly.textContent = formatMxn(res.infonavit.scheduledPaymentCents);
    els.cmpBankMonthly.textContent = formatMxn(res.bank.scheduledPaymentCents);
    els.cmpInfInterest.textContent = formatMxn(res.infonavit.totalInterestCents);
    els.cmpBankInterest.textContent = formatMxn(res.bank.totalInterestCents);
    els.cmpInfTerm.textContent = formatTermMonths(res.infonavit.effectiveMonths);
    els.cmpBankTerm.textContent = formatTermMonths(res.bank.effectiveMonths);
    els.cmpInfMax.textContent = formatMxn(res.maxSafePropertyInfonavitCents);
    els.cmpBankMax.textContent = formatMxn(res.maxSafePropertyBankCents);

    if (res.config.applyOngoing5Pct && res.abonoMonthsSaved > 0) {
      els.abonoNote.hidden = false;
      els.abonoNote.textContent = fmt('abonoNote', {
        months: res.abonoMonthsSaved,
        saved: formatMxn(res.abonoInterestSavedCents),
        date: formatUtcMonth(res.payoffDateUtc)
      });
    } else {
      els.abonoNote.hidden = true;
    }

    renderSchedule(res);
  }

  function applyTabLayout() {
    const isDesktop = matchMedia('(min-width: 920px)').matches;
    if (isDesktop) {
      els.panelInputs.classList.add('is-active');
      els.panelCompare.classList.toggle('is-active', desktopRightTab === 'compare');
      els.panelSchedule.classList.toggle('is-active', desktopRightTab === 'schedule');
      els.tabInputs.setAttribute('aria-selected', 'false');
      els.tabCompare.setAttribute('aria-selected', desktopRightTab === 'compare' ? 'true' : 'false');
      els.tabSchedule.setAttribute('aria-selected', desktopRightTab === 'schedule' ? 'true' : 'false');
    } else {
      els.panelInputs.classList.toggle('is-active', mobileTab === 'inputs');
      els.panelCompare.classList.toggle('is-active', mobileTab === 'compare');
      els.panelSchedule.classList.toggle('is-active', mobileTab === 'schedule');
      els.tabInputs.setAttribute('aria-selected', mobileTab === 'inputs' ? 'true' : 'false');
      els.tabCompare.setAttribute('aria-selected', mobileTab === 'compare' ? 'true' : 'false');
      els.tabSchedule.setAttribute('aria-selected', mobileTab === 'schedule' ? 'true' : 'false');
    }
  }

  function showToast(text, undoData = null) {
    clearTimeout(toastTimer);
    els.toastText.textContent = text;
    undoSnapshot = undoData;
    els.toastUndo.hidden = !undoData;

    try {
      if (els.toast.matches(':popover-open')) els.toast.hidePopover();
      els.toast.showPopover();
    } catch {
      els.toast.classList.add('show');
    }

    toastTimer = setTimeout(() => {
      try {
        if (els.toast.matches(':popover-open')) els.toast.hidePopover();
      } catch {
        /* ignore */
      }
      els.toast.classList.remove('show');
      undoSnapshot = null;
    }, undoData ? 4500 : 2000);
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        /* Fallback to execCommand below */
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function wireEvents() {
    const inputEls = [
      els.salaryInput, els.subcuentaInput, els.horizonYears,
      els.propertyPriceInput, els.downPaymentInput, els.existingDebtInput,
      els.termYears, els.bankRateInput, els.apply5PctToggle,
      els.customRateToggle, els.infonavitRateInput, els.subcuentaYieldInput,
      els.bimestresInput
    ];

    for (const el of inputEls) {
      el.addEventListener('input', () => {
        readStateFromInputs();
        persistState();
        render();
      });
      el.addEventListener('change', () => {
        readStateFromInputs();
        persistState();
        render();
      });
    }

    for (const btn of document.querySelectorAll('.preset-btn[data-salary]')) {
      btn.addEventListener('click', () => {
        state.salaryMxn = Number(btn.dataset.salary) || DEFAULT_CONFIG.salaryMxn;
        syncInputsFromState();
        persistState();
        render();
      });
    }

    els.loadSampleBtn.addEventListener('click', () => {
      const prev = { ...state };
      state = { ...DEFAULT_CONFIG };
      syncInputsFromState();
      persistState();
      render();
      showToast(dict().sampleLoaded, prev);
    });

    els.resetBtn.addEventListener('click', () => {
      const prev = { ...state };
      state = {
        ...DEFAULT_CONFIG,
        salaryMxn: 0,
        subcuentaMxn: 0,
        propertyPriceMxn: 0,
        downPaymentMxn: 0,
        existingDebtMxn: 0
      };
      syncInputsFromState();
      persistState();
      render();
      showToast(dict().resetDone, prev);
    });

    els.toastUndo.addEventListener('click', () => {
      if (!undoSnapshot) return;
      state = { ...undoSnapshot };
      undoSnapshot = null;
      syncInputsFromState();
      persistState();
      render();
      try {
        if (els.toast.matches(':popover-open')) els.toast.hidePopover();
      } catch {
        /* ignore */
      }
      els.toast.classList.remove('show');
    });

    els.tabInputs.addEventListener('click', () => {
      mobileTab = 'inputs';
      applyTabLayout();
    });
    els.tabCompare.addEventListener('click', () => {
      mobileTab = 'compare';
      desktopRightTab = 'compare';
      applyTabLayout();
    });
    els.tabSchedule.addEventListener('click', () => {
      mobileTab = 'schedule';
      desktopRightTab = 'schedule';
      applyTabLayout();
    });
    window.addEventListener('resize', applyTabLayout);

    els.copySummaryBtn.addEventListener('click', async () => {
      if (!lastResult) return;
      const summary = fmt('summaryTemplate', {
        salary: formatMxn(lastResult.config.salaryCents),
        uma: lastResult.umaRatio.toFixed(2),
        subcuenta: formatMxn(lastResult.subcuenta.projectedBalanceCents),
        price: formatMxn(lastResult.config.propertyPriceCents),
        down: formatMxn(lastResult.config.downPaymentCents),
        infRate: formatRate(lastResult.infonavit.rateBps),
        infPmt: formatMxn(lastResult.infonavit.scheduledPaymentCents),
        dti: lastResult.infonavitDti.totalDtiPct.toFixed(1),
        bankRate: formatRate(lastResult.bank.rateBps),
        bankPmt: formatMxn(lastResult.bank.scheduledPaymentCents),
        diff: formatMxn(Math.abs(lastResult.monthlyDiffCents))
      });
      const ok = await copyText(summary);
      showToast(ok ? dict().copied : dict().copyFallback);
    });

    els.printBtn.addEventListener('click', () => {
      window.print();
    });

    els.help.addEventListener('click', () => {
      if (!els.dialog.open) els.dialog.showModal();
    });

    els.dialog.addEventListener('click', event => {
      if (event.target === els.dialog) els.dialog.close();
    });

    els.language.addEventListener('change', () => {
      const val = els.language.value;
      if (val === 'auto') removeStorage(LANG_KEY);
      else saveStorage(LANG_KEY, val);
      currentLang = resolveLang();
      applyStaticTranslations();
      render();
    });

    els.share.addEventListener('click', async () => {
      const shareUrl = location.origin === 'null' || location.protocol === 'file:'
        ? 'https://peterkuo.github.io/mx-infonavit-pts/'
        : location.href.split('#')[0];
      if (navigator.share) {
        try {
          await navigator.share({ title: dict().appTitle, url: shareUrl });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const ok = await copyText(shareUrl);
      showToast(ok ? dict().shareCopied : dict().shareFailed);
    });
  }

  function init() {
    if (typeof RELEASE !== 'undefined') {
      if (els.version) els.version.textContent = RELEASE;
      if (els.activeVersion) els.activeVersion.textContent = RELEASE;
    }
    restoreState();
    currentLang = resolveLang();
    initLanguageOptions();
    applyStaticTranslations();
    syncInputsFromState();
    applyTabLayout();
    wireEvents();
    render();
  }

  init();
})();
