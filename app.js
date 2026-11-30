const SUPABASE_URL = "https://grpfihwhngdjbxcmmdid.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CR3n4FO9qbUH9NmUyHMj7Q_hFjqvqiB";
var supabaseClient = null;
var loadPayoutStatsOnOpen = null;
try {
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
} catch (err) {
  supabaseClient = null;
}

// Show one tab panel at a time. Quote is selected in the HTML by default.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function selectTab(nextTab) {
    tabs.forEach(function (tab) {
      var selected = tab === nextTab;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;

      var panel = document.getElementById(tab.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !selected;
      }
    });
    if (nextTab.id === "tab-formula" && typeof renderFormulaCheck === "function") {
      renderFormulaCheck();
    }
    if (nextTab.id === "tab-payout" && typeof loadPayoutStatsOnOpen === "function") {
      loadPayoutStatsOnOpen();
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectTab(tab);
    });

    // Arrow keys, Home, and End move between tabs. Buttons already take Enter and Space.
    tab.addEventListener("keydown", function (event) {
      var nextIndex = null;

      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex === null) {
        return;
      }

      event.preventDefault();
      selectTab(tabs[nextIndex]);
      tabs[nextIndex].focus();
    });
  });
})();

// Shared platform and withdrawal presets, including stable storage keys.
var QUOTE_CONFIG = {
  defaultPlatform: "upwork",
  otherFeesUsd: 0,
  example: {
    platformKey: "fiverr",
    withdrawalMethodKey: "payoneer",
    otherFeesUsd: 0,
    bankRate: 280,
    inputMode: "total",
    pkrWanted: 28000
  },
  platforms: [
    { key: "upwork", label: "Upwork", serviceFeePct: 10, methods: [
      { key: "upwork_local_bank", label: "Direct to local bank ($0.99)", fee: 0.99 },
      { key: "other", label: "Other (type fee)", custom: true }
    ] },
    { key: "fiverr", label: "Fiverr", serviceFeePct: 20, methods: [
      { key: "payoneer", label: "Payoneer to local bank ($3)", fee: 3 },
      { key: "revenue_card_2d", label: "Revenue Card, 2 days ($1)", fee: 1 },
      { key: "revenue_card_2h", label: "Revenue Card, 2 hours ($3)", fee: 3 },
      { key: "paypal", label: "PayPal ($0, may not be available in Pakistan)", fee: 0 },
      { key: "other", label: "Other (type fee)", custom: true }
    ] },
    { key: "direct", label: "Direct", serviceFeePct: 0, methods: [
      { key: "direct_none", label: "No platform fee", fee: 0 },
      { key: "other", label: "Other (type fee)", custom: true }
    ] }
  ]
};

/* ============================================================
   ENGINE
   Pure quote math only. No DOM access in this section.
   USD amounts are calculated in integer cents, then returned
   as dollars rounded to the nearest cent.
   ============================================================ */
