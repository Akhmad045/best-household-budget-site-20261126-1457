[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Akhmad045/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Akhmad045/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Willowbank Budget — The Hart Household

A household budget site for the fictional Hart household (Daniel & Priya, Maya 9 and Leo 6), built for the [make.fun bounty “Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457). Referral code: `4g7knchf`.

## What it is

Eight sections, each reached by a link, with real internally-consistent figures for January–November 2026 and every control doing what it says:

- **Dashboard** — income, spending, saving and “left to budget” for the chosen month, budget-against-actual bars, a category donut, bills due, goal progress and the latest spending.
- **Income** — three net-pay sources, paydays, and an 11-month income-against-spending chart.
- **Spending** — budget against actual per category, as a chart or a sortable table, with the overspend explained in words.
- **Bills & subscriptions** — November bills with due dates and mark-paid buttons, and subscriptions that can be paused (the monthly total updates at once).
- **Savings goals** — four goals with progress bars, months-to-finish and an “Add $100 now” button that moves the bar.
- **Debt payoff** — mortgage, car loan and credit card, plus an extra-payment slider that recomputes the payoff month-by-month.
- **Transactions** — all 70 November transactions ($6,358.00 — exactly the month’s spending), with search, category filter, sorting, an add-transaction form and a CSV download.
- **Reports & insights** — 11-month trends, savings rate by month, and four written insights drawn from the figures, plus how the figures are kept.

The figures reconcile: the 70 November transactions add up to the November category totals exactly, and income − spending − debt payments − savings − extra mortgage principal = the “left to budget” figure shown on the dashboard.

## Running it

No build step and no network requests — plain static files under `app/`:

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Open `app/index.html` in any browser, on desktop or on a phone. Pick a month at the top and every figure follows it.

## Layout

- `main.ts` — Node 22 program (standard library only) that copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `app/index.html` — the shell: header, month selector and navigation.
- `app/style.css` — warm paper, deep green and terracotta; single-column layout on phones.
- `app/data.js` — the household’s figures: months, income, bills, subscriptions, goals, debts and transactions.
- `app/charts.js` — pure-SVG chart builders (budget bars, donut, line, columns). No libraries.
- `app/views.js` — one renderer per route.
- `app/main.js` — router, state and control wiring.
- `screenshots/` — four real renders of the site (three desktop 1280×1000, one phone 390×844).
- `vendor/makefun-frontend.ts` — the kit’s dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
