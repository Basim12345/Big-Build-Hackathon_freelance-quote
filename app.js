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
    breakdown: breakdown,
    flatFeePercentOfPayout: flatFeePercentOfPayout,
    breakEvenPayout: breakEvenPayout,
    validate: validate
  };
})();

// Console checks. They run only when the page URL contains ?test=1.
(function () {
  if (typeof window === "undefined" || window.location.search.indexOf("test=1") === -1) {
    return;
  }

  function report(name, passed) {
    console.log((passed ? "PASS" : "FAIL") + " " + name);
  }

  function sameMoney(actual, expected) {
    return Math.round(actual * 100) === Math.round(expected * 100);
  }

  report("quoteUsd(20, 0, 10) equals 22.22", sameMoney(QR.quoteUsd(20, 0, 10), 22.22));
  report("quoteUsd(20, 0.99, 10) equals 23.32", sameMoney(QR.quoteUsd(20, 0.99, 10), 23.32));
  report("quoteUsd(100, 3, 20) equals 128.75", sameMoney(QR.quoteUsd(100, 3, 20), 128.75));
  report("breakEvenPayout(3) equals 60", sameMoney(QR.breakEvenPayout(3), 60));
  report("breakEvenPayout(0.99) equals 19.8", sameMoney(QR.breakEvenPayout(0.99), 19.8));

  var feeAt100 = QR.validate({
    pkrWanted: 28000,
    rate: 280,
    withdrawalFeeUsd: 3,
    serviceFeePct: 100
  });
  report("validate with service fee 100 returns at least one error", feeAt100.length >= 1);

  var emptyValue = QR.validate({
    pkrWanted: "",
    rate: 280,
    withdrawalFeeUsd: 3,
    serviceFeePct: 20
  });
  report("validate with an empty value returns at least one error", emptyValue.length >= 1);

  var zeroAmount = QR.validate({
    pkrWanted: 0,
    rate: 280,
    withdrawalFeeUsd: 3,
    serviceFeePct: 20
  });
  report("validate with a zero amount returns at least one error", zeroAmount.length >= 1);

  var parts = QR.breakdown(128.75, 3, 20, 280);
  report(
    "breakdown(128.75, 3, 20, 280) gives youReceiveUsd 100 and youReceivePkr 28000",
    sameMoney(parts.youReceiveUsd, 100) && parts.youReceivePkr === 28000
  );
})();
