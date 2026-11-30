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

var TRANSLATIONS = {
  en: {
    "app.title": "Freelance Quote",
    "header.tagline": "Type the rupees you want to keep. Get the exact dollar price to quote.",
    "tabs.label": "Sections",
    "language.label": "Language",
    "language.english": "EN",
    "language.romanUrdu": "Roman Urdu",
    "tabs.quote": "Quote",
    "tabs.payout": "Payout Check",
    "tabs.formula": "Formula Check",
    "howto.title": "How it works",
    "howto.step1": "1. Type the Rs you want to keep",
    "howto.step2": "2. Pick your platform and bank rate",
    "howto.step3": "3. Copy the price to quote",
    "howto.hide": "Hide",
    "howto.show": "Show",
    "quote.tryExample": "Try an example",
    "quote.priceModeLabel": "How do you want to set your target?",
    "quote.totalRs": "Total Rs",
    "quote.hoursRate": "Hours x Rs per hour",
    "quote.rupeesWanted": "Rs I want to keep",
    "quote.hoursWorked": "Hours I will work",
    "quote.targetHourlyRate": "My target Rs per hour",
    "quote.bankRate": "My bank's USD to PKR rate",
    "quote.bankRateHint": "Use the rate your bank gave you last time",
    "quote.emptyHint": "Enter your target amount, bank rate, and fees to see a quote.",
    "quote.useRealRate": "Use my real rate: Rs {rate}",
    "quote.realRateAverage": "Average of your last {count} saved checks",
    "quote.scenariosTitle": "Fee scenarios",
    "quote.scenariosFee": "Service fee",
    "quote.scenariosQuote": "Quote to charge",
    "quote.scenariosAmount": "Fee amount (USD)",
    "quote.scenariosNote": "Upwork's fee is set per contract and can range from 0% to 15%. Check the fee shown before you send a proposal.",
    "compare.title": "Compare platforms",
    "compare.platform": "Platform",
    "compare.quote": "Quote to charge",
    "compare.fees": "Total fees",
    "compare.detail": "Comparison",
    "compare.more": "Client pays ${amount} more than the direct price",
    "compare.best": "Best for you",
    "compare.note": "Uses each platform's default fees. Edit fees above to match your contract.",
    "quote.platform": "Platform",
    "quote.withdrawalMethod": "Withdrawal method",
    "quote.serviceFee": "Service fee %",
    "quote.withdrawalFee": "Withdrawal fee $",
    "quote.otherFees": "Other fees $",
    "quote.feeNote": "Fees change. Check the platform.",
    "quote.totalWanted": "You want to keep Rs {amount} in total.",
    "quote.result": "Quote this: ${amount}",
    "quote.copy": "Copy quote",
    "quote.shareWhatsapp": "Share on WhatsApp",
    "quote.messageStyle": "Message style",
    "quote.messageShort": "Short",
    "quote.messageFriendly": "Friendly",
    "quote.messageFormal": "Formal",
    "quote.copied": "Copied",
    "quote.breakdownTitle": "What you keep",
    "quote.clientPaysUsd": "Client pays (USD)",
    "quote.platformFeeUsd": "Platform fee (USD)",
    "quote.platformFeeRs": "Platform fee (Rs)",
    "quote.withdrawalFeeUsd": "Withdrawal fee (USD)",
    "quote.withdrawalFeeRs": "Withdrawal fee (Rs)",
    "quote.youReceiveUsd": "You receive (USD)",
    "quote.youReceiveRs": "You receive (Rs)",
    "quote.mistakeTitle": "Common mistake check",
    "quote.mistake": "If you just add the fee {pct}% on top, you would quote ${quote} and keep only ${kept}. You lose ${loss} (Rs {rupees}) on this job.",
    "quote.batchJobs": "Jobs to batch",
    "quote.batchInvalid": "Enter a whole number from 2 to 20.",
    "quote.batchSavings": "Withdrawing once instead of {jobs} separate times saves {separate} x ${fee} = ${saving} (Rs {rupees}).",
    "quote.recentTitle": "Recent quotes",
    "quote.clearHistory": "Clear history",
    "quote.noQuotes": "No quotes yet",
    "quote.recentItem": "{date}: {platform}, Rs {rupees}, ${quote}",
    "sources.title": "Fee sources",
    "sources.upworkService": "Upwork service fee",
    "sources.upworkLocalBank": "Upwork local bank withdrawal",
    "sources.fiverr": "Fiverr",
    "sources.lastChecked": "last checked",
    "sources.upworkDate": "30 Nov 2026",
    "sources.fiverrDate": "30/11/2026",
    "sources.note": "Fees change. Check the platform before you quote.",
    "methods.toLocalBank": "to local bank",
    "methods.other": "Other",
    "methods.otherTypeFee": "type fee",
    "methods.noPlatformFee": "No platform fee",
    "methods.days": "days",
    "methods.hours": "hours",
    "methods.paypalAvailability": "may not be available in Pakistan",
    "errors.rupeesEmpty": "Rupees you want is empty.",
    "errors.rupeesNumber": "Rupees you want must be a number.",
    "errors.rupeesPositive": "Rupees you want must be greater than zero.",
    "errors.hoursEmpty": "Hours I will work is empty.",
    "errors.hoursNumber": "Hours I will work must be a number.",
    "errors.hoursPositive": "Hours I will work must be greater than zero.",
    "errors.hourlyRateEmpty": "My target Rs per hour is empty.",
    "errors.hourlyRateNumber": "My target Rs per hour must be a number.",
    "errors.hourlyRatePositive": "My target Rs per hour must be greater than zero.",
    "errors.rateEmpty": "Exchange rate is empty.",
    "errors.rateNumber": "Exchange rate must be a number.",
    "errors.ratePositive": "Exchange rate must be greater than zero.",
    "errors.serviceFeeEmpty": "Service fee is empty.",
    "errors.serviceFeeNumber": "Service fee must be a number.",
    "errors.serviceFeeRange": "Service fee must be at least 0 and below 100.",
    "errors.withdrawalFeeEmpty": "Withdrawal fee is empty.",
    "errors.withdrawalFeeNumber": "Withdrawal fee must be a number.",
    "errors.withdrawalFeeNegative": "Withdrawal fee cannot be negative.",
    "errors.otherFeesEmpty": "Other fees is empty.",
    "errors.otherFeesNumber": "Other fees must be a number.",
    "errors.otherFeesNegative": "Other fees cannot be negative.",
    "errors.generic": "Check the numbers and try again.",
    "errors.everyField": "Enter numbers in every field.",
    "payout.platform": "Platform",
    "payout.emptyHint": "Enter your withdrawal details to see your real rate.",
    "payout.howto.step1": "1. Enter the dollars you withdrew and the rupees that reached your bank",
    "payout.howto.step2": "2. Add the rate you expected (optional)",
    "payout.howto.step3": "3. See your real rate and the gap, then save it anonymously if you want",
    "payout.withdrawalMethod": "Withdrawal method",
    "payout.usdWithdrawn": "USD I withdrew",
    "payout.rupeesReceived": "Rs that reached my bank",
    "payout.expectedRate": "The rate I expected (optional)",
    "payout.rate": "Implied rate: {rate}",
    "payout.less": "You received Rs {amount} less than expected ({pct}%)",
    "payout.more": "You received Rs {amount} more than expected ({pct}%)",
    "payout.exact": "Exactly as expected",
    "payout.gapNote": "This gap includes the bank's rate spread and any bank fees.",
    "payout.shareAnonymous": "Share my numbers anonymously (no name, no contact)",
    "payout.save": "Save this check",
    "payout.clearMyChecks": "Clear my checks",
    "payout.savedDevice": "Saved on this device",
    "payout.savedLocal": "Saved on this device only.",
    "payout.offline": "Couldn't reach the server. Try again when you're online.",
    "payout.usdPositive": "Enter a USD amount greater than zero.",
    "payout.usdLimit": "USD withdrawn must be 100,000 or less.",
    "payout.receivedPositive": "Enter an amount received greater than zero.",
    "payout.expectedPositive": "Enter an expected rate greater than zero, or leave it empty.",
    "payout.expectedRange": "Expected rate must be between 100 and 1000.",
    "payout.numbersCheck": "Please check your numbers.",
    "payout.smallPayoutWarning": "This flat fee takes {pct}% of this payout. Withdraw ${amount} or more to keep it under 5%.",
    "payout.statsWithGap": "From {checks} checks by users of this app: average rate Rs {rate}, average gap {gap}%.",
    "payout.statsWithoutGap": "From {checks} checks by users of this app: average rate Rs {rate}.",
    "payout.smallSample": "Based on a small number of checks.",
    "formula.resultsLabel": "Formula test results",
    "formula.summaryPass": "All {count} tests passed",
    "formula.summaryFail": "{failed} of {count} tests failed",
    "formula.test": "Test",
    "formula.expected": "Expected",
    "formula.actual": "Actual",
    "formula.result": "Result",
    "formula.pass": "PASS",
    "formula.fail": "FAIL",
    "formula.error": "error",
    "formula.noValue": "No value",
    "formula.validationNote": "For validation rows, 'error found' means the app correctly rejected bad input.",
    "formula.equation": "Quote = (money you need + withdrawal fee) divided by (1 minus the platform fee).",
    "formula.example": "Example: you want $100, the withdrawal fee is $3 and the platform fee is 20%. (100 + 3) / 0.8 = $128.75.",
    "formula.upworkNote": "Upwork's own help page shows that $20 net at a 10% fee equals $22.22.",
    "footer.note": "Fees change. Check the platform. Anonymous, numbers only.",
    "months.jan": "Jan", "months.feb": "Feb", "months.mar": "Mar", "months.apr": "Apr",
    "months.may": "May", "months.jun": "Jun", "months.jul": "Jul", "months.aug": "Aug",
    "months.sep": "Sep", "months.oct": "Oct", "months.nov": "Nov", "months.dec": "Dec",
    "history.am": "am", "history.pm": "pm"
  },
  // TODO: wording reviewed by a native speaker
  ur: {
    "app.title": "Freelance Quote",
    "header.tagline": "Jitne rupees rakhne hain likhein. Quote ka sahi dollar amount dekhein.",
    "tabs.label": "Sections",
    "tabs.quote": "Quote",
    "tabs.payout": "Payout Check",
    "tabs.formula": "Formula Check",
    "howto.title": "Kaise kaam karta hai",
    "howto.step1": "1. Jitne Rs rakhne hain, woh likhein",
    "howto.step2": "2. Platform aur bank rate chunein",
    "howto.step3": "3. Quote dene ke liye price copy karein",
    "howto.hide": "Chhupayein",
    "howto.show": "Dikhayein",
    "quote.tryExample": "Example dekhein",
    "quote.priceModeLabel": "Apna target kaise set karna hai?",
    "quote.totalRs": "Total Rs",
    "quote.hoursRate": "Hours x Rs per hour",
    "quote.rupeesWanted": "Mujhe kitne Rs chahiye",
    "quote.hoursWorked": "Kitne hours kaam karunga",
    "quote.targetHourlyRate": "Mera target Rs per hour",
    "quote.bankRate": "Mere bank ka USD to PKR rate",
    "quote.bankRateHint": "Pichli dafa bank ne jo rate diya tha, woh use karein",
    "quote.emptyHint": "Quote dekhne ke liye target amount, bank rate aur fees likhein.",
    "quote.useRealRate": "Mera real rate use karein: Rs {rate}",
    "quote.realRateAverage": "Aap ke pichle {count} saved checks ka average",
    "quote.scenariosTitle": "Fee scenarios",
    "quote.scenariosFee": "Service fee",
    "quote.scenariosQuote": "Kitna quote karein",
    "quote.scenariosAmount": "Fee amount (USD)",
    "quote.scenariosNote": "Upwork ki fee har contract ke liye alag hoti hai aur 0% se 15% tak ho sakti hai. Proposal bhejne se pehle fee check karein.",
    "compare.title": "Platforms ka muqabla",
    "compare.platform": "Platform",
    "compare.quote": "Kitna quote karein",
    "compare.fees": "Total fees",
    "compare.detail": "Muqabla",
    "compare.more": "Client direct price se ${amount} zyada dega",
    "compare.best": "Aap ke liye behtar",
    "compare.note": "Har platform ki default fees use hoti hain. Apne contract ke mutabiq upar fees badlein.",
    "quote.platform": "Platform",
    "quote.withdrawalMethod": "Paise nikalne ka tareeqa",
    "quote.serviceFee": "Service fee %",
    "quote.withdrawalFee": "Withdraw fee $",
    "quote.otherFees": "Doosri fees $",
    "quote.feeNote": "Fees badal sakti hain. Platform par check karein.",
    "quote.totalWanted": "Aap total Rs {amount} rakhna chahte hain.",
    "quote.result": "Itna quote karein: ${amount}",
    "quote.copy": "Quote copy karein",
    "quote.shareWhatsapp": "WhatsApp par share karein",
    "quote.messageStyle": "Message ka style",
    "quote.messageShort": "Short",
    "quote.messageFriendly": "Friendly",
    "quote.messageFormal": "Formal",
    "quote.copied": "Copy ho gaya",
    "quote.breakdownTitle": "Aap ke paas kya bachega",
    "quote.clientPaysUsd": "Client dega (USD)",
    "quote.platformFeeUsd": "Platform fee (USD)",
    "quote.platformFeeRs": "Platform fee (Rs)",
    "quote.withdrawalFeeUsd": "Withdraw fee (USD)",
    "quote.withdrawalFeeRs": "Withdraw fee (Rs)",
    "quote.youReceiveUsd": "Aap ko milenge (USD)",
    "quote.youReceiveRs": "Aap ko milenge (Rs)",
    "quote.mistakeTitle": "Aam ghalti check",
    "quote.mistake": "Agar fee {pct}% seedha upar add karein, to quote ${quote} hoga aur sirf ${kept} bachenge. Is job par ${loss} (Rs {rupees}) ka nuksan hoga.",
    "quote.batchJobs": "Kitni jobs ikatthi karni hain",
    "quote.batchInvalid": "2 se 20 tak poora number likhein.",
    "quote.batchSavings": "Alag alag {jobs} dafa withdraw karne ke bajaye ek dafa karein to {separate} x ${fee} = ${saving} (Rs {rupees}) bachenge.",
    "quote.recentTitle": "Recent quotes",
    "quote.clearHistory": "History saaf karein",
    "quote.noQuotes": "Abhi koi quote nahi",
    "quote.recentItem": "{date}: {platform}, Rs {rupees}, ${quote}",
    "sources.title": "Fee sources",
    "sources.upworkService": "Upwork ki service fee",
    "sources.upworkLocalBank": "Upwork se local bank withdrawal",
    "sources.fiverr": "Fiverr",
    "sources.lastChecked": "Aakhri dafa check:",
    "sources.upworkDate": "30 Nov 2026",
    "sources.fiverrDate": "30/11/2026",
    "sources.note": "Fees badal sakti hain. Quote dene se pehle platform par check karein.",
    "methods.toLocalBank": "local bank mein",
    "methods.other": "Doosra",
    "methods.otherTypeFee": "fee likhein",
    "methods.noPlatformFee": "Platform fee nahi",
    "methods.days": "din",
    "methods.hours": "ghante",
    "methods.paypalAvailability": "Pakistan mein shayad available na ho",
    "errors.rupeesEmpty": "Rupees ka amount khaali hai.",
    "errors.rupeesNumber": "Rupees ka amount number hona chahiye.",
    "errors.rupeesPositive": "Rupees ka amount zero se zyada hona chahiye.",
    "errors.hoursEmpty": "Kaam ke hours khaali hain.",
    "errors.hoursNumber": "Hours number mein likhein.",
    "errors.hoursPositive": "Hours zero se zyada hone chahiye.",
    "errors.hourlyRateEmpty": "Rs per hour khaali hai.",
    "errors.hourlyRateNumber": "Rs per hour number hona chahiye.",
    "errors.hourlyRatePositive": "Rs per hour zero se zyada hona chahiye.",
    "errors.rateEmpty": "Exchange rate khaali hai.",
    "errors.rateNumber": "Exchange rate number hona chahiye.",
    "errors.ratePositive": "Exchange rate zero se zyada hona chahiye.",
    "errors.serviceFeeEmpty": "Service fee khaali hai.",
    "errors.serviceFeeNumber": "Service fee number honi chahiye.",
    "errors.serviceFeeRange": "Service fee 0 ya us se zyada, aur 100 se kam honi chahiye.",
    "errors.withdrawalFeeEmpty": "Withdraw fee khaali hai.",
    "errors.withdrawalFeeNumber": "Withdraw fee number honi chahiye.",
    "errors.withdrawalFeeNegative": "Withdraw fee negative nahi ho sakti.",
    "errors.otherFeesEmpty": "Doosri fees khaali hain.",
    "errors.otherFeesNumber": "Doosri fees number mein honi chahiye.",
    "errors.otherFeesNegative": "Doosri fees negative nahi ho sakti.",
    "errors.generic": "Numbers check karke dobara try karein.",
    "errors.everyField": "Har field mein number likhein.",
    "payout.platform": "Platform",
    "payout.emptyHint": "Apna real rate dekhne ke liye withdrawal details likhein.",
    "payout.howto.step1": "1. Likhein kitne dollars nikale aur bank mein kitne rupees aaye",
    "payout.howto.step2": "2. Apna expected rate likhein (optional)",
    "payout.howto.step3": "3. Apna real rate aur farq dekhein, phir chahein to anonymous save karein",
    "payout.withdrawalMethod": "Paise nikalne ka tareeqa",
    "payout.usdWithdrawn": "Maine kitne USD withdraw kiye",
    "payout.rupeesReceived": "Mere bank mein kitne Rs aaye",
    "payout.expectedRate": "Mera expected rate (optional)",
    "payout.rate": "Implied rate: {rate}",
    "payout.less": "Aap ko expected se Rs {amount} kam mile ({pct}%)",
    "payout.more": "Aap ko expected se Rs {amount} zyada mile ({pct}%)",
    "payout.exact": "Bilkul expected jitna mila",
    "payout.gapNote": "Is farq mein bank ka rate spread aur bank fees shamil hain.",
    "payout.shareAnonymous": "Mere numbers anonymous share karein (naam ya contact nahi)",
    "payout.save": "Ye check save karein",
    "payout.clearMyChecks": "Mere checks clear karein",
    "payout.savedDevice": "Is device par save ho gaya",
    "payout.savedLocal": "Sirf is device par save hua.",
    "payout.offline": "Server se connection nahi hua. Online ho kar dobara try karein.",
    "payout.usdPositive": "USD amount zero se zyada likhein.",
    "payout.usdLimit": "USD withdrawal 100,000 ya is se kam honi chahiye.",
    "payout.receivedPositive": "Mili hui amount zero se zyada likhein.",
    "payout.expectedPositive": "Expected rate zero se zyada likhein, ya khaali chhor dein.",
    "payout.expectedRange": "Expected rate 100 se 1000 ke darmiyan hona chahiye.",
    "payout.numbersCheck": "Apne numbers check karein.",
    "payout.smallPayoutWarning": "Is payout par flat fee {pct}% hai. 5% se kam rakhne ke liye ${amount} ya zyada withdraw karein.",
    "payout.statsWithGap": "Is app ke {checks} users ke checks: average rate Rs {rate}, average gap {gap}%.",
    "payout.statsWithoutGap": "Is app ke {checks} users ke checks: average rate Rs {rate}.",
    "payout.smallSample": "Ye thore checks par based hai.",
    "formula.resultsLabel": "Formula test results",
    "formula.summaryPass": "Tamam {count} tests pass hue",
    "formula.summaryFail": "{count} mein se {failed} tests fail hue",
    "formula.test": "Test",
    "formula.expected": "Expected",
    "formula.actual": "Actual",
    "formula.result": "Result",
    "formula.pass": "PASS",
    "formula.fail": "FAIL",
    "formula.error": "error",
    "formula.noValue": "Koi value nahi",
    "formula.validationNote": "Validation rows mein 'error found' ka matlab hai app ne ghalat input theek se reject kiya.",
    "formula.equation": "Quote = (aap ki chahiye amount + withdraw fee) ko (1 minus platform fee) se divide karein.",
    "formula.example": "Example: aap ko $100 chahiye, withdraw fee $3 hai aur platform fee 20% hai. (100 + 3) / 0.8 = $128.75.",
    "formula.upworkNote": "Upwork ke help page par bhi hai ke 10% fee par $20 net ke liye $22.22 quote hota hai.",
    "footer.note": "Fees badal sakti hain. Platform par check karein. Anonymous, sirf numbers.",
    "months.jan": "Jan", "months.feb": "Feb", "months.mar": "Mar", "months.apr": "Apr",
    "months.may": "May", "months.jun": "Jun", "months.jul": "Jul", "months.aug": "Aug",
    "months.sep": "Sep", "months.oct": "Oct", "months.nov": "Nov", "months.dec": "Dec",
    "history.am": "am", "history.pm": "pm",
    "language.label": "Language",
    "language.english": "EN",
    "language.romanUrdu": "Roman Urdu"
  }
};

