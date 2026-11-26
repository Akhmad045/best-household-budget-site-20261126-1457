// Willowbank Budget — one renderer per route. Each returns the page's HTML
// for the current state (selected month, toggles, added transactions).

function kpi(label, value, sub, tone) {
  return '<div class="kpi ' + (tone || '') + '"><span class="kpi-label">' + esc(label) + '</span>' +
    '<span class="kpi-value">' + value + '</span><span class="kpi-sub">' + sub + '</span></div>';
}

function monthSummary(id) {
  const m = monthById(id);
  const spent = spentTotal(m);
  const left = m.income - spent - DEBT_PAYMENTS - m.saved - EXTRA_MORTGAGE;
  return { m: m, spent: spent, left: left };
}

function goalProgress(g, extra) {
  const saved = g.saved + (extra || 0);
  const pctDone = Math.min(100, saved / g.target * 100);
  const monthsLeft = saved >= g.target ? 0 : Math.ceil((g.target - saved) / g.monthly);
  return { saved: saved, pctDone: pctDone, monthsLeft: monthsLeft };
}

function monthsToPayoff(balance, apr, payment) {
  const r = apr / 100 / 12;
  let bal = balance, months = 0, interest = 0;
  while (bal > 0 && months < 600) {
    const i = bal * r;
    interest += i;
    bal = bal + i - payment;
    months++;
  }
  return { months: months, interest: Math.round(interest) };
}

function renderDashboard(st) {
  const s = monthSummary(st.month);
  const m = s.m;
  const over = CATEGORIES.map((c, i) => ({ label: c.label, color: c.color, budget: BUDGET[i], actual: m.cats[i] }))
    .filter(r => r.actual > r.budget).length;
  const dueBills = BILLS.filter(b => b.status === 'due' && !st.billsPaid[b.name]);
  const dueTotal = dueBills.reduce((a, b) => a + b.amount, 0);
  const goals = GOALS.map(g => goalProgress(g, st.goalAdded[g.id] || 0));
  const savedSoFar = goals.reduce((a, g) => a + g.saved, 0);
  const recent = TRANSACTIONS.slice(-6).reverse();
  const donutRows = CATEGORIES.map((c, i) => ({ label: c.label, color: c.color, value: m.cats[i] }))
    .sort((a, b) => b.value - a.value);
  const topCat = CATEGORIES.map((c, i) => ({ label: c.label, actual: m.cats[i] })).sort((a, b) => b.actual - a.actual)[0];
  const saveRate = Math.round(m.saved / m.income * 100);

  return '<section class="page-head"><h1>' + esc(m.label) + ' at a glance</h1>' +
    '<p class="lede">Income, spending, bills and goals for ' + esc(HOUSEHOLD.name) + ' — ' + esc(HOUSEHOLD.members) + '. ' +
    'Pick another month above and every figure on this page follows it.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Income', money(m.income), 'after tax · 3 sources', 'good') +
    kpi('Spent', money(s.spent), 'budget was ' + money(budgetTotal()) + ' · ' + over + ' categor' + (over === 1 ? 'y' : 'ies') + ' over', s.spent > budgetTotal() ? 'warn' : '') +
    kpi('Saved', money(m.saved), saveRate + '% of income · 4 goals', 'good') +
    kpi('Left to budget', money(s.left), s.left >= 0 ? 'unallocated · goes to the emergency fund' : 'over plan — see Reports', s.left >= 0 ? '' : 'warn') +
    '</div>' +
    '<div class="grid-2">' +
    '<article class="card"><h2>Budget against actual</h2><p class="card-note">Pale bar is the plan, solid bar is what was spent. Red means over budget.</p>' +
    budgetBars(CATEGORIES.map((c, i) => ({ label: c.label, color: c.color, budget: BUDGET[i], actual: m.cats[i] })), 620) +
    '<p class="card-foot">Biggest single category: <strong>' + esc(topCat.label) + ' ' + money(topCat.actual) + '</strong>. ' +
    '<a href="#/spending">See the full breakdown →</a></p></article>' +
    '<article class="card"><h2>Where the money went</h2><p class="card-note">All twelve categories, ' + esc(m.label.toLowerCase()) + '.</p>' +
    donut(donutRows, 250) +
    '<ul class="legend">' + donutRows.map(r => '<li><span class="swatch" style="background:' + r.color + '"></span>' + esc(r.label) + ' — <strong>' + money(r.value) + '</strong></li>').join('') + '</ul></article>' +
    '</div>' +
    '<div class="grid-3">' +
    '<article class="card"><h2>Bills due</h2>' +
    (dueBills.length
      ? '<p class="big">' + money(dueTotal) + ' <span class="muted">due before the month ends</span></p>' +
        '<ul class="plain">' + dueBills.map(b => '<li><strong>' + esc(b.name) + '</strong><span>' + money2(b.amount) + ' · due ' + esc(b.due) + '</span></li>').join('') + '</ul>' +
        '<p class="card-foot"><a href="#/bills">All bills &amp; subscriptions →</a></p>'
      : '<p class="big">All caught up</p><p class="card-note">Every November bill is marked paid. Nice work.</p>') +
    '</article>' +
    '<article class="card"><h2>Savings goals</h2>' +
    '<p class="big">' + money(savedSoFar) + ' <span class="muted">saved across 4 goals</span></p>' +
    '<ul class="plain">' + GOALS.map((g, i) => '<li><strong>' + esc(g.name.split(' — ')[0]) + '</strong><span>' + money(goals[i].saved) + ' of ' + money(g.target) + ' · ' + Math.round(goals[i].pctDone) + '%</span></li>').join('') + '</ul>' +
    '<p class="card-foot"><a href="#/savings">Goals &amp; progress →</a></p></article>' +
    '<article class="card"><h2>Latest spending</h2><ul class="plain">' +
    recent.map(t => '<li><strong>' + esc(t.payee) + '</strong><span>' + money2(t.amount) + ' · ' + esc(catLabel(t.cat)) + '</span></li>').join('') +
    '</ul><p class="card-foot"><a href="#/transactions">All ' + TRANSACTIONS.length + ' November transactions →</a></p></article>' +
    '</div>';
}

