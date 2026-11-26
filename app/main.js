// Willowbank Budget — router, state and control wiring. All state lives in
// memory for this visit; nothing is sent anywhere and nothing is stored.

const state = {
  month: '2026-11',
  billsPaid: {},
  subsPaused: {},
  goalAdded: {},
  extraDebt: 100,
  txCat: 'all',
  txQuery: '',
  txSort: 'date-desc',
  spendView: 'chart',
  reportView: 'trend',
  added: []
};

const viewEl = document.getElementById('view');
const monthSelect = document.getElementById('month-select');
const navEl = document.getElementById('nav');

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  const path = hash.split('?')[0];
  const render = VIEWS[path] || VIEWS['/'];
  viewEl.innerHTML = render(state);
  document.querySelectorAll('#nav a').forEach(a => {
    a.classList.toggle('on', a.getAttribute('href') === '#' + path);
  });
  const search = document.getElementById('tx-search');
  if (search) { search.focus(); search.setSelectionRange(search.value.length, search.value.length); }
  window.scrollTo(0, 0);
}

function rerender(keepFocus) {
  const active = keepFocus && document.activeElement && document.activeElement.id;
  route();
  if (active) {
    const el = document.getElementById(active);
    if (el) el.focus();
  }
}

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  route();
});

window.addEventListener('hashchange', route);

// One delegated listener for every button and select on the page.
viewEl.addEventListener('click', ev => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  if (action === 'toggle-bill') {
    state.billsPaid[btn.getAttribute('data-name')] = true;
    rerender();
  } else if (action === 'toggle-sub') {
    const name = btn.getAttribute('data-name');
    state.subsPaused[name] = !state.subsPaused[name];
    rerender();
  } else if (action === 'add-goal') {
    const id = btn.getAttribute('data-id');
    state.goalAdded[id] = (state.goalAdded[id] || 0) + 100;
    rerender();
  } else if (action === 'spend-view') {
    state.spendView = btn.getAttribute('data-view');
    rerender();
  } else if (action === 'report-view') {
    state.reportView = btn.getAttribute('data-view');
    rerender();
  } else if (action === 'export-csv') {
    downloadCsv();
  }
});

viewEl.addEventListener('input', ev => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'tx-search') {
    state.txQuery = el.value;
    rerender(true);
  } else if (action === 'debt-slider') {
    state.extraDebt = Number(el.value);
    const label = document.getElementById('extra-label');
    if (label) label.textContent = money(state.extraDebt) + '/month';
    rerender();
    const slider = document.getElementById('extra-slider');
    if (slider) slider.focus();
  }
});

viewEl.addEventListener('change', ev => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'tx-cat') { state.txCat = el.value; rerender(); }
  if (action === 'tx-sort') { state.txSort = el.value; rerender(); }
});

// Sortable spending table: click a heading to sort by that column.
viewEl.addEventListener('click', ev => {
  const th = ev.target.closest('th[data-sort]');
  if (!th) return;
  const table = th.closest('table');
  const key = th.getAttribute('data-sort');
  const col = Array.prototype.indexOf.call(th.parentNode.children, th);
  const rows = Array.prototype.slice.call(table.tBodies[0].rows);
  const num = r => parseFloat(r.cells[col].textContent.replace(/−/g, '-').replace(/[^0-9.\-]/g, '')) || 0;
  // First click: numbers sort largest first, names A to Z; later clicks flip.
  const hadDir = th.getAttribute('data-dir');
  const dir = hadDir ? (hadDir === 'asc' ? -1 : 1) : (key === 'label' ? 1 : -1);
  table.querySelectorAll('th[data-sort]').forEach(h => h.removeAttribute('data-dir'));
  th.setAttribute('data-dir', dir === 1 ? 'asc' : 'desc');
  rows.sort((a, b) => {
    if (key === 'label') return dir * a.cells[col].textContent.localeCompare(b.cells[col].textContent);
    return dir * (num(a) - num(b));
  });
  rows.forEach(r => table.tBodies[0].appendChild(r));
});

// Add-transaction form.
viewEl.addEventListener('submit', ev => {
  if (ev.target.id !== 'add-tx') return;
  ev.preventDefault();
  const f = ev.target;
  const amount = Number(f.amount.value);
  if (!f.payee.value.trim() || !(amount > 0)) return;
  state.added.push({
    date: f.date.value || '2026-11-26',
    payee: f.payee.value.trim(),
    cat: f.cat.value,
    amount: Math.round(amount * 100) / 100
  });
  state.txCat = 'all';
  state.txQuery = '';
  state.txSort = 'date-desc';
  rerender();
});

function downloadCsv() {
  const rows = [['Date', 'Payee', 'Category', 'Amount']].concat(
    allTransactions(state).map(t => [t.date, '"' + t.payee.replace(/"/g, '""') + '"', catLabel(t.cat), t.amount.toFixed(2)])
  );
  const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'willowbank-transactions-november-2026.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

route();