var currentLanguage = "en";
try {
  var savedLanguage = window.localStorage.getItem("fq_lang");
  if (savedLanguage === "ur" || savedLanguage === "en") currentLanguage = savedLanguage;
} catch (err) { /* Language saving is optional. */ }
var languageRefreshers = [];

function registerLanguageRefresher(refresher) {
  languageRefreshers.push(refresher);
}

function setLanguage(language) {
  if (language !== "en" && language !== "ur") return;
  currentLanguage = language;
  try { window.localStorage.setItem("fq_lang", language); } catch (err) { /* Language saving is optional. */ }
  applyLanguage();
  Array.prototype.forEach.call(document.querySelectorAll("[data-language]"), function (button) {
    button.setAttribute("aria-pressed", button.getAttribute("data-language") === currentLanguage ? "true" : "false");
  });
  languageRefreshers.forEach(function (refresher) { refresher(); });
}

function t(key, params, englishFallback) {
  var languageText = TRANSLATIONS[currentLanguage] && TRANSLATIONS[currentLanguage][key];
  var englishText = TRANSLATIONS.en[key];
  var text = typeof languageText === "string" ? languageText : englishText;
  if (typeof text !== "string") text = typeof englishFallback === "string" ? englishFallback : "";
  return text.replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, name) {
    return params && Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match;
  });
}