function renderIncome(st) {
  const s = monthSummary(st.month);
  const m = s.m;
  const labels = MONTHS.map(x => x.label.slice(0, 3));
  const saveRate = Math.round(m.saved / m.income * 100);
  return '<section class="page-head"><h1>Income</h1>' +
    '<p class="lede">Where the household’s money comes from, and how steady it is. ' + esc(m.label) + ' income was <strong>' + money(m.income) + '</strong>, ' +
    'of which <strong>' + money(m.saved) + ' (' + saveRate + '%)</strong> was saved before anything was spent.</p></section>' +
    '<div class="kpi-row">' +
    kpi('This month', money(m.income), 'net, after tax', 'good') +
    kpi('11-month average', money(Math.round(MONTHS.reduce((a, x) => a + x.income, 0) / MONTHS.length)), 'Jan–Nov 2026') +
    kpi('Saved this month', money(m.saved), saveRate + '% of income', 'good') +
    kpi('Paydays', '25th &amp; 28th', 'Daniel 25th · Priya 28th') +
    '</div>' +
    '<div class="grid-2"><article class="card"><h2>Income against spending, Jan–Nov</h2>' +
    '<p class="card-note">Green is money in, terracotta is category spending. The gap between the lines also covers the month’s saving, its debt payments and the extra mortgage principal — what is left after all of those is the “left to budget” figure on the dashboard.</p>' +
    lineChart(
      { name: 'Income', color: '#1e4634', labels: labels, values: MONTHS.map(x => x.income) },
      { name: 'Spending', color: '#c96f4a', labels: labels, values: MONTHS.map(x => spentTotal(x)) }, 620) +
    '<p class="legend-line"><span class="swatch" style="background:#1e4634"></span> Income &nbsp; <span class="swatch" style="background:#c96f4a"></span> Spending (categories only)</p>' +
    '</article>' +
    '<article class="card"><h2>Sources — ' + esc(m.label) + '</h2><table class="tbl"><thead><tr><th>Source</th><th>When</th><th class="num">Amount</th></tr></thead><tbody>' +
    INCOME_SOURCES.map(x => '<tr><td><strong>' + esc(x.source) + '</strong><br><span class="muted">' + esc(x.note) + '</span></td><td>' + esc(x.when) + '</td><td class="num">' + money(x.amount) + '</td></tr>').join('') +
    '</tbody><tfoot><tr><td colspan="2"><strong>Total net income</strong></td><td class="num"><strong>' + money(m.income) + '</strong></td></tr></tfoot></table>' +
    '<h3>How pay is handled</h3><p>On each payday an automatic transfer moves the month’s savings — ' + money(m.saved) + ' in ' + esc(m.label) + ' — into the goal accounts before the rest is touched. ' +
    'What is left after spending, debt payments and the extra mortgage principal is the “left to budget” figure on the dashboard; in ' + esc(m.label) + ' that is <strong>' + money(s.left) + '</strong>.</p>' +
    '</article></div>';
}