var QR = (function () {
  // Dollars to integer cents, rounded to the nearest cent.
  function toCents(usd) {
    return Math.round(Number(usd) * 100);
  }

  function fromCents(cents) {
    return cents / 100;
  }

  // PKR the freelancer wants to keep, divided by the rupee-per-dollar rate.
  function neededUsd(pkrWanted, rate) {
    return fromCents(Math.round((Number(pkrWanted) / Number(rate)) * 100));
  }

  // Client price that still leaves netUsd after the platform cut and the withdrawal fee.
  // quote = (net + withdrawalFee) / (1 - serviceFee%).
  function quoteUsd(netUsd, withdrawalFeeUsd, serviceFeePct) {
    var netCents = toCents(netUsd);
    var feeCents = toCents(withdrawalFeeUsd);
    var keepShare = 1 - Number(serviceFeePct) / 100;
    return fromCents(Math.round((netCents + feeCents) / keepShare));
  }

  function shortcutQuote(netUsd, withdrawalFeeUsd, feePct) {
    return fromCents(Math.round((Number(netUsd) + Number(withdrawalFeeUsd)) * (1 + Number(feePct) / 100) * 100));
  }

  function shortcutShortfall(netUsd, withdrawalFeeUsd, feePct) {
    var shortcut = shortcutQuote(netUsd, withdrawalFeeUsd, feePct);
    var kept = (shortcut * (1 - Number(feePct) / 100)) - Number(withdrawalFeeUsd);
    return fromCents(Math.round((Number(netUsd) - kept) * 100));
  }

  // Split a client quote into platform fee, withdrawal fee, and what you keep.
  function breakdown(quoteUsdAmount, withdrawalFeeUsd, serviceFeePct, rate) {
    var quoteCents = toCents(quoteUsdAmount);
    var platformFeeCents = Math.round((quoteCents * Number(serviceFeePct)) / 100);
    var afterPlatformCents = quoteCents - platformFeeCents;
    var withdrawalCents = toCents(withdrawalFeeUsd);
    var youReceiveCents = afterPlatformCents - withdrawalCents;

    return {
      clientPays: fromCents(quoteCents),
      platformFee: fromCents(platformFeeCents),
      afterPlatform: fromCents(afterPlatformCents),
      withdrawalFee: fromCents(withdrawalCents),
      youReceiveUsd: fromCents(youReceiveCents),
      youReceivePkr: Math.round((youReceiveCents * Number(rate)) / 100)
    };
  }

  // How much of a payout the flat withdrawal fee eats, as a percent.
  function flatFeePercentOfPayout(payoutUsd, withdrawalFeeUsd) {
    var payoutCents = toCents(payoutUsd);
    var feeCents = toCents(withdrawalFeeUsd);
    return (feeCents / payoutCents) * 100;
  }

  // Smallest payout where the withdrawal fee is still at most maxPct (default 5%).
  function breakEvenPayout(withdrawalFeeUsd, maxPct) {
    if (maxPct === undefined) {
      maxPct = 5;
    }
    var feeCents = toCents(withdrawalFeeUsd);
    var payoutCents = Math.round((feeCents * 100) / Number(maxPct));
    return fromCents(payoutCents);
  }

  function impliedRate(pkrReceived, usdWithdrawn) {
    return Number(pkrReceived) / Number(usdWithdrawn);
  }

  function gapPkr(expectedRate, usdWithdrawn, pkrReceived) {
    return Number(expectedRate) * Number(usdWithdrawn) - Number(pkrReceived);
  }

  function gapPct(expectedRate, usdWithdrawn, pkrReceived) {
    var expectedPkr = Number(expectedRate) * Number(usdWithdrawn);
    return Math.round((gapPkr(expectedRate, usdWithdrawn, pkrReceived) / expectedPkr) * 10000) / 100;
  }

  // Known fields. Anything else is still checked for empty / non-numeric values.
  var FIELD_LABELS = {
    pkrWanted: "Rupees you want",
    netUsd: "Net USD",
    payoutUsd: "Payout",
    quoteUsd: "Quote",
    amount: "Amount",
    rate: "Exchange rate",
    serviceFeePct: "Service fee",
    serviceFee: "Service fee",
    withdrawalFeeUsd: "Withdrawal fee",
    withdrawalFee: "Withdrawal fee"
  };

  var FIELD_KINDS = {
    pkrWanted: "amount",
    netUsd: "amount",
    payoutUsd: "amount",
    quoteUsd: "amount",
    amount: "amount",
    rate: "rate",
    serviceFeePct: "serviceFee",
    serviceFee: "serviceFee",
    withdrawalFeeUsd: "withdrawal",
    withdrawalFee: "withdrawal"
  };

  function parseNumber(value) {
    if (value === null || value === undefined) {
      return { ok: false, empty: true };
    }
    if (typeof value === "string") {
      if (value.trim() === "") {
        return { ok: false, empty: true };
      }
      value = Number(value.trim());
    } else if (typeof value !== "number") {
      return { ok: false, empty: false };
    }
    if (!isFinite(value)) {
      return { ok: false, empty: false };
    }
    return { ok: true, n: value };
  }

  // Returns error strings. Never throws. Checks only the keys that were sent.
  function validate(inputs) {
    try {
      if (inputs === null || typeof inputs !== "object" || Object.prototype.toString.call(inputs) !== "[object Object]") {
        return ["Enter numbers in every field."];
      }

      var errors = [];
      var keys = Object.keys(inputs);

      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var label = FIELD_LABELS[key] || key;
        var parsed = parseNumber(inputs[key]);

        if (!parsed.ok) {
          errors.push(parsed.empty ? label + " is empty." : label + " must be a number.");
          continue;
        }

        var kind = FIELD_KINDS[key];
        if (kind === "amount" && parsed.n <= 0) {
          errors.push(label + " must be greater than zero.");
        } else if (kind === "rate" && parsed.n <= 0) {
          errors.push(label + " must be greater than zero.");
        } else if (kind === "serviceFee" && (parsed.n < 0 || parsed.n >= 100)) {
          errors.push(label + " must be at least 0 and below 100.");
        } else if (kind === "withdrawal" && parsed.n < 0) {
          errors.push(label + " cannot be negative.");
        }
      }

      return errors;
    } catch (err) {
      return ["Check the numbers and try again."];
    }
  }

  return {
    neededUsd: neededUsd,
    quoteUsd: quoteUsd,
    shortcutQuote: shortcutQuote,
    shortcutShortfall: shortcutShortfall,
    breakdown: breakdown,
    flatFeePercentOfPayout: flatFeePercentOfPayout,
    breakEvenPayout: breakEvenPayout,
    impliedRate: impliedRate,
    gapPkr: gapPkr,
    gapPct: gapPct,
    validate: validate
  };
})();

// One source of truth for both the console checks and Formula Check tab.
var QR_TEST_CASES = [
  { name: "quoteUsd(20, 0, 10)", expected: 22.22, actual: function () { return QR.quoteUsd(20, 0, 10); } },
  { name: "quoteUsd(20, 0.99, 10)", expected: 23.32, actual: function () { return QR.quoteUsd(20, 0.99, 10); } },
  { name: "quoteUsd(100, 3, 20)", expected: 128.75, actual: function () { return QR.quoteUsd(100, 3, 20); } },
  { name: "breakEvenPayout(3)", expected: 60, actual: function () { return QR.breakEvenPayout(3); } },
  { name: "breakEvenPayout(0.99)", expected: 19.8, actual: function () { return QR.breakEvenPayout(0.99); } },
  {
    name: "Payout: impliedRate, gapPkr, gapPct for $100 and Rs 27,000",
    expected: { rate: 270, gapPkr: 1000, gapPct: 3.57 },
    actual: function () {
      return {
        rate: QR.impliedRate(27000, 100),
        gapPkr: QR.gapPkr(280, 100, 27000),
        gapPct: QR.gapPct(280, 100, 27000)
      };
    }
  },
  {
    name: "breakdown(128.75, 3, 20, 280): you receive",
    expected: { usd: 100, pkr: 28000 },
    actual: function () {
      var parts = QR.breakdown(128.75, 3, 20, 280);
      return { usd: parts.youReceiveUsd, pkr: parts.youReceivePkr };
    }
  },
  { name: "validate: service fee 100", expected: "error found", actual: function () { return QR.validate({ pkrWanted: 28000, rate: 280, withdrawalFeeUsd: 3, serviceFeePct: 100 }).length ? "error found" : "no error"; } },
  { name: "validate: zero amount", expected: "error found", actual: function () { return QR.validate({ pkrWanted: 0, rate: 280, withdrawalFeeUsd: 3, serviceFeePct: 20 }).length ? "error found" : "no error"; } },
  { name: "validate: empty value", expected: "error found", actual: function () { return QR.validate({ pkrWanted: "", rate: 280, withdrawalFeeUsd: 3, serviceFeePct: 20 }).length ? "error found" : "no error"; } },
  { name: "shortcutQuote(100, 3, 20)", expected: 123.6, actual: function () { return QR.shortcutQuote(100, 3, 20); } },
  { name: "shortcutShortfall(100, 3, 20)", expected: 4.12, actual: function () { return QR.shortcutShortfall(100, 3, 20); } }
];