function formatUsd(value) {
  if (typeof value !== "number" || !isFinite(value)) return "—";
  return "$" + value.toFixed(2);
}

function formatPkrNumber(value) {
  if (typeof value !== "number" || !isFinite(value)) return "—";
  return Math.round(value).toLocaleString("en-US");
}

function formatPkr(value) {
  var amount = formatPkrNumber(value);
  return amount === "—" ? amount : "Rs " + amount;
}

function setInlineFieldError(input, messageElement, message, visible) {
  if (!input || !messageElement) return;
  input.setAttribute("aria-invalid", visible ? "true" : "false");
  messageElement.textContent = visible ? message : "";
  messageElement.hidden = !visible;
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage === "ur" ? "ur-Latn" : "en";
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (element) {
    var key = element.getAttribute("data-i18n");
    element.textContent = t(key, null, element.textContent);
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-placeholder]"), function (element) {
    var key = element.getAttribute("data-i18n-placeholder");
    element.setAttribute("placeholder", t(key, null, element.getAttribute("placeholder") || ""));
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (element) {
    var key = element.getAttribute("data-i18n-aria");
    element.setAttribute("aria-label", t(key, null, element.getAttribute("aria-label") || ""));
  });
}

applyLanguage();
Array.prototype.forEach.call(document.querySelectorAll("[data-language]"), function (button) {
  button.setAttribute("aria-pressed", button.getAttribute("data-language") === currentLanguage ? "true" : "false");
  button.addEventListener("click", function () { setLanguage(button.getAttribute("data-language")); });
});