function renderSpending(st) {
  const s = monthSummary(st.month);
  const m = s.m;
  const rows = CATEGORIES.map((c, i) => ({ label: c.label, color: c.color, budget: BUDGET[i], actual: m.cats[i] }));
  const overRows = rows.filter(r => r.actual > r.budget);
  const overTotal = overRows.reduce((a, r) => a + (r.actual - r.budget), 0);
  const underTotal = rows.filter(r => r.actual <= r.budget).reduce((a, r) => a + (r.budget - r.actual), 0);
  const table = '<table class="tbl sortable" id="spend-table"><thead><tr><th data-sort="label">Category</th><th data-sort="budget" class="num">Budget</th><th data-sort="actual" class="num">Actual</th><th data-sort="diff" class="num">Difference</th><th data-sort="pct" class="num">Of spending</th></tr></thead><tbody>' +
    rows.map(r => {
      const d = r.actual - r.budget;
      return '<tr><td><span class="swatch" style="background:' + r.color + '"></span> ' + esc(r.label) + '</td>' +
        '<td class="num">' + money(r.budget) + '</td><td class="num">' + money(r.actual) + '</td>' +
        '<td class="num ' + (d > 0 ? 'over' : 'under') + '">' + (d > 0 ? '+' : '−') + money(Math.abs(d)) + '</td>' +
        '<td class="num">' + pct(r.actual / s.spent * 100) + '</td></tr>';
    }).join('') +
    '</tbody><tfoot><tr><td><strong>Total</strong></td><td class="num"><strong>' + money(budgetTotal()) + '</strong></td><td class="num"><strong>' + money(s.spent) + '</strong></td>' +
    '<td class="num ' + (s.spent > budgetTotal() ? 'over' : 'under') + '"><strong>' + (s.spent > budgetTotal() ? '+' : '−') + money(Math.abs(s.spent - budgetTotal())) + '</strong></td>' +
    '<td class="num"><strong>100%</strong></td></tr></tfoot></table>';
  const chart = '<p class="card-note">Pale bar is the plan, solid bar is what was spent. Red means over budget.</p>' +
    budgetBars(rows, 620);
  return '<section class="page-head"><h1>Spending by category</h1>' +
    '<p class="lede">' + esc(m.label) + ': <strong>' + money(s.spent) + '</strong> spent against a <strong>' + money(budgetTotal()) + '</strong> plan — ' +
    '<strong class="' + (s.spent > budgetTotal() ? 'over' : 'under') + '">' + money(Math.abs(s.spent - budgetTotal())) + ' ' + (s.spent > budgetTotal() ? 'over' : 'under') + '</strong>. ' + overRows.length + ' categor' + (overRows.length === 1 ? 'y' : 'ies') + ' ran over (' + money(overTotal) + ' combined); the rest came in ' + money(underTotal) + ' under.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Spent', money(s.spent), esc(m.label), s.spent > budgetTotal() ? 'warn' : '') +
    kpi('Budget', money(budgetTotal()), 'same plan every month') +
    kpi('Over budget', money(overTotal), overRows.length ? overRows.map(r => r.label).join(', ') : 'nothing ran over', overTotal > 0 ? 'warn' : 'good') +
    kpi('Under budget', money(underTotal), 'saved against the plan', 'good') +
    '</div>' +
    '<article class="card"><div class="card-head"><h2>' + (st.spendView === 'chart' ? 'Budget against actual' : 'Category table') + '</h2>' +
    '<div class="seg" role="group" aria-label="Spending view"><button data-action="spend-view" data-view="chart" class="' + (st.spendView === 'chart' ? 'on' : '') + '">Chart</button>' +
    '<button data-action="spend-view" data-view="table" class="' + (st.spendView === 'table' ? 'on' : '') + '">Table</button></div></div>' +
    (st.spendView === 'chart' ? chart : table) +
    '<p class="card-foot">Click a column heading in the table to sort it. Housing is the mortgage — fixed at ' + money(BUDGET[0]) + ' a month.</p></article>' +
    '<article class="card"><h2>What drove the overspend</h2><p>' +
    (overRows.length
      ? 'In ' + esc(m.label) + ' the household spent more than planned on <strong>' + overRows.map(r => esc(r.label) + ' (+' + money(r.actual - r.budget) + ')').join(', ') + '</strong>. ' +
        'Groceries ran over because of the pantry stock-up on 25 November ($206.60); dining out because of Daniel’s birthday dinner ($72.35); transport because the monthly car-insurance payment ($186) and the oil change ($128) both landed in November. ' +
        'The plan for December keeps groceries at $900 and dining at $380, and the “left to budget” cushion absorbs the difference — nothing was borrowed.'
      : 'Nothing ran over budget in ' + esc(m.label) + '.') +
    '</p></article>';
}

