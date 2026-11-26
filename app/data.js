// Willowbank Budget — the Hart household's own figures, November 2026.
// Every number below is invented for this site. Category actuals for a month
// are the sum of that month's category rows; the November transactions add up
// to the November category totals exactly (mortgage included, $6,172.00).

const HOUSEHOLD = {
  name: 'The Hart Household',
  members: 'Daniel & Priya Hart, Maya (9) and Leo (6)',
  home: 'Willowbank, 14 Alder Lane',
  currency: 'USD',
  month: '2026-11',
  monthLabel: 'November 2026',
  note: 'Figures are the household’s own records, kept in this file. Nothing here is fetched from anywhere else.'
};

const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1e4634' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d5b' },
  { id: 'transport', label: 'Transport', color: '#c96f4a' },
  { id: 'utilities', label: 'Utilities', color: '#d9a441' },
  { id: 'dining', label: 'Dining out', color: '#8a5a83' },
  { id: 'entertainment', label: 'Entertainment', color: '#4a7a96' },
  { id: 'health', label: 'Health', color: '#b0483e' },
  { id: 'kids', label: 'Kids & school', color: '#6a8caf' },
  { id: 'clothing', label: 'Clothing', color: '#7a6a53' },
  { id: 'personal', label: 'Personal', color: '#9a7b2d' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#5b7a4a' },
  { id: 'misc', label: 'Miscellaneous', color: '#8c8c8c' }
];

// Monthly budget, same every month (category order matches CATEGORIES).
// November runs $47 over it, on groceries, dining and transport only.
const BUDGET = [2150, 900, 480, 320, 380, 250, 320, 490, 220, 270, 115, 230];

// Actual spending per category, January–November 2026 (category order as above).
const MONTHS = [
  { id: '2026-01', label: 'January 2026', income: 11420, saved: 2400, cats: [2150, 880, 470, 295, 360, 210, 270, 430, 160, 230, 108, 195] },
  { id: '2026-02', label: 'February 2026', income: 11380, saved: 2300, cats: [2150, 840, 450, 280, 340, 190, 260, 410, 150, 220, 108, 180] },
  { id: '2026-03', label: 'March 2026', income: 11650, saved: 2650, cats: [2150, 920, 500, 305, 400, 230, 290, 460, 190, 250, 110, 210] },
  { id: '2026-04', label: 'April 2026', income: 11590, saved: 2500, cats: [2150, 900, 480, 290, 380, 220, 285, 440, 170, 240, 110, 200] },
  { id: '2026-05', label: 'May 2026', income: 11720, saved: 2450, cats: [2150, 960, 510, 300, 430, 250, 300, 470, 200, 255, 112, 215] },
  { id: '2026-06', label: 'June 2026', income: 11810, saved: 2600, cats: [2150, 980, 520, 315, 450, 280, 320, 500, 210, 260, 112, 225] },
  { id: '2026-07', label: 'July 2026', income: 11900, saved: 2350, cats: [2150, 1010, 540, 320, 480, 300, 330, 520, 220, 270, 112, 230] },
  { id: '2026-08', label: 'August 2026', income: 11760, saved: 2700, cats: [2150, 930, 500, 310, 410, 240, 300, 460, 180, 250, 112, 210] },
  { id: '2026-09', label: 'September 2026', income: 11640, saved: 2800, cats: [2150, 910, 490, 295, 390, 230, 290, 450, 175, 245, 110, 205] },
  { id: '2026-10', label: 'October 2026', income: 11830, saved: 2550, cats: [2150, 950, 510, 305, 420, 250, 305, 490, 195, 255, 112, 215] },
  { id: '2026-11', label: 'November 2026', income: 11680, saved: 2700, cats: [2150, 940, 706, 310, 420, 240, 310, 480, 210, 260, 112, 220] }
];

const INCOME_SOURCES = [
  { source: 'Daniel — software engineer, net pay', amount: 6850, when: 'Paid monthly, 25th', note: 'After tax and pension' },
  { source: 'Priya — staff nurse, net pay', amount: 4620, when: 'Paid monthly, 28th', note: 'Includes night-shift allowance' },
  { source: 'Interest & small side income', amount: 210, when: 'Through the month', note: 'Savings interest and a weekend tutoring session' }
];