function setupHowtoStrip(toggleButton, stepsContainer, storageKey) {
  if (!toggleButton || !stepsContainer) return;
  var isHidden = false;
  try { isHidden = window.localStorage.getItem(storageKey) === "true"; } catch (err) { /* Storage is optional. */ }

  function update() {
    stepsContainer.hidden = isHidden;
    toggleButton.setAttribute("aria-expanded", isHidden ? "false" : "true");
    var key = isHidden ? "howto.show" : "howto.hide";
    toggleButton.setAttribute("data-i18n", key);
    toggleButton.textContent = t(key);
  }

  update();
  toggleButton.addEventListener("click", function () {
    isHidden = !isHidden;
    update();
    try { window.localStorage.setItem(storageKey, String(isHidden)); } catch (err) { /* Storage is optional. */ }
  });
  registerLanguageRefresher(update);
}

var myChecks = [];
var refreshMyRealRate = null;

function validMyCheckEntries(entries) {
  if (!Array.isArray(entries)) return [];
  return entries.filter(function (entry) {
    return entry && Object.prototype.toString.call(entry) === "[object Object]" &&
      typeof entry.timestamp === "number" && isFinite(entry.timestamp) &&
      typeof entry.usd === "number" && isFinite(entry.usd) && entry.usd > 0 &&
      typeof entry.pkr === "number" && isFinite(entry.pkr) && entry.pkr > 0 &&
      typeof entry.impliedRate === "number" && isFinite(entry.impliedRate) &&
      entry.impliedRate >= 100 && entry.impliedRate <= 1000;
  }).map(function (entry) {
    return { timestamp: entry.timestamp, usd: entry.usd, pkr: entry.pkr, impliedRate: entry.impliedRate };
  }).sort(function (a, b) { return b.timestamp - a.timestamp; }).slice(0, 10);
}

try {
  var savedMyChecks = window.localStorage.getItem("fq_my_checks");
  if (savedMyChecks) myChecks = validMyCheckEntries(JSON.parse(savedMyChecks));
} catch (err) { myChecks = []; }