function renderBills(st) {
  const paid = BILLS.filter(b => b.status === 'paid' || st.billsPaid[b.name]);
  const due = BILLS.filter(b => b.status === 'due' && !st.billsPaid[b.name])
    .sort((a, b) => parseInt(a.due, 10) - parseInt(b.due, 10));
  const dueTotal = due.reduce((a, b) => a + b.amount, 0);
  const activeSubs = SUBSCRIPTIONS.filter(x => !st.subsPaused[x.name]);
  const pausedSubs = SUBSCRIPTIONS.filter(x => st.subsPaused[x.name]);
  const subTotal = activeSubs.reduce((a, x) => a + x.amount, 0);
  const billRow = b => '<tr><td><strong>' + esc(b.name) + '</strong><br><span class="muted">' + esc(b.kind) + '</span></td>' +
    '<td>' + esc(b.due) + '</td><td class="num">' + money2(b.amount) + '</td>' +
    '<td>' + (b.status === 'paid' || st.billsPaid[b.name]
      ? '<span class="pill paid">Paid ✓</span>'
      : '<span class="pill due">Due</span> <button class="btn small" data-action="toggle-bill" data-name="' + esc(b.name) + '">Mark paid</button>') + '</td></tr>';
  const subRow = x => {
    const isActive = !st.subsPaused[x.name];
    return '<tr><td><strong>' + esc(x.name) + '</strong></td><td>Renews ' + esc(x.renews) + '</td><td class="num">' + money2(x.amount) + '/mo</td>' +
    '<td>' + (isActive
      ? '<span class="pill paid">Active</span> <button class="btn small ghost" data-action="toggle-sub" data-name="' + esc(x.name) + '">Pause</button>'
      : '<span class="pill paused">Paused</span> <button class="btn small" data-action="toggle-sub" data-name="' + esc(x.name) + '">Resume</button>') + '</td></tr>';
  };
  return '<section class="page-head"><h1>Bills &amp; subscriptions</h1>' +
    '<p class="lede">Everything the household owes in November, and when. <strong>' + money(dueTotal) + '</strong> is still due before the month ends; ' +
    'subscriptions cost <strong>' + money2(subTotal) + ' a month</strong>' + (pausedSubs.length ? ' (' + pausedSubs.length + ' paused, saving ' + money2(pausedSubs.reduce((a, x) => a + x.amount, 0)) + '/mo)' : '') + '. ' +
    'Figures on this page are for November 2026 — the month picker above applies to Dashboard, Income and Spending. The gym membership appears under subscriptions, not twice.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Still due', money(dueTotal), due.length + ' bill' + (due.length === 1 ? '' : 's') + ' open', due.length ? 'warn' : 'good') +
    kpi('Paid this month', money(paid.reduce((a, b) => a + b.amount, 0)), paid.length + ' of ' + BILLS.length + ' bills') +
    kpi('Subscriptions', money2(subTotal) + '/mo', activeSubs.length + ' active · ' + pausedSubs.length + ' paused') +
    kpi('Next due', due.length ? esc(due[0].name.split(' — ')[0]) : 'Nothing', due.length ? money2(due[0].amount) + ' · ' + esc(due[0].due) : 'all settled') +
    '</div>' +
    '<div class="grid-2"><article class="card"><h2>November bills</h2>' +
    '<table class="tbl"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' +
    BILLS.map(billRow).join('') + '</tbody></table>' +
    '<p class="card-foot">Marking a bill paid updates the totals above at once. The mortgage, car loan and insurance are direct debits; the rest are paid by hand.</p></article>' +
    '<article class="card"><h2>Subscriptions</h2>' +
    '<table class="tbl"><thead><tr><th>Service</th><th>Renews</th><th class="num">Cost</th><th>Status</th></tr></thead><tbody>' +
    SUBSCRIPTIONS.map(subRow).join('') + '</tbody></table>' +
    '<p class="card-foot">Pausing a subscription takes it out of the monthly total immediately — the money stays in the household account. ' +
    'The family reviews this list together on the first Sunday of each month and cancels anything nobody used.</p></article></div>' +
    '<article class="card"><h2>How bills are organised</h2><p>One current account pays everything. Paydays are the 25th and 28th, so bills are spread across the month on purpose: the mortgage on the 1st, utilities mid-month, the car loan and phones at the end. ' +
    'A standing order moves the savings the day after each payday, so the household never has to decide whether to save — it already happened. The emergency fund would cover ' +
    Math.round(GOALS[0].saved / (spentTotal(monthById('2026-11')) - BUDGET[0]) * 10) / 10 + ' months of non-housing spending if income stopped tomorrow.</p></article>';
}