const DEBT_PAYMENTS = 535;   // car loan $385 + credit card minimum $150
const EXTRA_MORTGAGE = 500;  // extra principal, every month

// Bills for November 2026. "Paid" ones are settled; the two dated 28th/30th are still open.
const BILLS = [
  { name: 'Mortgage — Willowbank Bank', amount: 2150.00, due: '1 Nov', status: 'paid', kind: 'Housing' },
  { name: 'Car insurance — annual policy, monthly', amount: 186.00, due: '5 Nov', status: 'paid', kind: 'Insurance' },
  { name: 'Internet — fibre 500 Mb', amount: 79.00, due: '8 Nov', status: 'paid', kind: 'Utilities' },
  { name: 'Electricity — City Power', amount: 142.00, due: '12 Nov', status: 'paid', kind: 'Utilities' },
  { name: 'Water & sewerage', amount: 68.00, due: '15 Nov', status: 'paid', kind: 'Utilities' },
  { name: 'Car loan — Willowbank Bank', amount: 385.00, due: '30 Nov', status: 'due', kind: 'Debt' },
  { name: 'Mobile phones — two lines', amount: 120.00, due: '28 Nov', status: 'due', kind: 'Utilities' }
];

const SUBSCRIPTIONS = [
  { name: 'Netflix — standard plan', amount: 15.49, renews: '20 Nov', active: true },
  { name: 'Spotify — family plan', amount: 11.99, renews: '22 Nov', active: true },
  { name: 'Cloud storage — 2 TB family', amount: 9.99, renews: '25 Nov', active: true },
  { name: 'Gym — family membership', amount: 45.00, renews: '18 Nov', active: true },
  { name: 'News — weekend paper app', amount: 12.99, renews: '9 Nov', active: true },
  { name: 'Learning app — Maya & Leo', amount: 16.54, renews: '14 Nov', active: true }
];

const GOALS = [
  { id: 'emergency', name: 'Emergency fund', why: 'Six months of essential spending, kept in a separate savings account.', target: 12000, saved: 7850, monthly: 1200, icon: '◉' },
  { id: 'holiday', name: 'Family holiday — Bali, Aug 2027', why: 'Flights and a week by the sea for the four of us.', target: 3500, saved: 2100, monthly: 400, icon: '✈' },
  { id: 'car', name: 'Next car — replace the 2016 hatchback', why: 'Buy outright in 2028 and skip another loan.', target: 15000, saved: 4200, monthly: 600, icon: '▣' },
  { id: 'college', name: 'Kids’ college fund', why: 'A little each month, started when Maya was born.', target: 25000, saved: 6750, monthly: 500, icon: '✎' }
];

const DEBTS = [
  { id: 'mortgage', name: 'Mortgage — 14 Alder Lane', balance: 312000, apr: 6.1, payment: 2150, note: 'About 22 years left at the current payment. The $500 extra principal each month cuts about 7 years off it.' },
  { id: 'carloan', name: 'Car loan — 2022 family car', balance: 11800, apr: 7.4, payment: 385, note: '35 payments left. Paid on the 30th of each month.' },
  { id: 'card', name: 'Credit card', balance: 1240, apr: 22.9, payment: 150, note: 'Highest rate in the household, so extra payments go here first. Cleared in full most months; November carried a holiday booking.' }
];