function qrTestValuesEqual(actual, expected) {
  if (typeof actual === "number" && typeof expected === "number") {
    return Math.round(actual * 100) === Math.round(expected * 100);
  }
  if (actual && expected && typeof actual === "object" && typeof expected === "object") {
    var actualKeys = Object.keys(actual).sort();
    var expectedKeys = Object.keys(expected).sort();
    if (actualKeys.join(",") !== expectedKeys.join(",")) return false;
    for (var i = 0; i < actualKeys.length; i++) {
      if (!qrTestValuesEqual(actual[actualKeys[i]], expected[expectedKeys[i]])) return false;
    }
    return true;
  }
  return actual === expected;
}

function formatQrTestValue(value) {
  if (typeof value === "number") return String(Number(value.toFixed(2)));
  if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "usd")) {
    return "$" + value.usd.toFixed(2) + " and Rs " + value.pkr.toLocaleString();
  }
  if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "rate")) {
    return value.rate.toFixed(2) + "; Rs " + value.gapPkr.toLocaleString() + "; " + value.gapPct.toFixed(2) + "%";
  }
  return String(value);
}

// Console checks. They run only when the page URL contains ?test=1.
(function () {
  if (typeof window === "undefined" || window.location.search.indexOf("test=1") === -1) return;
  QR_TEST_CASES.forEach(function (test) {
    var passed = false;
    try { passed = qrTestValuesEqual(test.actual(), test.expected); } catch (err) { passed = false; }
    console.log((passed ? "PASS " : "FAIL ") + test.name);
  });
})();

function renderFormulaCheck() {
  var resultsBody = document.getElementById("formula-results");
  var summary = document.getElementById("formula-summary");
  if (!resultsBody || !summary) return;
  resultsBody.innerHTML = "";
  var passedCount = 0;

  QR_TEST_CASES.forEach(function (test) {
    var actual;
    var passed = false;
    try {
      actual = test.actual();
      passed = qrTestValuesEqual(actual, test.expected);
    } catch (err) {
      actual = "error";
    }
    if (passed) passedCount++;

    var row = document.createElement("tr");
    [test.name, formatQrTestValue(test.expected), formatQrTestValue(actual), passed ? "PASS" : "FAIL"].forEach(function (value, index) {
      var cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) cell.setAttribute("scope", "row");
      cell.textContent = value;
      if (index === 3) cell.className = passed ? "formula-pass" : "formula-fail";
      row.appendChild(cell);
    });
    resultsBody.appendChild(row);
  });

  var allPassed = passedCount === QR_TEST_CASES.length;
  summary.textContent = allPassed
    ? "All " + QR_TEST_CASES.length + " tests passed"
    : (QR_TEST_CASES.length - passedCount) + " of " + QR_TEST_CASES.length + " tests failed";
  summary.className = "formula-summary " + (allPassed ? "formula-pass" : "formula-fail");
}

/* ============================================================
   QUOTE
   Quote tab. Preset fees live only in QUOTE_CONFIG.
   The form calls QR.neededUsd, QR.quoteUsd, and QR.validate.
   ============================================================ */