function renderSavings(st) {
  const totalSaved = GOALS.reduce((a, g) => a + g.saved + (st.goalAdded[g.id] || 0), 0);
  const totalTarget = GOALS.reduce((a, g) => a + g.target, 0);
  const monthly = GOALS.reduce((a, g) => a + g.monthly, 0);
  return '<section class="page-head"><h1>Savings goals</h1>' +
    '<p class="lede">Four goals, <strong>' + money(totalSaved) + '</strong> saved toward <strong>' + money(totalTarget) + '</strong> in total. ' +
    'The household puts aside <strong>' + money(monthly) + ' a month</strong> automatically, the day after each payday. ' +
    'Figures on this page are current for November 2026 — the month picker above applies to Dashboard, Income and Spending.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Saved so far', money(totalSaved), Math.round(totalSaved / totalTarget * 100) + '% of all goals', 'good') +
    kpi('Monthly saving', money(monthly), 'automatic, after payday') +
    kpi('Emergency fund', money(GOALS[0].saved + (st.goalAdded.emergency || 0)), Math.round(goalProgress(GOALS[0], st.goalAdded.emergency || 0).pctDone) + '% of ' + money(GOALS[0].target), 'good') +
    kpi('Next finish', 'Holiday — ' + (function () { const p = goalProgress(GOALS[1], st.goalAdded.holiday || 0); return p.monthsLeft + ' months'; })(), 'at $400 a month') +
    '</div>' +
    '<div class="grid-2">' +
    GOALS.map(g => {
      const p = goalProgress(g, st.goalAdded[g.id] || 0);
      const finish = p.monthsLeft === 0 ? 'reached ✓' : 'about ' + p.monthsLeft + ' months to go at ' + money(g.monthly) + '/mo';
      return '<article class="card goal"><div class="goal-top"><span class="goal-icon" aria-hidden="true">' + g.icon + '</span>' +
        '<div><h2>' + esc(g.name) + '</h2><p class="card-note">' + esc(g.why) + '</p></div></div>' +
        '<div class="progress" role="progressbar" aria-valuenow="' + Math.round(p.pctDone) + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(g.name) + ' progress">' +
        '<span style="width:' + p.pctDone.toFixed(1) + '%"></span></div>' +
        '<p class="big">' + money(p.saved) + ' <span class="muted">of ' + money(g.target) + ' · ' + Math.round(p.pctDone) + '%</span></p>' +
        '<p>' + finish + (st.goalAdded[g.id] ? ' · you added ' + money(st.goalAdded[g.id]) + ' just now' : '') + '</p>' +
        '<button class="btn" data-action="add-goal" data-id="' + g.id + '">Add $100 now</button></article>';
    }).join('') + '</div>' +
    '<article class="card"><h2>The rule behind the goals</h2><p>Save first, spend what is left — never the other way round. The emergency fund comes first and is never touched for holidays or treats; ' +
    'it is only for income stopping or a repair the household cannot put off. Every goal has its own account, so the money is never accidentally spent. ' +
    'When a goal is reached, its monthly amount rolls into the next goal instead of disappearing into everyday spending.</p></article>';
}