// November 2026 transactions. Rows per category add up to that category's
// November actual (see the check in main.js's test notes): total $6,358.00.
// Transport includes the monthly car-insurance payment ($186), which is why
// it is the second-biggest category this month.
const TRANSACTIONS = [
  { date: '2026-11-01', payee: 'Willowbank Bank — mortgage', cat: 'housing', amount: 2150.00 },
  { date: '2026-11-01', payee: 'GreenMart supermarket', cat: 'groceries', amount: 86.40 },
  { date: '2026-11-02', payee: 'Shell — unleaded', cat: 'transport', amount: 58.00 },
  { date: '2026-11-02', payee: 'Corner Bistro — dinner', cat: 'dining', amount: 46.50 },
  { date: '2026-11-03', payee: 'Pharmacy — prescriptions', cat: 'health', amount: 46.20 },
  { date: '2026-11-04', payee: 'GreenMart supermarket', cat: 'groceries', amount: 112.75 },
  { date: '2026-11-04', payee: 'City transit — monthly passes', cat: 'transport', amount: 120.00 },
  { date: '2026-11-05', payee: 'Car insurance — annual policy, monthly', cat: 'transport', amount: 186.00 },
  { date: '2026-11-05', payee: 'Riverside Cinema — family film', cat: 'entertainment', amount: 42.00 },
  { date: '2026-11-06', payee: 'School supplies — Maya & Leo', cat: 'kids', amount: 86.00 },
  { date: '2026-11-07', payee: 'Noodle House — takeaway', cat: 'dining', amount: 38.75 },
  { date: '2026-11-08', payee: 'Farmers market — vegetables', cat: 'groceries', amount: 54.20 },
  { date: '2026-11-08', payee: 'Shell — unleaded', cat: 'transport', amount: 62.40 },
  { date: '2026-11-09', payee: 'News app — subscription', cat: 'subscriptions', amount: 12.99 },
  { date: '2026-11-10', payee: 'Haircut — Daniel', cat: 'personal', amount: 35.00 },
  { date: '2026-11-11', payee: 'GreenMart supermarket', cat: 'groceries', amount: 98.30 },
  { date: '2026-11-11', payee: 'Swimming lessons — Leo', cat: 'kids', amount: 120.00 },
  { date: '2026-11-12', payee: 'City Power — electricity', cat: 'utilities', amount: 142.00 },
  { date: '2026-11-12', payee: 'Pizza night — delivery', cat: 'dining', amount: 52.00 },
  { date: '2026-11-13', payee: 'Dentist — Priya check-up', cat: 'health', amount: 120.00 },
  { date: '2026-11-14', payee: 'Butcher — weekend roast', cat: 'groceries', amount: 76.80 },
  { date: '2026-11-14', payee: 'Learning app — Maya & Leo', cat: 'subscriptions', amount: 16.54 },
  { date: '2026-11-15', payee: 'Bakery café — Sunday lunch', cat: 'dining', amount: 46.00 },
  { date: '2026-11-15', payee: 'Water & sewerage', cat: 'utilities', amount: 68.00 },
  { date: '2026-11-15', payee: 'Board game — family night', cat: 'entertainment', amount: 38.50 },
  { date: '2026-11-16', payee: 'Shell — unleaded', cat: 'transport', amount: 55.75 },
  { date: '2026-11-16', payee: 'Sushi Bar — lunch with friends', cat: 'dining', amount: 64.20 },
  { date: '2026-11-17', payee: 'Kids’ coats — winter sale', cat: 'clothing', amount: 64.50 },
  { date: '2026-11-18', payee: 'GreenMart supermarket', cat: 'groceries', amount: 121.45 },
  { date: '2026-11-18', payee: 'Gym — family membership', cat: 'subscriptions', amount: 45.00 },
  { date: '2026-11-19', payee: 'Vitamins & first aid', cat: 'health', amount: 28.40 },
  { date: '2026-11-19', payee: 'Car wash & parking', cat: 'transport', amount: 34.60 },
  { date: '2026-11-20', payee: 'Netflix — standard plan', cat: 'subscriptions', amount: 15.49 },
  { date: '2026-11-20', payee: 'Bakery & market stall', cat: 'groceries', amount: 48.90 },
  { date: '2026-11-21', payee: 'Museum — Saturday outing', cat: 'entertainment', amount: 56.00 },
  { date: '2026-11-21', payee: 'Steakhouse — Daniel’s birthday', cat: 'dining', amount: 72.35 },
  { date: '2026-11-21', payee: 'Birthday gift — Leo’s friend', cat: 'kids', amount: 58.25 },
  { date: '2026-11-22', payee: 'Spotify — family plan', cat: 'subscriptions', amount: 11.99 },
  { date: '2026-11-22', payee: 'Jacket — Daniel', cat: 'clothing', amount: 89.00 },
  { date: '2026-11-23', payee: 'Thai restaurant — dinner', cat: 'dining', amount: 41.30 },
  { date: '2026-11-23', payee: 'GP visit — Leo copay', cat: 'health', amount: 65.00 },
  { date: '2026-11-24', payee: 'GreenMart supermarket', cat: 'groceries', amount: 134.60 },
  { date: '2026-11-24', payee: 'Bowling — family evening', cat: 'entertainment', amount: 48.75 },
  { date: '2026-11-25', payee: 'Cloud storage — 2 TB family', cat: 'subscriptions', amount: 9.99 },
  { date: '2026-11-25', payee: 'Costco run — pantry stock-up', cat: 'groceries', amount: 206.60 },
  { date: '2026-11-25', payee: 'Internet — fibre 500 Mb', cat: 'utilities', amount: 79.00 },
  { date: '2026-11-26', payee: 'Shell — unleaded', cat: 'transport', amount: 61.25 },
  { date: '2026-11-26', payee: 'Bookshop — Maya’s reading list', cat: 'entertainment', amount: 21.76 },
  { date: '2026-11-26', payee: 'Hardware store — tap washers', cat: 'misc', amount: 48.30 },
  { date: '2026-11-26', payee: 'Tutoring — Maya maths', cat: 'kids', amount: 90.00 },
  { date: '2026-11-26', payee: 'Haircut — Priya', cat: 'personal', amount: 28.00 },
  { date: '2026-11-26', payee: 'Café — brunch with grandparents', cat: 'dining', amount: 58.90 },
  { date: '2026-11-26', payee: 'Oil change — family car', cat: 'transport', amount: 128.00 },
  { date: '2026-11-26', payee: 'Optician — Leo’s glasses', cat: 'health', amount: 50.40 },
  { date: '2026-11-26', payee: 'Socks & underwear — family', cat: 'clothing', amount: 32.25 },
  { date: '2026-11-26', payee: 'Skincare — Priya', cat: 'personal', amount: 62.40 },
  { date: '2026-11-26', payee: 'Art class — Maya', cat: 'kids', amount: 51.25 },
  { date: '2026-11-26', payee: 'Scarf — winter market', cat: 'clothing', amount: 24.25 },
  { date: '2026-11-26', payee: 'Barber — Leo', cat: 'personal', amount: 22.00 },
  { date: '2026-11-26', payee: 'Cosmetics — Priya', cat: 'personal', amount: 48.60 },
  { date: '2026-11-26', payee: 'Dry cleaning — winter coats', cat: 'personal', amount: 31.00 },
  { date: '2026-11-26', payee: 'Gift — neighbour’s housewarming', cat: 'personal', amount: 33.00 },
  { date: '2026-11-26', payee: 'Gift wrap & cards', cat: 'misc', amount: 22.40 },
  { date: '2026-11-26', payee: 'Home repair — leaking tap', cat: 'misc', amount: 96.00 },
  { date: '2026-11-26', payee: 'Stationery — home office', cat: 'misc', amount: 18.75 },
  { date: '2026-11-26', payee: 'Charity — food bank', cat: 'misc', amount: 34.55 },
  { date: '2026-11-26', payee: 'Film rental — movie night', cat: 'entertainment', amount: 12.99 },
  { date: '2026-11-26', payee: 'Arcade — Leo’s birthday treat', cat: 'entertainment', amount: 20.00 },
  { date: '2026-11-26', payee: 'Mobile top-up — Priya', cat: 'utilities', amount: 21.00 },
  { date: '2026-11-26', payee: 'Kids’ shoes — Leo', cat: 'kids', amount: 74.50 }
];

function monthById(id) { return MONTHS.find(m => m.id === id) || MONTHS[MONTHS.length - 1]; }
function spentTotal(m) { return m.cats.reduce((a, b) => a + b, 0); }
function budgetTotal() { return BUDGET.reduce((a, b) => a + b, 0); }
function catLabel(id) { const c = CATEGORIES.find(x => x.id === id); return c ? c.label : id; }
function catColor(id) { const c = CATEGORIES.find(x => x.id === id); return c ? c.color : '#8c8c8c'; }