function saveMyCheck(payout) {
  var entry = {
    timestamp: Date.now(),
    usd: payout.usd_expected,
    pkr: payout.pkr_received,
    impliedRate: payout.implied_rate
  };
  myChecks = validMyCheckEntries([entry].concat(myChecks)).slice(0, 10);
  try { window.localStorage.setItem("fq_my_checks", JSON.stringify(myChecks)); } catch (err) { /* Storage is optional. */ }
  if (typeof refreshMyRealRate === "function") refreshMyRealRate();
}

function clearSavedMyChecks() {
  myChecks = [];
  try { window.localStorage.removeItem("fq_my_checks"); } catch (err) { /* Storage is optional. */ }
  if (typeof refreshMyRealRate === "function") refreshMyRealRate();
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
      { key: "upwork_local_bank", fee: 0.99 },
      { key: "other", custom: true }
    ] },
    { key: "fiverr", label: "Fiverr", serviceFeePct: 20, methods: [
      { key: "payoneer", fee: 3 },
      { key: "revenue_card_2d", fee: 1 },
      { key: "revenue_card_2h", fee: 3 },
      { key: "paypal", fee: 0 },
      { key: "other", custom: true }
    ] },
    { key: "direct", label: "Direct", serviceFeePct: 0, methods: [
      { key: "direct_none", fee: 0 },
      { key: "other", custom: true }
    ] }
  ]
};