function renderDebt(st) {
  const extra = st.extraDebt || 0;
  const card = DEBTS[2];
  const base = monthsToPayoff(card.balance, card.apr, card.payment);
  const withExtra = monthsToPayoff(card.balance, card.apr, card.payment + extra);
  const monthsSaved = base.months - withExtra.months;
  const interestSaved = base.interest - withExtra.interest;
  return '<section class="page-head"><h1>Debt payoff</h1>' +
    '<p class="lede">Three debts, <strong>' + money(DEBTS.reduce((a, d) => a + d.balance, 0)) + '</strong> owed in total — almost all of it the mortgage. ' +
    'The household pays the minimum on everything, then sends every spare dollar to the highest-rate debt first: the credit card. ' +
    'Balances are current for November 2026 — the month picker above applies to Dashboard, Income and Spending.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Total owed', money(DEBTS.reduce((a, d) => a + d.balance, 0)), 'mortgage ' + money(DEBTS[0].balance)) +
    kpi('Monthly payments', money(DEBTS.reduce((a, d) => a + d.payment, 0)), 'mortgage + car + card minimum') +
    kpi('Highest rate', card.apr + '% APR', 'credit card — attacked first', 'warn') +
    kpi('Card cleared in', withExtra.months + ' months', extra > 0 ? 'with $' + extra + ' extra/mo · saves ' + money(interestSaved) : 'at the $150 minimum') +
    '</div>' +
    '<article class="card"><h2>Extra payment simulator — credit card</h2>' +
    '<p class="card-note">Move the slider to see what an extra monthly payment does to the ' + money(card.balance) + ' card balance at ' + card.apr + '% APR. The numbers come from a month-by-month payoff calculation, not a guess.</p>' +
    '<div class="slider-row"><label for="extra-slider">Extra payment: <strong id="extra-label">' + money(extra) + '/month</strong></label>' +
    '<input type="range" id="extra-slider" min="0" max="500" step="25" value="' + extra + '" data-action="debt-slider"></div>' +
    '<div class="kpi-row">' +
    kpi('Without extra', base.months + ' months', money(base.interest) + ' interest') +
    kpi('With ' + money(extra) + ' extra', withExtra.months + ' months', money(withExtra.interest) + ' interest', 'good') +
    kpi('You save', monthsSaved + ' months', money(interestSaved) + ' of interest', 'good') +
    '</div></article>' +
    '<div class="grid-3">' +
    DEBTS.map(d => {
      const m = monthsToPayoff(d.balance, d.apr, d.payment);
      return '<article class="card"><h2>' + esc(d.name) + '</h2>' +
        '<p class="big">' + money(d.balance) + ' <span class="muted">at ' + d.apr + '% APR</span></p>' +
        '<p>Minimum payment <strong>' + money(d.payment) + '/mo</strong> · cleared in about <strong>' + m.months + ' months</strong> · about <strong>' + money(m.interest) + '</strong> of interest at this pace.</p>' +
        '<p class="card-note">' + esc(d.note) + '</p></article>';
    }).join('') + '</div>' +
    '<article class="card"><h2>The payoff order</h2><p>Minimums on everything, always — a missed minimum costs more than any extra payment saves. ' +
    'Then every spare dollar goes to the credit card (22.9%), because a dollar there saves 22.9 cents a year while a dollar against the mortgage saves 6.1. ' +
    'Once the card is clear, the same dollars go to the car loan, and after that to the mortgage principal — which is why the household already pays an extra $500 a month on the mortgage.</p></article>';
}

function allTransactions(st) {
  return TRANSACTIONS.concat(st.added).slice().sort((a, b) => b.date.localeCompare(a.date));
}