(function () {
  var form = document.getElementById("quote-form");
  var platformGroup = document.getElementById("platform-group");
  var methodSelect = document.getElementById("withdrawal-method");
  var pkrInput = document.getElementById("pkr-wanted");
  var hoursInput = document.getElementById("hours-worked");
  var hourlyRateInput = document.getElementById("target-hourly-rate");
  var hourlyFields = document.getElementById("hourly-target-fields");
  var targetTotal = document.getElementById("target-total");
  var priceModeButtons = document.querySelectorAll(".price-mode-option");
  var rateInput = document.getElementById("usd-rate");
  var serviceInput = document.getElementById("service-fee");
  var withdrawalInput = document.getElementById("withdrawal-fee");
  var otherInput = document.getElementById("other-fees");
  var errorList = document.getElementById("quote-errors");
  var resultCard = document.getElementById("quote-result");
  var resultLine = document.getElementById("quote-line");
  var displayedQuote = 0;
  var quoteAnimationFrame = null;
  var copyButton = document.getElementById("copy-quote");
  var whatsappButton = document.getElementById("share-whatsapp");
  var copyStatus = document.getElementById("copy-status");
  var tryExampleButton = document.getElementById("try-example");
  var recentList = document.getElementById("recent-list");
  var recentEmpty = document.getElementById("recent-empty");
  var clearHistoryButton = document.getElementById("clear-history");
  var breakdownCard = document.getElementById("breakdown-card");
  var mistakeCard = document.getElementById("mistake-card");
  var mistakeText = document.getElementById("mistake-text");
  var warning = document.getElementById("payout-warning");
  var batchSavingsCard = document.getElementById("batch-savings-card");
  var batchInput = document.getElementById("jobs-to-batch");
  var batchCountError = document.getElementById("batch-count-error");
  var batchSavingsLine = document.getElementById("batch-savings-line");
  var currentQuote = null;
  var copyTimer = null;
  var saveTimer = null;
  var recentQuotes = [];
  var STORAGE_KEYS = { lastInputs: "fq_last_inputs", history: "fq_history" };

  if (!form || !platformGroup || !methodSelect) {
    return;
  }

  var selectedPlatformId = QUOTE_CONFIG.defaultPlatform;
  // Errors stay hidden until the user types in a number field.
  var formTouched = false;
  var priceMode = "total";

  function safeRead(key) {
    try { return window.localStorage.getItem(key); } catch (err) { return null; }
  }

  function safeWrite(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* Storage is optional. */ }
  }

  function safeRemove(key) {
    try { window.localStorage.removeItem(key); } catch (err) { /* Storage is optional. */ }
  }

  function findPlatform(id) {
    var i;
    for (i = 0; i < QUOTE_CONFIG.platforms.length; i++) {
      if (QUOTE_CONFIG.platforms[i].key === id) {
        return QUOTE_CONFIG.platforms[i];
      }
    }
    return QUOTE_CONFIG.platforms[0];
  }

  function selectedMethod() {
    var platform = findPlatform(selectedPlatformId);
    var index = Number(methodSelect.value);
    if (!platform.methods[index]) {
      return platform.methods[0];
    }
    return platform.methods[index];
  }

  function setPriceMode(mode) {
    priceMode = mode;
    Array.prototype.forEach.call(priceModeButtons, function (button) {
      var selected = button.getAttribute("data-price-mode") === mode;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    var hourly = mode === "hourly";
    pkrInput.parentElement.hidden = hourly;
    hourlyFields.hidden = !hourly;
  }

  function inputNumberOrNull(input) {
    var value = input.value.trim();
    if (value === "") return null;
    var number = Number(value);
    return isFinite(number) ? number : null;
  }

  function storeLastInputs() {
    var method = selectedMethod();
    safeWrite(STORAGE_KEYS.lastInputs, {
      platform: selectedPlatformId,
      withdrawalMethodKey: method.key,
      serviceFeePct: inputNumberOrNull(serviceInput),
      withdrawalFeeUsd: inputNumberOrNull(withdrawalInput),
      otherFeesUsd: inputNumberOrNull(otherInput),
      bankRate: inputNumberOrNull(rateInput),
      inputMode: priceMode,
      pkrWanted: inputNumberOrNull(pkrInput),
      hours: inputNumberOrNull(hoursInput),
      hourlyRate: inputNumberOrNull(hourlyRateInput)
    });
  }

  function scheduleLastInputSave() {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(function () {
      saveTimer = null;
      storeLastInputs();
    }, 400);
  }

  function storedNumber(value) {
    return value === null || (typeof value === "number" && isFinite(value));
  }

  function restoreLastInputs() {
    var raw = safeRead(STORAGE_KEYS.lastInputs);
    if (!raw) return;
    try {
      var saved = JSON.parse(raw);
      var expectedKeys = ["platform", "withdrawalMethodKey", "serviceFeePct", "withdrawalFeeUsd", "otherFeesUsd", "bankRate", "inputMode", "pkrWanted", "hours", "hourlyRate"];
      if (!saved || Object.prototype.toString.call(saved) !== "[object Object]" || Object.keys(saved).length !== expectedKeys.length) return;
      for (var i = 0; i < expectedKeys.length; i++) if (!Object.prototype.hasOwnProperty.call(saved, expectedKeys[i])) return;
      if (saved.inputMode !== "total" && saved.inputMode !== "hourly") return;
      if (![saved.serviceFeePct, saved.withdrawalFeeUsd, saved.otherFeesUsd, saved.bankRate, saved.pkrWanted, saved.hours, saved.hourlyRate].every(storedNumber)) return;
      if (saved.serviceFeePct !== null && (saved.serviceFeePct < 0 || saved.serviceFeePct >= 100)) return;
      if (saved.withdrawalFeeUsd !== null && saved.withdrawalFeeUsd < 0) return;
      if (saved.otherFeesUsd !== null && saved.otherFeesUsd < 0) return;
      if (saved.bankRate !== null && saved.bankRate <= 0) return;
      if (saved.pkrWanted !== null && saved.pkrWanted <= 0) return;
      if (saved.hours !== null && saved.hours <= 0) return;
      if (saved.hourlyRate !== null && saved.hourlyRate <= 0) return;

      var platform = null;
      for (var p = 0; p < QUOTE_CONFIG.platforms.length; p++) {
        if (QUOTE_CONFIG.platforms[p].key === saved.platform) platform = QUOTE_CONFIG.platforms[p];
      }
      if (!platform || typeof saved.withdrawalMethodKey !== "string") return;
      var methodIndex = -1;
      for (var m = 0; m < platform.methods.length; m++) {
        if (platform.methods[m].key === saved.withdrawalMethodKey) methodIndex = m;
      }
      if (methodIndex < 0) return;

      applyPlatform(platform);
      methodSelect.selectedIndex = methodIndex;
      serviceInput.value = saved.serviceFeePct === null ? "" : String(saved.serviceFeePct);
      withdrawalInput.value = saved.withdrawalFeeUsd === null ? "" : String(saved.withdrawalFeeUsd);
      otherInput.value = saved.otherFeesUsd === null ? "" : String(saved.otherFeesUsd);
      rateInput.value = saved.bankRate === null ? "" : String(saved.bankRate);
      pkrInput.value = saved.pkrWanted === null ? "" : String(saved.pkrWanted);
      hoursInput.value = saved.hours === null ? "" : String(saved.hours);
      hourlyRateInput.value = saved.hourlyRate === null ? "" : String(saved.hourlyRate);
      setPriceMode(saved.inputMode);
    } catch (err) {
      // Ignore malformed saved inputs and keep the normal defaults.
    }
  }

  // Fill the withdrawal box from the method. "Other" leaves it blank.
  function applyWithdrawalFee(method) {
    if (method.custom) {
      withdrawalInput.value = "";
    } else {
      withdrawalInput.value = String(method.fee);
    }
  }

  function fillMethods(platform) {
    methodSelect.innerHTML = "";
    platform.methods.forEach(function (method, index) {
      var option = document.createElement("option");
      option.value = String(index);
      option.textContent = method.label;
      methodSelect.appendChild(option);
    });
    methodSelect.selectedIndex = 0;
    applyWithdrawalFee(platform.methods[0]);
  }

  // Switching platform restores that platform's service fee and first method.
  function applyPlatform(platform) {
    selectedPlatformId = platform.key;
    serviceInput.value = String(platform.serviceFeePct);
    fillMethods(platform);

    var buttons = platformGroup.querySelectorAll("button");
    Array.prototype.forEach.call(buttons, function (button) {
      var pressed = button.getAttribute("data-platform") === platform.key;
      button.setAttribute("aria-pressed", pressed ? "true" : "false");
    });
  }

  function buildPlatformButtons() {
    QUOTE_CONFIG.platforms.forEach(function (platform) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "segment";
      button.setAttribute("data-platform", platform.key);
      button.textContent = platform.label;
      platformGroup.appendChild(button);
    });
  }

  // Add two dollar amounts in integer cents, then return dollars.
  function addUsd(a, b) {
    var cents = Math.round(Number(a) * 100) + Math.round(Number(b) * 100);
    return cents / 100;
  }

  // Other fees uses the engine's withdrawal rules, with its own label.
  function otherFeeErrors(value) {
    return QR.validate({ withdrawalFee: value }).map(function (message) {
      return message.replace("Withdrawal fee", "Other fees");
    });
  }

  function wantedAmount() {
    if (priceMode === "total") return pkrInput.value;
    return Number(hoursInput.value) * Number(hourlyRateInput.value);
  }

  function setBreakdown(id, text) {
    document.getElementById(id).textContent = text;
  }

  function showAnimatedQuote(quote) {
    if (quoteAnimationFrame !== null) {
      window.cancelAnimationFrame(quoteAnimationFrame);
      quoteAnimationFrame = null;
    }
    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof window.requestAnimationFrame !== "function") {
      displayedQuote = quote;
      resultLine.textContent = "Quote this: $" + quote.toFixed(2);
      return;
    }

    var startValue = displayedQuote;
    var startTime = null;
    function animate(timestamp) {
      if (startTime === null) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / 400, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      displayedQuote = Math.round((startValue + (quote - startValue) * eased) * 100) / 100;
      resultLine.textContent = "Quote this: $" + displayedQuote.toFixed(2);
      if (progress < 1) {
        quoteAnimationFrame = window.requestAnimationFrame(animate);
      } else {
        displayedQuote = quote;
        quoteAnimationFrame = null;
      }
    }
    quoteAnimationFrame = window.requestAnimationFrame(animate);
  }

  function copyWithTextarea(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (err) { copied = false; }
    document.body.removeChild(textarea);
    return copied;
  }

  function showCopied() {
    copyStatus.textContent = "Copied";
    copyStatus.classList.add("copied");
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      copyStatus.textContent = "";
      copyStatus.classList.remove("copied");
      copyTimer = null;
    }, 2000);
  }

  copyButton.addEventListener("click", function () {
    if (currentQuote === null) return;
    var text = "Hi, my price for this project is $" + currentQuote.toFixed(2) + ".";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        navigator.clipboard.writeText(text).then(showCopied, function () {
          if (copyWithTextarea(text)) showCopied();
        });
      } catch (err) {
        if (copyWithTextarea(text)) showCopied();
      }
    } else if (copyWithTextarea(text)) {
      showCopied();
    }
  });

  whatsappButton.addEventListener("click", function () {
    if (currentQuote === null) return;
    var text = "Hi, my price for this project is $" + currentQuote.toFixed(2) + ".";
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
  });

  function collectErrors() {
    var errors = [];
    if (priceMode === "total") {
      errors = errors.concat(QR.validate({ pkrWanted: pkrInput.value }));
    } else {
      errors = errors.concat(QR.validate({ amount: hoursInput.value }).map(function (message) {
        return message.replace("Amount", "Hours I will work");
      }));
      errors = errors.concat(QR.validate({ amount: hourlyRateInput.value }).map(function (message) {
        return message.replace("Amount", "My target Rs per hour");
      }));
    }
    return errors.concat(QR.validate({
      rate: rateInput.value,
      serviceFeePct: serviceInput.value,
      withdrawalFeeUsd: withdrawalInput.value
    })).concat(otherFeeErrors(otherInput.value));
  }

  function renderQuote() {
    var errors = collectErrors();
    var showErrors = formTouched && errors.length > 0;

    errorList.innerHTML = "";
    if (showErrors) {
      errors.forEach(function (message) {
        var item = document.createElement("li");
        item.textContent = message;
        errorList.appendChild(item);
      });
      errorList.hidden = false;
    } else {
      errorList.hidden = true;
    }

    // Invalid numbers hide the quote so we never show a broken price.
    if (errors.length > 0) {
      if (quoteAnimationFrame !== null) {
        window.cancelAnimationFrame(quoteAnimationFrame);
        quoteAnimationFrame = null;
      }
      resultCard.hidden = true;
      resultLine.textContent = "";
      currentQuote = null;
      copyButton.disabled = true;
      whatsappButton.hidden = true;
      breakdownCard.hidden = true;
      mistakeCard.hidden = true;
      mistakeText.textContent = "";
      warning.hidden = true;
      warning.textContent = "";
      batchSavingsCard.hidden = true;
      batchCountError.hidden = true;
      batchSavingsLine.hidden = true;
      batchSavingsLine.textContent = "";
      targetTotal.hidden = true;
      targetTotal.textContent = "";
      return;
    }

    var pkrWanted = Number(wantedAmount());
    if (priceMode === "hourly") {
      targetTotal.textContent = "You want to keep Rs " + pkrWanted.toLocaleString(undefined, { maximumFractionDigits: 2 }) + " in total.";
      targetTotal.hidden = false;
    } else {
      targetTotal.hidden = true;
      targetTotal.textContent = "";
    }

    var netUsd = QR.neededUsd(pkrWanted, rateInput.value);
    var withdrawalTotal = addUsd(withdrawalInput.value, otherInput.value);
    var quote = QR.quoteUsd(netUsd, withdrawalTotal, serviceInput.value);
    var parts = QR.breakdown(quote, withdrawalTotal, serviceInput.value, rateInput.value);

    showAnimatedQuote(quote);
    resultCard.hidden = false;
    currentQuote = quote;
    copyButton.disabled = false;
    whatsappButton.hidden = false;

    setBreakdown("breakdown-client", "$" + parts.clientPays.toFixed(2));
    setBreakdown("breakdown-platform-usd", "$" + parts.platformFee.toFixed(2));
    setBreakdown("breakdown-platform-pkr", "Rs " + Math.round(parts.platformFee * Number(rateInput.value)).toLocaleString());
    setBreakdown("breakdown-withdrawal-usd", "$" + parts.withdrawalFee.toFixed(2));
    setBreakdown("breakdown-withdrawal-pkr", "Rs " + Math.round(parts.withdrawalFee * Number(rateInput.value)).toLocaleString());
    setBreakdown("breakdown-receive-usd", "$" + parts.youReceiveUsd.toFixed(2));
    setBreakdown("breakdown-receive-pkr", "Rs " + parts.youReceivePkr.toLocaleString());
    breakdownCard.hidden = false;

    var feePct = Number(serviceInput.value);
    if (feePct > 0) {
      var shortcut = QR.shortcutQuote(netUsd, withdrawalTotal, feePct);
      var shortcutKeep = Math.round((shortcut * (1 - feePct / 100) - withdrawalTotal) * 100) / 100;
      var shortfall = QR.shortcutShortfall(netUsd, withdrawalTotal, feePct);
      var rupeeLoss = Math.round(shortfall * Number(rateInput.value));
      mistakeText.textContent = "If you just add the fee " + feePct + "% on top, you would quote $" + shortcut.toFixed(2) + " and keep only $" + shortcutKeep.toFixed(2) + ". You lose $" + shortfall.toFixed(2) + " (Rs " + rupeeLoss.toLocaleString() + ") on this job.";
      mistakeCard.hidden = false;
    } else {
      mistakeText.textContent = "";
      mistakeCard.hidden = true;
    }

    var pct = QR.flatFeePercentOfPayout(parts.afterPlatform, withdrawalTotal);
    if (withdrawalTotal > 0 && pct > 5) {
      warning.textContent = "This flat fee takes " + pct.toFixed(2) + "% of this payout. Withdraw $" + QR.breakEvenPayout(withdrawalTotal).toFixed(2) + " or more to keep it under 5%.";
      warning.hidden = false;
    } else {
      warning.textContent = "";
      warning.hidden = true;
    }

    if (withdrawalTotal > 0) {
      batchSavingsCard.hidden = false;
      var batchText = batchInput.value.trim();
      var batchCount = batchText === "" ? NaN : Number(batchText);
      if (isFinite(batchCount) && Math.floor(batchCount) === batchCount && batchCount >= 2 && batchCount <= 20) {
        batchCountError.hidden = true;
        var feeSaving = Math.round((batchCount - 1) * Math.round(withdrawalTotal * 100)) / 100;
        var pkrSaving = Math.round(feeSaving * Number(rateInput.value));
        batchSavingsLine.textContent = "Withdrawing once instead of " + batchCount + " separate times saves " + (batchCount - 1) + " x $" + withdrawalTotal.toFixed(2) + " = $" + feeSaving.toFixed(2) + " (Rs " + pkrSaving.toLocaleString() + ").";
        batchSavingsLine.hidden = false;
      } else {
        batchCountError.hidden = false;
        batchSavingsLine.hidden = true;
        batchSavingsLine.textContent = "";
      }
    } else {
      batchSavingsCard.hidden = true;
      batchCountError.hidden = true;
      batchSavingsLine.hidden = true;
      batchSavingsLine.textContent = "";
    }
  }

  function formatRecentDate(timestamp) {
    var date = new Date(timestamp);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var hour = date.getHours();
    var suffix = hour >= 12 ? "pm" : "am";
    hour = hour % 12 || 12;
    var minute = String(date.getMinutes()).padStart(2, "0");
    return date.getDate() + " " + months[date.getMonth()] + ", " + hour + ":" + minute + " " + suffix;
  }

  function renderRecentQuotes() {
    recentList.innerHTML = "";
    if (recentQuotes.length === 0) {
      recentEmpty.hidden = false;
      recentList.hidden = true;
      clearHistoryButton.hidden = true;
      return;
    }
    recentEmpty.hidden = true;
    recentList.hidden = false;
    clearHistoryButton.hidden = false;
    recentQuotes.forEach(function (entry) {
      var item = document.createElement("li");
      var platform = findPlatform(entry.platform);
      item.textContent = formatRecentDate(entry.timestamp) + ": " + platform.label + ", Rs " + entry.pkrWanted.toLocaleString() + ", $" + entry.quoteUsd.toFixed(2);
      recentList.appendChild(item);
    });
  }

  function loadRecentQuotes() {
    var raw = safeRead(STORAGE_KEYS.history);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          recentQuotes = parsed.filter(function (entry) {
            if (!entry || Object.prototype.toString.call(entry) !== "[object Object]") return false;
            var keys = Object.keys(entry).sort().join(",");
            if (keys !== "platform,pkrWanted,quoteUsd,timestamp") return false;
            return typeof entry.timestamp === "number" && isFinite(entry.timestamp) && typeof entry.platform === "string" && QUOTE_CONFIG.platforms.some(function (platform) { return platform.key === entry.platform; }) && typeof entry.pkrWanted === "number" && isFinite(entry.pkrWanted) && entry.pkrWanted > 0 && typeof entry.quoteUsd === "number" && isFinite(entry.quoteUsd) && entry.quoteUsd > 0;
          }).sort(function (a, b) { return b.timestamp - a.timestamp; }).slice(0, 5);
        }
      } catch (err) {
        recentQuotes = [];
      }
    }
    renderRecentQuotes();
  }

  function recordRecentQuote() {
    var entry = {
      timestamp: Date.now(),
      platform: selectedPlatformId,
      pkrWanted: Number(wantedAmount()),
      quoteUsd: currentQuote
    };
    var newest = recentQuotes[0];
    if (newest && newest.platform === entry.platform && newest.pkrWanted === entry.pkrWanted && newest.quoteUsd === entry.quoteUsd) return;
    recentQuotes.unshift(entry);
    recentQuotes = recentQuotes.slice(0, 5);
    safeWrite(STORAGE_KEYS.history, recentQuotes);
    renderRecentQuotes();
  }

  function applyExample() {
    var example = QUOTE_CONFIG.example;
    var platform = findPlatform(example.platformKey);
    var methodIndex = -1;
    for (var i = 0; i < platform.methods.length; i++) {
      if (platform.methods[i].key === example.withdrawalMethodKey) methodIndex = i;
    }
    if (methodIndex < 0) return;
    applyPlatform(platform);
    methodSelect.selectedIndex = methodIndex;
    applyWithdrawalFee(platform.methods[methodIndex]);
    serviceInput.value = String(platform.serviceFeePct);
    otherInput.value = String(example.otherFeesUsd);
    rateInput.value = String(example.bankRate);
    pkrInput.value = String(example.pkrWanted);
    hoursInput.value = "";
    hourlyRateInput.value = "";
    setPriceMode(example.inputMode);
    renderQuote();
    scheduleLastInputSave();
  }

  buildPlatformButtons();
  otherInput.value = String(QUOTE_CONFIG.otherFeesUsd);
  applyPlatform(findPlatform(QUOTE_CONFIG.defaultPlatform));
  restoreLastInputs();
  loadRecentQuotes();

  Array.prototype.forEach.call(priceModeButtons, function (button) {
    button.addEventListener("click", function () {
      setPriceMode(button.getAttribute("data-price-mode"));
      renderQuote();
      scheduleLastInputSave();
    });
  });

  platformGroup.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button || !platformGroup.contains(button)) {
      return;
    }
    var nextId = button.getAttribute("data-platform");
    if (nextId === selectedPlatformId) {
      return;
    }
    applyPlatform(findPlatform(nextId));
    renderQuote();
    scheduleLastInputSave();
  });

  methodSelect.addEventListener("change", function () {
    applyWithdrawalFee(selectedMethod());
    renderQuote();
    scheduleLastInputSave();
  });

  form.addEventListener("input", function (event) {
    if (event.target && event.target.tagName === "INPUT") {
      formTouched = true;
    }
    renderQuote();
    scheduleLastInputSave();
  });

  form.addEventListener("change", scheduleLastInputSave);

  batchInput.addEventListener("input", renderQuote);

  tryExampleButton.addEventListener("click", applyExample);

  clearHistoryButton.addEventListener("click", function () {
    recentQuotes = [];
    safeRemove(STORAGE_KEYS.history);
    renderRecentQuotes();
  });

  copyButton.addEventListener("click", function () {
    if (currentQuote !== null) recordRecentQuote();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
  });

  renderQuote();
})();