function withdrawalMethodLabel(method) {
  var fee = "$" + String(method.fee);
  if (method.key === "upwork_local_bank") return "Direct " + t("methods.toLocalBank") + " (" + fee + ")";
  if (method.key === "payoneer") return "Payoneer " + t("methods.toLocalBank") + " (" + fee + ")";
  if (method.key === "revenue_card_2d") return "Revenue Card, 2 " + t("methods.days") + " (" + fee + ")";
  if (method.key === "revenue_card_2h") return "Revenue Card, 2 " + t("methods.hours") + " (" + fee + ")";
  if (method.key === "paypal") return "PayPal (" + fee + ", " + t("methods.paypalAvailability") + ")";
  if (method.key === "direct_none") return t("methods.noPlatformFee");
  return t("methods.other") + " (" + t("methods.otherTypeFee") + ")";
}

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

  function myRealRate(list) {
    if (!Array.isArray(list)) return null;
    var validEntries = list.filter(function (entry) {
      return entry && Object.prototype.toString.call(entry) === "[object Object]" &&
        typeof entry.timestamp === "number" && isFinite(entry.timestamp) &&
        typeof entry.usd === "number" && isFinite(entry.usd) && entry.usd > 0 &&
        typeof entry.pkr === "number" && isFinite(entry.pkr) && entry.pkr > 0 &&
        typeof entry.impliedRate === "number" && isFinite(entry.impliedRate) &&
        entry.impliedRate >= 100 && entry.impliedRate <= 1000;
    }).sort(function (a, b) { return b.timestamp - a.timestamp; }).slice(0, 5);
    if (validEntries.length === 0) return null;
    var total = validEntries.reduce(function (sum, entry) { return sum + entry.impliedRate; }, 0);
    return Math.round((total / validEntries.length) * 100) / 100;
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
    myRealRate: myRealRate,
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
  { name: "shortcutShortfall(100, 3, 20)", expected: 4.12, actual: function () { return QR.shortcutShortfall(100, 3, 20); } },
  { name: "myRealRate: average of 270 and 280", expected: 275, actual: function () { return QR.myRealRate([{ timestamp: 1, usd: 100, pkr: 27000, impliedRate: 270 }, { timestamp: 2, usd: 100, pkr: 28000, impliedRate: 280 }]); } },
  { name: "myRealRate: empty list", expected: null, actual: function () { return QR.myRealRate([]); } },
  { name: "quoteUsd(100, 0.99, 0)", expected: 100.99, actual: function () { return QR.quoteUsd(100, 0.99, 0); } },
  { name: "quoteUsd(100, 0.99, 5)", expected: 106.31, actual: function () { return QR.quoteUsd(100, 0.99, 5); } },
  { name: "quoteUsd(100, 0.99, 12)", expected: 114.76, actual: function () { return QR.quoteUsd(100, 0.99, 12); } },
  { name: "quoteUsd(100, 0.99, 15)", expected: 118.81, actual: function () { return QR.quoteUsd(100, 0.99, 15); } }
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
  if (value === null || value === undefined) return t("formula.noValue");
  if (typeof value === "number") return isFinite(value) ? String(Number(value.toFixed(2))) : "—";
  if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "usd")) {
    return formatUsd(value.usd) + " and " + formatPkr(value.pkr);
  }
  if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "rate")) {
    var rateText = typeof value.rate === "number" && isFinite(value.rate) ? value.rate.toFixed(2) : "—";
    var gapPctText = typeof value.gapPct === "number" && isFinite(value.gapPct) ? value.gapPct.toFixed(2) : "—";
    return rateText + "; " + formatPkr(value.gapPkr) + "; " + gapPctText + "%";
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
      actual = t("formula.error");
    }
    if (passed) passedCount++;

    var row = document.createElement("tr");
    [test.name, formatQrTestValue(test.expected), formatQrTestValue(actual), passed ? t("formula.pass") : t("formula.fail")].forEach(function (value, index) {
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
    ? t("formula.summaryPass", { count: QR_TEST_CASES.length })
    : t("formula.summaryFail", { failed: QR_TEST_CASES.length - passedCount, count: QR_TEST_CASES.length });
  summary.className = "formula-summary " + (allPassed ? "formula-pass" : "formula-fail");
}

registerLanguageRefresher(renderFormulaCheck);

/* ============================================================
   QUOTE
   Quote tab. Preset fees live only in QUOTE_CONFIG.
   The form calls QR.neededUsd, QR.quoteUsd, and QR.validate.
   ============================================================ */
(function () {
  var form = document.getElementById("quote-form");
  setupHowtoStrip(document.getElementById("howto-toggle"), document.getElementById("howto-steps"), "fq_hide_howto");
  var platformGroup = document.getElementById("platform-group");
  var methodSelect = document.getElementById("withdrawal-method");
  var pkrInput = document.getElementById("pkr-wanted");
  var hoursInput = document.getElementById("hours-worked");
  var hourlyRateInput = document.getElementById("target-hourly-rate");
  var hourlyFields = document.getElementById("hourly-target-fields");
  var targetTotal = document.getElementById("target-total");
  var priceModeButtons = document.querySelectorAll(".price-mode-option");
  var rateInput = document.getElementById("usd-rate");
  var useRealRateButton = document.getElementById("use-real-rate");
  var realRateAverage = document.getElementById("real-rate-average");
  var serviceInput = document.getElementById("service-fee");
  var withdrawalInput = document.getElementById("withdrawal-fee");
  var otherInput = document.getElementById("other-fees");
  var quoteEmptyHint = document.getElementById("quote-empty-hint");
  var resultCard = document.getElementById("quote-result");
  var resultLine = document.getElementById("quote-line");
  var feeScenarios = document.getElementById("fee-scenarios");
  var feeScenariosBody = document.getElementById("fee-scenarios-body");
  var platformCompare = document.getElementById("platform-compare");
  var platformCompareBody = document.getElementById("platform-compare-body");
  var displayedQuote = 0;
  var quoteAnimationFrame = null;
  var copyButton = document.getElementById("copy-quote");
  var whatsappButton = document.getElementById("share-whatsapp");
  var messageStyleSelect = document.getElementById("message-style");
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
  var messageStyle = "friendly";

  try {
    var storedMessageStyle = window.localStorage.getItem("fq_msg_style");
    if (storedMessageStyle === "short" || storedMessageStyle === "friendly" || storedMessageStyle === "formal") {
      messageStyle = storedMessageStyle;
    }
  } catch (err) { /* Message style saving is optional. */ }
  if (messageStyleSelect) messageStyleSelect.value = messageStyle;

  function quoteMessage(quote) {
    var price = "$" + quote.toFixed(2);
    if (messageStyle === "short") return "My price is " + price + ".";
    if (messageStyle === "formal") return "Thank you for your inquiry. My quoted price for this project is " + price + ".";
    return "Hi, my price for this project is " + price + ". Happy to discuss the details.";
  }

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
      option.textContent = withdrawalMethodLabel(method);
      methodSelect.appendChild(option);
    });
    methodSelect.selectedIndex = 0;
    applyWithdrawalFee(platform.methods[0]);
  }

  function refreshMethodLabels() {
    var platform = findPlatform(selectedPlatformId);
    Array.prototype.forEach.call(methodSelect.options, function (option, index) {
      if (platform.methods[index]) option.textContent = withdrawalMethodLabel(platform.methods[index]);
    });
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

  function translateQuoteError(message) {
    var errorKeys = {
      "Rupees you want is empty.": "errors.rupeesEmpty",
      "Rupees you want must be a number.": "errors.rupeesNumber",
      "Rupees you want must be greater than zero.": "errors.rupeesPositive",
      "Hours I will work is empty.": "errors.hoursEmpty",
      "Hours I will work must be a number.": "errors.hoursNumber",
      "Hours I will work must be greater than zero.": "errors.hoursPositive",
      "My target Rs per hour is empty.": "errors.hourlyRateEmpty",
      "My target Rs per hour must be a number.": "errors.hourlyRateNumber",
      "My target Rs per hour must be greater than zero.": "errors.hourlyRatePositive",
      "Exchange rate is empty.": "errors.rateEmpty",
      "Exchange rate must be a number.": "errors.rateNumber",
      "Exchange rate must be greater than zero.": "errors.ratePositive",
      "Service fee is empty.": "errors.serviceFeeEmpty",
      "Service fee must be a number.": "errors.serviceFeeNumber",
      "Service fee must be at least 0 and below 100.": "errors.serviceFeeRange",
      "Withdrawal fee is empty.": "errors.withdrawalFeeEmpty",
      "Withdrawal fee must be a number.": "errors.withdrawalFeeNumber",
      "Withdrawal fee cannot be negative.": "errors.withdrawalFeeNegative",
      "Other fees is empty.": "errors.otherFeesEmpty",
      "Other fees must be a number.": "errors.otherFeesNumber",
      "Other fees cannot be negative.": "errors.otherFeesNegative",
      "Check the numbers and try again.": "errors.generic",
      "Enter numbers in every field.": "errors.everyField"
    };
    return t(errorKeys[message] || "errors.generic", null, message);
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
      resultLine.textContent = t("quote.result", { amount: quote.toFixed(2) });
      return;
    }

    var startValue = displayedQuote;
    var startTime = null;
    function animate(timestamp) {
      if (startTime === null) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / 400, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      displayedQuote = Math.round((startValue + (quote - startValue) * eased) * 100) / 100;
      resultLine.textContent = t("quote.result", { amount: displayedQuote.toFixed(2) });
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
    copyStatus.textContent = t("quote.copied");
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
    var text = quoteMessage(currentQuote);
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
    var text = quoteMessage(currentQuote);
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

  function quoteErrorInputId(message) {
    if (message.indexOf("Rupees you want") === 0) return "pkr-wanted";
    if (message.indexOf("Hours I will work") === 0) return "hours-worked";
    if (message.indexOf("My target Rs per hour") === 0) return "target-hourly-rate";
    if (message.indexOf("Exchange rate") === 0) return "usd-rate";
    if (message.indexOf("Service fee") === 0) return "service-fee";
    if (message.indexOf("Withdrawal fee") === 0) return "withdrawal-fee";
    if (message.indexOf("Other fees") === 0) return "other-fees";
    return "pkr-wanted";
  }

  function renderQuote() {
    var errors = collectErrors();
    var showErrors = formTouched && errors.length > 0;
    var inlineQuoteFields = ["pkr-wanted", "hours-worked", "target-hourly-rate", "usd-rate", "service-fee", "withdrawal-fee", "other-fees"];
    inlineQuoteFields.forEach(function (id) {
      setInlineFieldError(document.getElementById(id), document.getElementById("error-" + id), "", false);
    });
    quoteEmptyHint.hidden = formTouched || errors.length === 0;
    if (showErrors) errors.forEach(function (message) {
      var inputId = quoteErrorInputId(message);
      setInlineFieldError(document.getElementById(inputId), document.getElementById("error-" + inputId), translateQuoteError(message), true);
    });

    // Invalid numbers hide the quote so we never show a broken price.
    if (errors.length > 0) {
      if (quoteAnimationFrame !== null) {
        window.cancelAnimationFrame(quoteAnimationFrame);
        quoteAnimationFrame = null;
      }
      resultCard.hidden = true;
      feeScenarios.hidden = true;
      feeScenariosBody.innerHTML = "";
      platformCompare.hidden = true;
      platformCompareBody.innerHTML = "";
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
      targetTotal.textContent = t("quote.totalWanted", { amount: formatPkrNumber(pkrWanted) });
      targetTotal.hidden = false;
    } else {
      targetTotal.hidden = true;
      targetTotal.textContent = "";
    }

    var netUsd = QR.neededUsd(pkrWanted, rateInput.value);
    var withdrawalTotal = addUsd(withdrawalInput.value, otherInput.value);
    var quote = QR.quoteUsd(netUsd, withdrawalTotal, serviceInput.value);
    var parts = QR.breakdown(quote, withdrawalTotal, serviceInput.value, rateInput.value);

    renderFeeScenarios(netUsd, withdrawalTotal, Number(serviceInput.value));
    renderPlatformCompare(netUsd);

    showAnimatedQuote(quote);
    resultCard.hidden = false;
    currentQuote = quote;
    copyButton.disabled = false;
    whatsappButton.hidden = false;

    setBreakdown("breakdown-client", formatUsd(parts.clientPays));
    setBreakdown("breakdown-platform-usd", formatUsd(parts.platformFee));
    setBreakdown("breakdown-platform-pkr", formatPkr(Math.round(parts.platformFee * Number(rateInput.value))));
    setBreakdown("breakdown-withdrawal-usd", formatUsd(parts.withdrawalFee));
    setBreakdown("breakdown-withdrawal-pkr", formatPkr(Math.round(parts.withdrawalFee * Number(rateInput.value))));
    setBreakdown("breakdown-receive-usd", formatUsd(parts.youReceiveUsd));
    setBreakdown("breakdown-receive-pkr", formatPkr(parts.youReceivePkr));
    breakdownCard.hidden = false;

    var feePct = Number(serviceInput.value);
    if (feePct > 0) {
      var shortcut = QR.shortcutQuote(netUsd, withdrawalTotal, feePct);
      var shortcutKeep = Math.round((shortcut * (1 - feePct / 100) - withdrawalTotal) * 100) / 100;
      var shortfall = QR.shortcutShortfall(netUsd, withdrawalTotal, feePct);
      var rupeeLoss = Math.round(shortfall * Number(rateInput.value));
      mistakeText.textContent = t("quote.mistake", {
        pct: feePct,
        quote: shortcut.toFixed(2),
        kept: shortcutKeep.toFixed(2),
        loss: shortfall.toFixed(2),
        rupees: formatPkrNumber(rupeeLoss)
      });
      mistakeCard.hidden = false;
    } else {
      mistakeText.textContent = "";
      mistakeCard.hidden = true;
    }

    var pct = QR.flatFeePercentOfPayout(parts.afterPlatform, withdrawalTotal);
    if (withdrawalTotal > 0 && pct > 5) {
      warning.textContent = t("payout.smallPayoutWarning", { pct: pct.toFixed(2), amount: QR.breakEvenPayout(withdrawalTotal).toFixed(2) });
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
        batchSavingsLine.textContent = t("quote.batchSavings", {
          jobs: batchCount,
          separate: batchCount - 1,
          fee: withdrawalTotal.toFixed(2),
          saving: feeSaving.toFixed(2),
          rupees: formatPkrNumber(pkrSaving)
        });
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

  function renderFeeScenarios(netUsd, withdrawalTotal, currentFeePct) {
    feeScenariosBody.innerHTML = "";
    if (selectedPlatformId !== "upwork") {
      feeScenarios.hidden = true;
      return;
    }
    [0, 5, 10, 12, 15].forEach(function (feePct) {
      var scenarioQuote = QR.quoteUsd(netUsd, withdrawalTotal, feePct);
      var feeAmount = Math.round((scenarioQuote - netUsd - withdrawalTotal) * 100) / 100;
      var row = document.createElement("tr");
      if (feePct === currentFeePct) row.className = "scenario-current";
      [feePct + "%", "$" + scenarioQuote.toFixed(2), "$" + feeAmount.toFixed(2)].forEach(function (value) {
        var cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      feeScenariosBody.appendChild(row);
    });
    feeScenarios.hidden = false;
  }

  function renderPlatformCompare(netUsd) {
    platformCompareBody.innerHTML = "";
    var upwork = findPlatform("upwork");
    var fiverr = findPlatform("fiverr");
    var direct = findPlatform("direct");
    function methodFor(platform, key) {
      for (var i = 0; i < platform.methods.length; i++) {
        if (key === null || platform.methods[i].key === key) return platform.methods[i];
      }
      return platform.methods[0];
    }
    var options = [
      { platform: upwork, method: methodFor(upwork, null) },
      { platform: fiverr, method: methodFor(fiverr, "payoneer") },
      { platform: direct, method: methodFor(direct, "direct_none") }
    ];
    var rows = options.map(function (option) {
      var quote = QR.quoteUsd(netUsd, option.method.fee, option.platform.serviceFeePct);
      return { platform: option.platform, quote: quote, fees: Math.round((quote - netUsd) * 100) / 100 };
    });
    var directQuote = rows.filter(function (row) { return row.platform.key === "direct"; })[0].quote;
    var bestQuote = Math.min.apply(null, rows.map(function (row) { return row.quote; }));

    rows.forEach(function (row) {
      var tableRow = document.createElement("tr");
      var detail = row.quote === bestQuote
        ? t("compare.best")
        : t("compare.more", { amount: (Math.round((row.quote - directQuote) * 100) / 100).toFixed(2) });
      [row.platform.label, "$" + row.quote.toFixed(2), "$" + row.fees.toFixed(2), detail].forEach(function (value) {
        var cell = document.createElement("td");
        cell.textContent = value;
        tableRow.appendChild(cell);
      });
      platformCompareBody.appendChild(tableRow);
    });
    platformCompare.hidden = false;
  }

  function renderMyRealRateControl() {
    var rate = QR.myRealRate(myChecks);
    if (rate === null) {
      useRealRateButton.hidden = true;
      realRateAverage.hidden = true;
      return;
    }
    useRealRateButton.textContent = t("quote.useRealRate", { rate: rate.toFixed(2) });
    realRateAverage.textContent = t("quote.realRateAverage", { count: Math.min(5, myChecks.length) });
    useRealRateButton.hidden = false;
    realRateAverage.hidden = false;
  }

  refreshMyRealRate = renderMyRealRateControl;
  useRealRateButton.addEventListener("click", function () {
    var rate = QR.myRealRate(myChecks);
    if (rate === null) return;
    rateInput.value = rate.toFixed(2);
    renderQuote();
    scheduleLastInputSave();
  });

  function formatRecentDate(timestamp) {
    var date = new Date(timestamp);
    var months = [t("months.jan"), t("months.feb"), t("months.mar"), t("months.apr"), t("months.may"), t("months.jun"), t("months.jul"), t("months.aug"), t("months.sep"), t("months.oct"), t("months.nov"), t("months.dec")];
    var hour = date.getHours();
    var suffix = hour >= 12 ? t("history.pm") : t("history.am");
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
      item.textContent = t("quote.recentItem", {
        date: formatRecentDate(entry.timestamp),
        platform: platform.label,
        rupees: formatPkrNumber(entry.pkrWanted),
        quote: entry.quoteUsd.toFixed(2)
      });
      recentList.appendChild(item);
    });
  }

  registerLanguageRefresher(function () {
    refreshMethodLabels();
    renderMyRealRateControl();
    renderQuote();
    renderRecentQuotes();
    if (copyStatus.textContent) copyStatus.textContent = t("quote.copied");
  });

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

  if (messageStyleSelect) {
    messageStyleSelect.addEventListener("change", function () {
      var selectedStyle = messageStyleSelect.value;
      if (selectedStyle !== "short" && selectedStyle !== "friendly" && selectedStyle !== "formal") {
        selectedStyle = "friendly";
        messageStyleSelect.value = selectedStyle;
      }
      messageStyle = selectedStyle;
      try { window.localStorage.setItem("fq_msg_style", messageStyle); } catch (err) { /* Message style saving is optional. */ }
    });
  }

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
  setupHowtoStrip(document.getElementById("payout-howto-toggle"), document.getElementById("payout-howto-steps"), "fq_hide_howto_payout");
  var platformGroup = document.getElementById("payout-platform-group");
  var methodSelect = document.getElementById("payout-method");
  var usdInput = document.getElementById("usd-withdrew");
  var pkrInput = document.getElementById("pkr-received");
  var expectedInput = document.getElementById("expected-rate");
  var payoutEmptyHint = document.getElementById("payout-empty-hint");
  var usdErrorElement = document.getElementById("error-usd-withdrew");
  var receivedErrorElement = document.getElementById("error-pkr-received");
  var expectedErrorElement = document.getElementById("error-expected-rate");
  var resultCard = document.getElementById("payout-result");
  var rateLine = document.getElementById("payout-rate");
  var gapLine = document.getElementById("payout-gap");
  var gapNote = document.getElementById("payout-gap-note");
  var saveButton = document.getElementById("save-payout-check");
  var clearMyChecksButton = document.getElementById("clear-my-checks");
  var shareCheckbox = document.getElementById("share-payout-check");
  var saveMessage = document.getElementById("payout-save-message");
  var statsCard = document.getElementById("payout-stats");
  var statsText = document.getElementById("payout-stats-text");
  var smallSample = document.getElementById("payout-small-sample");
  var cachedStatsData = null;
  var saveMessageKey = null;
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
      option.textContent = withdrawalMethodLabel(method);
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
    cachedStatsData = data;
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
    var statsParams = { checks: checks.toLocaleString(), rate: averageRate.toFixed(2) };
    var gapValue = stats.avg_gap_pct;
    if (gapValue !== null && gapValue !== undefined) {
      var averageGap = numericStat(gapValue);
      if (averageGap === null) {
        hideStats();
        return;
      }
      statsParams.gap = averageGap.toFixed(2);
    }
    statsText.textContent = gapValue === null || gapValue === undefined
      ? t("payout.statsWithoutGap", statsParams)
      : t("payout.statsWithGap", statsParams);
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
      saveMessageKey = savedLocally ? "payout.savedLocal" : "payout.offline";
      saveMessage.textContent = t(saveMessageKey);
      saveMessage.hidden = false;
    }
  }

  registerLanguageRefresher(function () {
    var activePlatform = findPlatform(selectedPlatformKey);
    Array.prototype.forEach.call(methodSelect.options, function (option, index) {
      if (activePlatform.methods[index]) option.textContent = withdrawalMethodLabel(activePlatform.methods[index]);
    });
    render();
    if (!statsCard.hidden && cachedStatsData) renderStats(cachedStatsData);
    if (!saveMessage.hidden && saveMessageKey) saveMessage.textContent = t(saveMessageKey);
  });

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
    var usdError = "";
    var receivedError = "";
    var expectedError = "";

    if (usdInput.value.trim() === "" || !isFinite(usd) || usd <= 0) {
      usdError = t("payout.usdPositive");
      errors.push(usdError);
    } else if (usd > 100000) {
      usdError = t("payout.usdLimit");
      errors.push(usdError);
    }
    if (pkrInput.value.trim() === "" || !isFinite(pkr) || pkr <= 0) {
      receivedError = t("payout.receivedPositive");
      errors.push(receivedError);
    }
    if (expected !== null && (!isFinite(expected) || expected <= 0)) {
      expectedError = t("payout.expectedPositive");
      errors.push(expectedError);
    }
    if (expected !== null && isFinite(expected) && expected > 0 && (expected < 100 || expected > 1000)) {
      expectedError = t("payout.expectedRange");
      errors.push(expectedError);
    }

    var implied = errors.length === 0 ? QR.impliedRate(pkr, usd) : NaN;
    if (errors.length === 0 && (implied < 100 || implied > 1000)) {
      receivedError = t("payout.numbersCheck");
      errors.push(receivedError);
    }

    setInlineFieldError(usdInput, usdErrorElement, usdError, touched && !!usdError);
    setInlineFieldError(pkrInput, receivedErrorElement, receivedError, touched && !!receivedError);
    setInlineFieldError(expectedInput, expectedErrorElement, expectedError, touched && !!expectedError);
    payoutEmptyHint.hidden = touched || errors.length === 0;

    if (errors.length) {
      resultCard.hidden = true;
      return;
    }

    rateLine.textContent = t("payout.rate", { rate: implied.toFixed(2) });
    if (expected === null) {
      gapLine.textContent = "";
      gapLine.hidden = true;
      gapNote.hidden = true;
    } else {
      var gap = QR.gapPkr(expected, usd, pkr);
      var pct = QR.gapPct(expected, usd, pkr);
      if (gap > 0) {
        gapLine.textContent = t("payout.less", { amount: formatPkrNumber(Math.abs(gap)), pct: pct.toFixed(2) });
      } else if (gap < 0) {
        gapLine.textContent = t("payout.more", { amount: formatPkrNumber(Math.abs(gap)), pct: Math.abs(pct).toFixed(2) });
      } else {
        gapLine.textContent = t("payout.exact");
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
    if (!validPayout || resultCard.hidden) return;
    saveMyCheck(validPayout);
    if (!shareCheckbox.checked) {
      saveMessageKey = "payout.savedDevice";
      saveMessage.textContent = t(saveMessageKey);
      saveMessage.hidden = false;
      return;
    }
    submitPayoutCheck({
      platform: validPayout.platform,
      withdrawal_method: validPayout.withdrawal_method,
      usd_expected: validPayout.usd_expected,
      pkr_received: validPayout.pkr_received,
      implied_rate: validPayout.implied_rate,
      expected_rate: validPayout.expected_rate
    });
  });
  clearMyChecksButton.addEventListener("click", clearSavedMyChecks);
  render();
})();
