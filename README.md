# FreelanceQuote

Turn the rupees you want to keep into a dollar quote after fees.

**Theme:** Theme 04: Business & Financial Inclusion  
**Event:** GDG on Campus COMSATS Lahore, Problem to Product 2026

**Live app:** [FreelanceQuote](https://basim12345.github.io/Big-Build-Hackathon_freelance-quote/)  
**Repository:** [GitHub](https://github.com/Basim12345/Big-Build-Hackathon_freelance-quote)

## Problem

Pakistani student and early-career freelancers earn in USD and spend in PKR. When a client asks for a price, freelancers may add the platform fee as a percentage on top, miss withdrawal costs, and only learn their real rupee income after the money arrives.

FreelanceQuote does **not** decide how to price a project by modules, pages, or scope. It helps with the step after that: turning a target in rupees into the dollar quote needed after fees.

## Who it helps

Pakistani student freelancers working through Upwork, Fiverr, or direct clients.

## Evidence

### Interview

One anonymous designer was interviewed. He worked on Fiverr about a year ago and now works at a company. In the interview, he described pricing based on each project: design work by module and websites by page, considering the type of site and the animations and interactions in a client's sample site. He said that on Upwork he calculates his bid after the commission cut so he knows what he will receive.

He also said that remittance payments nowadays arrive through JazzCash and NayaPay with a bit less deduction in taxes. **This is his statement, not verified by me; the app does not model it.**

This was one interview, not a survey.  
Permission to quote: [YES/NO]

### Poll and personal payout example

- Poll: Not collected.
- My own payout example: Not collected.

### Sources and preset fees

- [Upwork Freelancer Service Fee](https://support.upwork.com/hc/en-us/articles/211062538-Learn-about-the-Freelancer-Service-Fee): the fee varies per contract from 0% to 15% and is fixed once the contract starts.
- [Upwork Direct to Local Bank](https://support.upwork.com/hc/en-us/articles/211063888-How-to-withdraw-earnings-through-Direct-to-Local-Bank): $0.99 per withdrawal, plus possible bank fees.
- Fiverr: [PLACEHOLDER: my Fiverr page link, and the date I checked it: 30 Nov 2026]. The current app presets use a 20% seller fee, Payoneer to local bank at $3, Revenue Card at $1 in 2 days or $3 in 2 hours, and PayPal at $0. Verify Fiverr's current terms and withdrawal fees before relying on them.

## What the app does

### Quote

- Calculates a dollar quote from a rupee target, the selected platform fee, withdrawal fee, other fees, and bank rate.
- Supports a total rupee target or hours multiplied by a rupee hourly target.
- Includes a “Try an example” action, copy and WhatsApp sharing with Short, Friendly, and Formal English messages, and a recent quote list stored in the browser.
- Shows the fee breakdown, a small-payout warning and batching estimate when relevant, and a common-mistake comparison for adding a fee percentage on top.
- Shows Upwork fee scenarios and compares the default Upwork, Fiverr, and Direct presets.
- Can use the average rate from the user's five newest valid saved payout checks.
- Includes fee source links and collapsible “How it works” instructions.

### Payout Check

- Calculates the implied rate from USD withdrawn and PKR received.
- Compares the result with an optional expected rate.
- Saves the user's own checks in browser storage. With the anonymous sharing option checked, it also submits payout figures to Supabase and requests aggregate statistics. The app does not read raw payout rows.
- Includes a “Clear my checks” action and collapsible instructions.

### Formula Check

- Runs the same 18 pure calculation and validation cases used by the `?test=1` console checks.
- Shows each expected and actual result, pass status, and a plain-language explanation of the quote formula.

### General

- Offers English and Roman Urdu (Urdu written in English letters), with the language choice saved in the browser.
- Remembers quote inputs and message style in browser storage.

## Formula

**Quote = (needed USD + withdrawal fee) / (1 - platform fee %)**

For example, if you need $100 after a $3 withdrawal fee and a 20% platform fee:

```text
(100 + 3) / 0.8 = $128.75
```

Upwork's help page gives the example that $20 net at a 10% fee requires a $22.22 quote. USD calculations use cents and the final quote is rounded to the nearest cent.

## How to test

1. Open the [live app](https://basim12345.github.io/Big-Build-Hackathon_freelance-quote/) and click **Try an example**. The quote should be $128.75.
2. Open **Formula Check**. All 18 rows should show PASS.
3. Add `?test=1` to the address and check the browser console for PASS results.

## How this differs from existing calculators

| Feature | Upwork built-in and official fee calculators | FreelanceQuote |
|---|---|---|
| Starts from rupees you want to keep | [PLACEHOLDER: verified by me on 30 Nov 2026 yes/no] | Yes |
| Pakistan payout costs | [PLACEHOLDER: verified by me on 30 Nov 2026 yes/no] | Includes the listed withdrawal presets and editable other fees |
| Checks the real payout after money arrives | [PLACEHOLDER: verified by me on 30 Nov 2026 yes/no] | Yes, in Payout Check |
| Roman Urdu | [PLACEHOLDER: verified by me on 30 Nov 2026 yes/no] | Yes |

Other third-party calculators exist; I did not test all of them.

## Tech stack

- HTML, CSS, and vanilla JavaScript
- Supabase for optional anonymous payout statistics
- GitHub Pages hosting
- Manrope and Inter fonts
- AI coding assistant used: [PLACEHOLDER: Cursor / Codex, whichever I used]

## Requirements

A modern web browser is required. Internet access is needed for the web fonts and optional Supabase statistics. No installation or build step is needed to use the app.

To reproduce the statistics feature, create your own Supabase project with a `payout_checks` table and a `get_payout_stats` function, then configure the client URL and publishable key for your project. Keep row access restricted so the client can insert checks but cannot read raw rows; return only aggregate statistics from the function. Never put a service role key in browser code.

## Security and privacy

The key in `app.js` is a public Supabase publishable key, not a service role key. The app sends platform and withdrawal method keys plus payout numbers only when the user leaves anonymous sharing checked and saves a valid check. The app inserts into `payout_checks` and calls `get_payout_stats`; it does not read raw rows. The Supabase project must enforce Row Level Security and insert-only access for this design.

No names, emails, phone numbers, or contact details are requested or sent. Quote settings, recent quotes, language choice, message style, and the user's own payout checks are stored in the browser's `localStorage`. These local features do not require a database.

## Folder structure

```text
.
├── .cursor/
│   └── rules/
│       └── project.mdc
├── .gitignore
├── LICENSE
├── README.md
├── app.js
├── index.html
└── style.css
```

There is no `screenshots/` folder in the current repository.

## Known limitations

- Fees can change. Fee fields are editable, and users should verify current platform terms before quoting.
- The exchange rate is entered by the user.
- Upwork's service fee is set per contract.
- The app does not model taxes or JazzCash/NayaPay deductions; use **Other fees** for extra costs you want to include.
- The app does not price work by modules or pages.
- Shared statistics come from real user submissions and may be based on a small sample.
- Roman Urdu wording: [PLACEHOLDER: reviewed by a native speaker yes/no]

## Demo and screenshots

- Demo video: [PLACEHOLDER: demo video link]
- Screenshots: no screenshot files are present in the repository.

## Build notes

Built during the hackathon window with regular commits; the commit history shows progress. [PLACEHOLDER: confirmed dates]

## License

MIT. See [LICENSE](LICENSE).