function renderTransactions(st) {
  let list = allTransactions(st);
  const total = list.reduce((a, t) => a + t.amount, 0);
  if (st.txCat !== 'all') list = list.filter(t => t.cat === st.txCat);
  if (st.txQuery) {
    const q = st.txQuery.toLowerCase();
    list = list.filter(t => t.payee.toLowerCase().includes(q) || catLabel(t.cat).toLowerCase().includes(q));
  }
  if (st.txSort === 'amount-desc') list = list.slice().sort((a, b) => b.amount - a.amount);
  if (st.txSort === 'amount-asc') list = list.slice().sort((a, b) => a.amount - b.amount);
  if (st.txSort === 'date-asc') list = list.slice().sort((a, b) => a.date.localeCompare(b.date));
  const shownTotal = list.reduce((a, t) => a + t.amount, 0);
  return '<section class="page-head"><h1>Transactions</h1>' +
    '<p class="lede">Every November transaction — <strong>' + (TRANSACTIONS.length + st.added.length) + ' rows, ' + money2(total) + '</strong> in total, ' +
    'which is exactly the month’s spending. Search, filter by category, sort, or add a transaction of your own; it lands in the list and the totals at once.</p></section>' +
    '<article class="card"><div class="controls">' +
    '<label>Search <input type="search" id="tx-search" placeholder="Payee or category…" value="' + esc(st.txQuery) + '" data-action="tx-search"></label>' +
    '<label>Category <select id="tx-cat" data-action="tx-cat">' + '<option value="all">All categories</option>' +
    CATEGORIES.map(c => '<option value="' + c.id + '"' + (st.txCat === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('') + '</select></label>' +
    '<label>Sort <select id="tx-sort" data-action="tx-sort">' +
    '<option value="date-desc"' + (st.txSort === 'date-desc' ? ' selected' : '') + '>Newest first</option>' +
    '<option value="date-asc"' + (st.txSort === 'date-asc' ? ' selected' : '') + '>Oldest first</option>' +
    '<option value="amount-desc"' + (st.txSort === 'amount-desc' ? ' selected' : '') + '>Largest first</option>' +
    '<option value="amount-asc"' + (st.txSort === 'amount-asc' ? ' selected' : '') + '>Smallest first</option></select></label>' +
    '<button class="btn" data-action="export-csv">Download CSV ↓</button></div>' +
    '<p class="card-note">Showing <strong>' + list.length + '</strong> transaction' + (list.length === 1 ? '' : 's') + ' · <strong>' + money2(shownTotal) + '</strong>' +
    (st.txQuery || st.txCat !== 'all' ? ' (filtered from ' + money2(total) + ')' : '') + '.</p>' +
    '<table class="tbl"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
    (list.length ? list.map(t => '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.payee) + '</td><td><span class="swatch" style="background:' + catColor(t.cat) + '"></span> ' + esc(catLabel(t.cat)) + '</td><td class="num">' + money2(t.amount) + '</td></tr>').join('')
      : '<tr><td colspan="4">Nothing matches — try a different search or category.</td></tr>') +
    '</tbody><tfoot><tr><td colspan="3"><strong>Shown total</strong></td><td class="num"><strong>' + money2(shownTotal) + '</strong></td></tr></tfoot></table></article>' +
    '<article class="card"><h2>Add a transaction</h2>' +
    '<form id="add-tx" class="form-row"><label>Date <input type="date" name="date" value="2026-11-26" required></label>' +
    '<label>Payee <input type="text" name="payee" placeholder="e.g. GreenMart supermarket" required></label>' +
    '<label>Category <select name="cat">' + CATEGORIES.map(c => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('') + '</select></label>' +
    '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<button class="btn" type="submit">Add transaction</button></form>' +
    '<p class="card-note">Added rows are kept for this visit only; they count toward this list’s totals and the CSV download, not toward the recorded month totals on the Dashboard and Spending pages.</p></article>';
}

function renderReports(st) {
  const labels = MONTHS.map(x => x.label.slice(0, 3));
  const rates = MONTHS.map(x => Math.round(x.saved / x.income * 100));
  const avgSpent = Math.round(MONTHS.reduce((a, x) => a + spentTotal(x), 0) / MONTHS.length);
  const avgSaved = Math.round(MONTHS.reduce((a, x) => a + x.saved, 0) / MONTHS.length);
  const bestSave = MONTHS.reduce((a, x) => (x.saved / x.income > a.saved / a.income ? x : a), MONTHS[0]);
  const worstMonth = MONTHS.reduce((a, x) => (spentTotal(x) > spentTotal(a) ? x : a), MONTHS[0]);
  const nov = monthById('2026-11');
  const overCats = CATEGORIES.map((c, i) => ({ label: c.label, over: nov.cats[i] - BUDGET[i] }))
    .filter(r => r.over > 0).sort((a, b) => b.over - a.over);
  const trend = '<p class="card-note">Income (green) against category spending (terracotta), January to November 2026. Income stays above spending every month — that gap is what the month’s saving, its debt payments and the leftover come out of.</p>' +
    lineChart(
      { name: 'Income', color: '#1e4634', labels: labels, values: MONTHS.map(x => x.income) },
      { name: 'Spending', color: '#c96f4a', labels: labels, values: MONTHS.map(x => spentTotal(x)) }, 620) +
    '<p class="legend-line"><span class="swatch" style="background:#1e4634"></span> Income &nbsp; <span class="swatch" style="background:#c96f4a"></span> Spending</p>';
  const savings = '<p class="card-note">Share of income saved each month. The household’s rule is 20% or better; ten of the eleven months cleared it — July dipped to 19.7%, the summer-holiday month.</p>' +
    columnChart(rates, labels, '#2e7d5b', 620);
  return '<section class="page-head"><h1>Reports &amp; insights</h1>' +
    '<p class="lede">Eleven months of the household’s money, summed up. Average spending <strong>' + money(avgSpent) + ' a month</strong>, ' +
    'average saving <strong>' + money(avgSaved) + ' a month</strong> — a savings rate of about <strong>' + Math.round(avgSaved / (MONTHS.reduce((a, x) => a + x.income, 0) / MONTHS.length) * 100) + '%</strong>.</p></section>' +
    '<div class="kpi-row">' +
    kpi('Average spent', money(avgSpent) + '/mo', 'Jan–Nov 2026') +
    kpi('Average saved', money(avgSaved) + '/mo', Math.round(avgSaved / (MONTHS.reduce((a, x) => a + x.income, 0) / MONTHS.length) * 100) + '% of income', 'good') +
    kpi('Best saving month', esc(bestSave.label), money(bestSave.saved) + ' saved · ' + Math.round(bestSave.saved / bestSave.income * 100) + '%', 'good') +
    kpi('Heaviest spending', esc(worstMonth.label), money(spentTotal(worstMonth)) + ' spent', 'warn') +
    '</div>' +
    '<article class="card"><div class="card-head"><h2>' + (st.reportView === 'trend' ? 'Income against spending' : 'Savings rate by month') + '</h2>' +
    '<div class="seg" role="group" aria-label="Report view"><button data-action="report-view" data-view="trend" class="' + (st.reportView === 'trend' ? 'on' : '') + '">Income vs spending</button>' +
    '<button data-action="report-view" data-view="savings" class="' + (st.reportView === 'savings' ? 'on' : '') + '">Savings rate</button></div></div>' +
    (st.reportView === 'trend' ? trend : savings) + '</article>' +
    '<div class="grid-2"><article class="card"><h2>What the year says</h2><ul class="insights">' +
    '<li><strong>July was the most expensive month</strong> (' + money(spentTotal(worstMonth)) + '): summer holiday spending — groceries, dining and entertainment all peaked. The household knew it was coming and saved extra in May and June to cover it.</li>' +
    '<li><strong>September saved the most</strong> (' + money(bestSave.saved) + ', ' + Math.round(bestSave.saved / bestSave.income * 100) + '% of income): a quiet month after the holidays, with no big bills and no travel.</li>' +
    '<li><strong>Groceries are the wobbliest category.</strong> They ranged from $840 (February) to $1,010 (July) — a $170 swing — while housing never moved from $2,150. The December plan keeps groceries at $900 and accepts the wobble.</li>' +
    '<li><strong>November ran ' + money(spentTotal(nov) - budgetTotal()) + ' over plan</strong>, on ' + overCats.map(r => esc(r.label.toLowerCase()) + ' (+' + money(r.over) + ')').join(', ') + '. The cushion — $1,773 left to budget — absorbed it without touching savings.</li>' +
    '</ul></article>' +
    '<article class="card"><h2>How these figures are kept</h2><p>Every dollar is recorded in one place, on the day it is spent, under one of twelve categories. ' +
    'The budget is set once a year and reviewed every January; a category that runs over three months in a row gets its budget raised and another category’s lowered — the total never grows by accident. ' +
    'Bank statements are checked against this record on the last Sunday of each month, so nothing is missed and nothing is counted twice. ' +
    'Figures on this site are the household’s own records for January to November 2026; December is not written yet.</p>' +
    '<p class="card-note">Method: income is net pay after tax. Spending is what left the accounts. Savings are transfers to goal accounts. Debt payments and the extra mortgage principal are shown separately from spending, so the “spent” total is only what the household consumed.</p></article></div>';
}

const VIEWS = {
  '/': renderDashboard,
  '/income': renderIncome,
  '/spending': renderSpending,
  '/bills': renderBills,
  '/savings': renderSavings,
  '/debt': renderDebt,
  '/transactions': renderTransactions,
  '/reports': renderReports
};

const NAV = [
  ['/', 'Dashboard'], ['/income', 'Income'], ['/spending', 'Spending'], ['/bills', 'Bills & subscriptions'],
  ['/savings', 'Savings goals'], ['/debt', 'Debt payoff'], ['/transactions', 'Transactions'], ['/reports', 'Reports & insights']
];