/* ============================================================
   PAYOUT CHECK
   Uses the shared QUOTE_CONFIG presets and pure QR calculations.
   ============================================================ */
(function () {
  var form = document.getElementById("payout-form");
  var platformGroup = document.getElementById("payout-platform-group");
  var methodSelect = document.getElementById("payout-method");
  var usdInput = document.getElementById("usd-withdrew");
  var pkrInput = document.getElementById("pkr-received");
  var expectedInput = document.getElementById("expected-rate");
  var errorList = document.getElementById("payout-errors");
  var resultCard = document.getElementById("payout-result");
  var rateLine = document.getElementById("payout-rate");
  var gapLine = document.getElementById("payout-gap");
  var gapNote = document.getElementById("payout-gap-note");
  var saveButton = document.getElementById("save-payout-check");
  var shareCheckbox = document.getElementById("share-payout-check");
  var saveMessage = document.getElementById("payout-save-message");
  var statsCard = document.getElementById("payout-stats");
  var statsText = document.getElementById("payout-stats-text");
  var smallSample = document.getElementById("payout-small-sample");
  if (!form || !platformGroup || !methodSelect) return;

  var selectedPlatformKey = QUOTE_CONFIG.defaultPlatform;
  var touched = false;
  var validPayout = null;

  function findPlatform(key) {
    for (var i = 0; i < QUOTE_CONFIG.platforms.length; i++) {
      if (QUOTE_CONFIG.platforms[i].key === key) return QUOTE_CONFIG.platforms[i];
    }
    return QUOTE_CONFIG.platforms[0];
  }

  function populateMethods(platform) {
    methodSelect.innerHTML = "";
    platform.methods.forEach(function (method) {
      var option = document.createElement("option");
      option.value = method.key;
      option.textContent = method.label;
      methodSelect.appendChild(option);
    });
  }

  function hideStats() {
    statsCard.hidden = true;
    statsText.textContent = "";
    smallSample.hidden = true;
  }

  function numericStat(value) {
    if (typeof value === "number" && isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "" && isFinite(Number(value))) return Number(value);
    return null;
  }

  function renderStats(data) {
    var stats = Array.isArray(data) ? data[0] : data;
    if (!stats || typeof stats !== "object") {
      hideStats();
      return;
    }
    var checks = numericStat(stats.checks);
    var averageRate = numericStat(stats.avg_rate);
    if (averageRate === null) averageRate = numericStat(stats.average_rate);
    if (checks === null || checks < 1 || averageRate === null || averageRate <= 0) {
      hideStats();
      return;
    }
    var message = "From " + checks.toLocaleString() + " checks by users of this app: average rate Rs " + averageRate.toFixed(2);
    var gapValue = stats.avg_gap_pct;
    if (gapValue !== null && gapValue !== undefined) {
      var averageGap = numericStat(gapValue);
      if (averageGap === null) {
        hideStats();
        return;
      }
      message += ", average gap " + averageGap.toFixed(2) + "%";
    }
    message += ".";
    statsText.textContent = message;
    smallSample.hidden = checks >= 30;
    statsCard.hidden = false;
  }

  async function requestPayoutStats() {
    if (!supabaseClient) throw new Error("Supabase unavailable");
    try {
      var response = await supabaseClient.rpc("get_payout_stats");
      if (response.error) throw response.error;
      renderStats(response.data);
    } catch (err) {
      throw err;
    }
  }

  async function loadPayoutStats() {
    hideStats();
    try {
      await requestPayoutStats();
    } catch (err) {
      hideStats();
    }
  }

  function savePendingCheck(row) {
    try {
      var key = "fq_pending_checks";
      var pending = [];
      var raw = window.localStorage.getItem(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) pending = parsed;
      }
      pending.push(row);
      window.localStorage.setItem(key, JSON.stringify(pending));
      return true;
    } catch (err) {
      // Keep the calculator usable when local storage is unavailable too.
      return false;
    }
  }

  async function submitPayoutCheck(row) {
    saveMessage.hidden = true;
    saveMessage.textContent = "";
    hideStats();
    try {
      if (!supabaseClient) throw new Error("Supabase unavailable");
      var insertResponse = await supabaseClient.from("payout_checks").insert(row);
      if (insertResponse.error) throw insertResponse.error;
      await requestPayoutStats();
    } catch (err) {
      var savedLocally = savePendingCheck(row);
      hideStats();
      saveMessage.textContent = savedLocally ? "Saved on this device only." : "Couldn't reach the server. Try again when you're online.";
      saveMessage.hidden = false;
    }
  }

  loadPayoutStatsOnOpen = loadPayoutStats;

  QUOTE_CONFIG.platforms.forEach(function (platform) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "segment";
    button.setAttribute("data-platform", platform.key);
    button.setAttribute("aria-pressed", platform.key === selectedPlatformKey ? "true" : "false");
    button.textContent = platform.label;
    platformGroup.appendChild(button);
  });
  populateMethods(findPlatform(selectedPlatformKey));

  function render() {
    validPayout = null;
    var usd = Number(usdInput.value);
    var pkr = Number(pkrInput.value);
    var expectedText = expectedInput.value.trim();
    var expected = expectedText === "" ? null : Number(expectedText);
    var errors = [];

    if (usdInput.value.trim() === "" || !isFinite(usd) || usd <= 0) errors.push("Enter a USD amount greater than zero.");
    else if (usd > 100000) errors.push("USD withdrawn must be 100,000 or less.");
    if (pkrInput.value.trim() === "" || !isFinite(pkr) || pkr <= 0) errors.push("Enter an amount received greater than zero.");
    if (expected !== null && (!isFinite(expected) || expected <= 0)) errors.push("Enter an expected rate greater than zero, or leave it empty.");
    if (expected !== null && isFinite(expected) && expected > 0 && (expected < 100 || expected > 1000)) errors.push("Expected rate must be between 100 and 1000.");

    var implied = errors.length === 0 ? QR.impliedRate(pkr, usd) : NaN;
    if (errors.length === 0 && (implied < 100 || implied > 1000)) errors.push("Please check your numbers.");

    errorList.innerHTML = "";
    if (touched && errors.length) {
      errors.forEach(function (message) {
        var item = document.createElement("li");
        item.textContent = message;
        errorList.appendChild(item);
      });
      errorList.hidden = false;
    } else {
      errorList.hidden = true;
    }

    if (errors.length) {
      resultCard.hidden = true;
      return;
    }

    rateLine.textContent = "Implied rate: " + implied.toFixed(2);
    if (expected === null) {
      gapLine.textContent = "";
      gapLine.hidden = true;
      gapNote.hidden = true;
    } else {
      var gap = QR.gapPkr(expected, usd, pkr);
      var pct = QR.gapPct(expected, usd, pkr);
      if (gap > 0) {
        gapLine.textContent = "You received Rs " + Math.abs(gap).toLocaleString(undefined, { maximumFractionDigits: 2 }) + " less than expected (" + pct.toFixed(2) + "%)";
      } else if (gap < 0) {
        gapLine.textContent = "You received Rs " + Math.abs(gap).toLocaleString(undefined, { maximumFractionDigits: 2 }) + " more than expected (" + Math.abs(pct).toFixed(2) + "%)";
      } else {
        gapLine.textContent = "Exactly as expected";
      }
      gapLine.hidden = false;
      gapNote.hidden = false;
    }
    resultCard.hidden = false;
    validPayout = {
      platform: selectedPlatformKey,
      withdrawal_method: methodSelect.value,
      usd_expected: usd,
      pkr_received: pkr,
      implied_rate: Number(implied.toFixed(2)),
      expected_rate: expected
    };
  }

  platformGroup.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button || !platformGroup.contains(button)) return;
    selectedPlatformKey = button.getAttribute("data-platform");
    Array.prototype.forEach.call(platformGroup.querySelectorAll("button"), function (item) {
      item.setAttribute("aria-pressed", item === button ? "true" : "false");
    });
    populateMethods(findPlatform(selectedPlatformKey));
    render();
  });

  form.addEventListener("input", function () {
    touched = true;
    render();
  });
  methodSelect.addEventListener("change", render);
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  saveButton.addEventListener("click", function () {
    if (saveButton.disabled) return;
    saveButton.disabled = true;
    window.setTimeout(function () { saveButton.disabled = false; }, 3000);
    if (!shareCheckbox.checked || !validPayout || resultCard.hidden) return;
    submitPayoutCheck({
      platform: validPayout.platform,
      withdrawal_method: validPayout.withdrawal_method,
      usd_expected: validPayout.usd_expected,
      pkr_received: validPayout.pkr_received,
      implied_rate: validPayout.implied_rate,
      expected_rate: validPayout.expected_rate
    });
  });
  render();
})();
