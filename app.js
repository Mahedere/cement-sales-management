'use strict';
/* ============================================================
   Adiss General Trading — Cement Sales Management (V1)
   Plain HTML/CSS/JS PWA. Data layer: single store object in
   localStorage. To move to Supabase later, replace loadStore /
   saveStore with API calls — the rest of the app only talks to
   `store` and the helper functions below.
   ============================================================ */

var CEMENT_TYPES = ['Dangote', 'Habesha', 'Derba', 'Mugher'];
var PAYMENT_METHODS = ['bank', 'telebirr', 'cheque', 'cash'];
var EXPENSE_CATEGORIES = ['cementPurchase', 'transport', 'other'];
var VAT_RATE = 0.15;
var LOW_STOCK_BAGS = 100;
var STORE_KEY = 'adiss-trading-v1';
var PREFS_KEY = 'adiss-trading-prefs';
var SESSION_KEY = 'adiss-trading-session';

/* Demo users for V1 only. Real accounts arrive with Supabase. */
var DEMO_USERS = [
  { username: 'owner', password: 'owner123', name: 'Owner' },
  { username: 'manager', password: 'manager123', name: 'Manager' }
];

/* ---------------- i18n ---------------- */
var I18N = {
  en: {
    company: 'Adiss General Trading', subtitle: 'Cement Sales Management',
    username: 'Username', password: 'Password', signIn: 'Sign In', signOut: 'Sign Out',
    demoNote: 'Demo version — data is saved on this phone only. Real shared accounts come with the database update.',
    demoLogins: 'Demo logins', wrongLogin: 'Wrong username or password.',
    goodMorning: 'Good morning', goodAfternoon: 'Good afternoon', goodEvening: 'Good evening',
    home: 'Home', sales: 'Sales', customers: 'Customers', stock: 'Stock', reports: 'Reports',
    collectedToday: 'Collected today', thisMonth: 'This month',
    customersOwe: 'Customers owe', stockLeft: 'Stock left', bags: 'bags', bag: 'bag',
    customersCount: 'customers', cementTypes: 'cement types',
    newSale: 'New Sale', addCustomer: 'Add Customer', recentSales: 'Recent sales', seeAll: 'See all',
    paid: 'PAID', partial: 'PARTIAL', credit: 'CREDIT',
    allSales: 'All sales', searchCustomer: 'Search customer…',
    noSales: 'No sales yet. Tap + New Sale to record the first one.',
    noCustomers: 'No customers yet. Tap + Add Customer.',
    customer: 'Customer', cementType: 'Cement type', pricePerBag: 'Price / bag (ETB)',
    paymentMethod: 'Payment method', paidNow: 'Paid now (ETB)', totalAmount: 'Total amount',
    remaining: 'Remaining', recordSale: 'Record Sale', cancel: 'Cancel', save: 'Save',
    bank: 'Bank Transfer', telebirr: 'Telebirr', cheque: 'Cheque', cash: 'Cash',
    typeOrPick: 'Type a name or pick a regular customer',
    fillAll: 'Please fill customer, bags and price.',
    saleRecorded: 'Sale recorded', customerAdded: 'Customer added', paymentRecorded: 'Payment recorded',
    stockAdjusted: 'Stock updated', dataReset: 'Demo data reset',
    phone: 'Phone (optional)', customerName: 'Customer name', nameRequired: 'Please enter a name.',
    bought: 'Bought', paidLabel: 'Paid', owes: 'Owes', totalBought: 'Total bought',
    recordPayment: 'Record Payment', amount: 'Amount (ETB)', date: 'Date',
    saleDetail: 'Sale details', customerSales: 'Sales', balance: 'Balance',
    payments: 'Payments', noPayments: 'No payments yet',
    stockTitle: 'Stock', stockSub: 'Bags available per cement type',
    lowStock: 'LOW STOCK', adjustStock: 'Adjust stock', addBags: 'Add bags (purchase in)',
    removeBags: 'Remove bags', quantity: 'Quantity (bags)', note: 'Note (optional)',
    reportsTitle: 'Reports', reportsSub: 'Business totals',
    totalRevenue: 'Total revenue', totalCollected: 'Total collected',
    outstanding: 'Outstanding (owed to you)', bagsSold: 'Bags sold',
    soldByType: 'Bags sold by cement type', exportCsv: 'Export sales CSV',
    collectedThisMonth: 'Collected this month', salesCount: 'Sales recorded',
    settings: 'Settings', language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark',
    resetDemo: 'Reset demo data', resetConfirm: 'Reset all data back to the demo examples?',
    signedInAs: 'Signed in as', today: 'Today', yesterday: 'Yesterday',
    notEnoughStock: 'Warning: stock will go below zero for this type.',
    overpay: 'Paid amount is more than the total — check the numbers.',
    amountRequired: 'Enter an amount greater than zero.',
    expenses: 'Expenses', expensesSub: 'Money spent buying cement and related costs',
    expensesThisMonth: 'Expenses this month', addExpense: 'Add Expense', editExpense: 'Edit Expense',
    expenseNote: 'Note (e.g. 500 bags Dangote from factory)', category: 'Category',
    cementPurchase: 'Cement purchase', transport: 'Transport', other: 'Other',
    noExpenses: 'No expenses yet. Tap + Add Expense to record the first one.',
    expenseAdded: 'Expense recorded', expenseUpdated: 'Expense updated', expenseDeleted: 'Expense deleted',
    deleteExpense: 'Delete expense', deleteExpenseConfirm: 'Delete this expense?',
    totalExpenses: 'Total expenses', expensesByDay: 'Expenses by day', records: 'records',
    exportExpensesCsv: 'Export expenses CSV', dayTotal: 'Day total',
    withVat: 'With VAT 15%', withoutVat: 'Without VAT', beforeVat: 'Before VAT',
    vatAmount: 'VAT (15%)', afterVat: 'After VAT (total)', inclVat: 'incl. VAT',
    vatNotAdded: 'VAT not added'
  },
  am: {
    company: 'አዲስ ጠቅላላ ንግድ', subtitle: 'የሲሚንቶ ሽያጭ አስተዳደር',
    username: 'የተጠቃሚ ስም', password: 'የይለፍ ቃል', signIn: 'ግባ', signOut: 'ውጣ',
    demoNote: 'የሙከራ ስሪት — መረጃው በዚህ ስልክ ላይ ብቻ ይቀመጣል። እውነተኛ የጋራ መለያዎች ከዳታቤዝ ዝመና ጋር ይመጣሉ።',
    demoLogins: 'የሙከራ መግቢያዎች', wrongLogin: 'የተጠቃሚ ስም ወይም የይለፍ ቃል ተሳስቷል።',
    goodMorning: 'እንደምን አደርክ', goodAfternoon: 'እንደምን ዋልክ', goodEvening: 'እንደምን አመሸህ',
    home: 'መነሻ', sales: 'ሽያጭ', customers: 'ደንበኞች', stock: 'ክምችት', reports: 'ሪፖርት',
    collectedToday: 'ዛሬ የተሰበሰበ', thisMonth: 'በዚህ ወር',
    customersOwe: 'ደንበኞች የሚከፍሉት', stockLeft: 'የቀረ ክምችት', bags: 'ከረጢት', bag: 'ከረጢት',
    customersCount: 'ደንበኞች', cementTypes: 'የሲሚንቶ አይነቶች',
    newSale: 'አዲስ ሽያጭ', addCustomer: 'ደንበኛ ጨምር', recentSales: 'የቅርብ ሽያጮች', seeAll: 'ሁሉንም እይ',
    paid: 'ተከፍሏል', partial: 'ከፊል', credit: 'ብድር',
    allSales: 'ሁሉም ሽያጮች', searchCustomer: 'ደንበኛ ፈልግ…',
    noSales: 'እስካሁን ሽያጭ የለም። የመጀመሪያውን ለመመዝገብ + አዲስ ሽያጭ ንካ።',
    noCustomers: 'እስካሁን ደንበኛ የለም። + ደንበኛ ጨምር ንካ።',
    customer: 'ደንበኛ', cementType: 'የሲሚንቶ አይነት', pricePerBag: 'ዋጋ / ከረጢት (ብር)',
    paymentMethod: 'የክፍያ መንገድ', paidNow: 'አሁን የተከፈለ (ብር)', totalAmount: 'ጠቅላላ መጠን',
    remaining: 'የቀረ', recordSale: 'ሽያጭ መዝግብ', cancel: 'ሰርዝ', save: 'አስቀምጥ',
    bank: 'የባንክ ዝውውር', telebirr: 'ቴሌብር', cheque: 'ቼክ', cash: 'ጥሬ ገንዘብ',
    typeOrPick: 'ስም ጻፍ ወይም ቋሚ ደንበኛ ምረጥ',
    fillAll: 'እባክህ ደንበኛ፣ ከረጢት እና ዋጋ ሙላ።',
    saleRecorded: 'ሽያጩ ተመዝግቧል', customerAdded: 'ደንበኛው ተጨምሯል', paymentRecorded: 'ክፍያው ተመዝግቧል',
    stockAdjusted: 'ክምችቱ ተዘምኗል', dataReset: 'የሙከራ መረጃ ተመልሷል',
    phone: 'ስልክ (አማራጭ)', customerName: 'የደንበኛ ስም', nameRequired: 'እባክህ ስም አስገባ።',
    bought: 'ገዝቷል', paidLabel: 'ከፍሏል', owes: 'ይከፍላል', totalBought: 'ጠቅላላ የገዛው',
    recordPayment: 'ክፍያ መዝግብ', amount: 'መጠን (ብር)', date: 'ቀን',
    saleDetail: 'የሽያጭ ዝርዝር', customerSales: 'ሽያጮች', balance: 'ቀሪ ሂሳብ',
    payments: 'ክፍያዎች', noPayments: 'እስካሁን ክፍያ የለም',
    stockTitle: 'ክምችት', stockSub: 'በእያንዳንዱ የሲሚንቶ አይነት ያለ ከረጢት',
    lowStock: 'ዝቅተኛ ክምችት', adjustStock: 'ክምችት አስተካክል', addBags: 'ከረጢት ጨምር (ግዢ)',
    removeBags: 'ከረጢት ቀንስ', quantity: 'ብዛት (ከረጢት)', note: 'ማስታወሻ (አማራጭ)',
    reportsTitle: 'ሪፖርት', reportsSub: 'የንግድ ጠቅላላዎች',
    totalRevenue: 'ጠቅላላ ገቢ', totalCollected: 'ጠቅላላ የተሰበሰበ',
    outstanding: 'ያልተከፈለ (የሚከፈልህ)', bagsSold: 'የተሸጠ ከረጢት',
    soldByType: 'በሲሚንቶ አይነት የተሸጠ ከረጢት', exportCsv: 'ሽያጮችን CSV ላክ',
    collectedThisMonth: 'በዚህ ወር የተሰበሰበ', salesCount: 'የተመዘገቡ ሽያጮች',
    settings: 'ቅንብሮች', language: 'ቋንቋ', theme: 'ገጽታ', light: 'ብርሃን', dark: 'ጨለማ',
    resetDemo: 'የሙከራ መረጃ መልስ', resetConfirm: 'ሁሉንም መረጃ ወደ ሙከራ ምሳሌዎች መመለስ?',
    signedInAs: 'የገባህበት', today: 'ዛሬ', yesterday: 'ትናንት',
    notEnoughStock: 'ማስጠንቅቂያ፦ የዚህ አይነት ክምችት ከዜሮ በታች ይወርዳል።',
    overpay: 'የተከፈለው መጠን ከጠቅላላው ይበልጣል — ቁጥሮቹን አረጋግጥ።',
    amountRequired: 'ከዜሮ በላይ መጠን አስገባ።',
    expenses: 'ወጪዎች', expensesSub: 'ሲሚንቶ ለመግዛት እና ለተያያዙ ወጪዎች የወጣ ገንዘብ',
    expensesThisMonth: 'በዚህ ወር ወጪ', addExpense: 'ወጪ ጨምር', editExpense: 'ወጪ አስተካክል',
    expenseNote: 'ማስታወሻ (ለምሳሌ 500 ከረጢት ዳንጎቴ ከፋብሪካ)', category: 'ምድብ',
    cementPurchase: 'የሲሚንቶ ግዢ', transport: 'ትራንስፖርት', other: 'ሌላ',
    noExpenses: 'እስካሁን ወጪ የለም። የመጀመሪያውን ለመመዝገብ + ወጪ ጨምር ንካ።',
    expenseAdded: 'ወጪው ተመዝግቧል', expenseUpdated: 'ወጪው ተዘምኗል', expenseDeleted: 'ወጪው ተሰርዟል',
    deleteExpense: 'ወጪ አጥፋ', deleteExpenseConfirm: 'ይህን ወጪ ማጥፋት?',
    totalExpenses: 'ጠቅላላ ወጪ', expensesByDay: 'ወጪ በቀን', records: 'መዝገቦች',
    exportExpensesCsv: 'ወጪዎችን CSV ላክ', dayTotal: 'የቀኑ ጠቅላላ',
    withVat: 'ከቫት 15% ጋር', withoutVat: 'ያለ ቫት', beforeVat: 'ከቫት በፊት',
    vatAmount: 'ቫት (15%)', afterVat: 'ከቫት በኋላ (ጠቅላላ)', inclVat: 'ቫት ተጨምሯል',
    vatNotAdded: 'ቫት አልተጨመረም'
  }
};

/* ---------------- Prefs ---------------- */
var prefs = { lang: 'en', theme: 'light' };
try {
  var savedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
  if (savedPrefs && savedPrefs.lang) prefs.lang = savedPrefs.lang;
  if (savedPrefs && savedPrefs.theme) prefs.theme = savedPrefs.theme;
} catch (e) { /* fresh prefs */ }
function savePrefs() { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); }
function t(key) { return (I18N[prefs.lang] && I18N[prefs.lang][key]) || I18N.en[key] || key; }

/* ---------------- Store (data layer) ---------------- */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function isoDate(d) {
  var y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}
function todayISO() { return isoDate(new Date()); }
function daysAgoISO(n) { var d = new Date(); d.setDate(d.getDate() - n); return isoDate(d); }

function seedStore() {
  var c1 = { id: uid(), name: 'Sunshine Construction PLC', phone: '' };
  var c2 = { id: uid(), name: 'Zamra Real Estate', phone: '' };
  var c3 = { id: uid(), name: 'Gadaa Wholesale Building Materials', phone: '' };
  var c4 = { id: uid(), name: 'Afro-Tsion Construction', phone: '' };
  function sale(customer, type, bags, price, date, payments) {
    var beforeVat = Math.round(bags * price * 100) / 100;
    return { id: uid(), customerId: customer.id, customerName: customer.name, type: type,
             bags: bags, pricePerBag: price, date: date, payments: payments,
             vatApplied: false, amountBeforeVat: beforeVat, vatAmount: 0, total: beforeVat };
  }
  return {
    customers: [c1, c2, c3, c4],
    stock: { Dangote: 520, Habesha: 340, Derba: 85, Mugher: 295 },
    sales: [
      sale(c1, 'Dangote', 200, 1180, todayISO(), [{ amount: 150000, method: 'bank', date: todayISO() }]),
      sale(c2, 'Habesha', 100, 1150, todayISO(), [{ amount: 34500, method: 'telebirr', date: todayISO() }]),
      sale(c3, 'Derba', 150, 1120, daysAgoISO(1), []),
      sale(c4, 'Mugher', 80, 1090, daysAgoISO(2), [{ amount: 87200, method: 'cheque', date: daysAgoISO(2) }]),
      sale(c1, 'Habesha', 120, 1150, daysAgoISO(4),
           [{ amount: 80000, method: 'bank', date: daysAgoISO(4) },
            { amount: 58000, method: 'bank', date: daysAgoISO(1) }]),
      sale(c2, 'Dangote', 300, 1175, daysAgoISO(6), [{ amount: 352500, method: 'bank', date: daysAgoISO(6) }])
    ],
    expenses: [
      { id: uid(), date: todayISO(), amount: 425000, category: 'cementPurchase',
        note: '500 bags Dangote from factory' },
      { id: uid(), date: daysAgoISO(1), amount: 18000, category: 'transport',
        note: 'Truck transport from Derba' },
      { id: uid(), date: daysAgoISO(3), amount: 310000, category: 'cementPurchase',
        note: '300 bags Habesha from factory' }
    ]
  };
}

var store = null;
function loadStore() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) { store = JSON.parse(raw); normalizeStore(); return; }
  } catch (e) { /* fall through to seed */ }
  store = seedStore();
  saveStore();
}
function saveStore() { localStorage.setItem(STORE_KEY, JSON.stringify(store)); }
/* Graceful migration for data saved before VAT / expenses existed. */
function normalizeStore() {
  if (!store.customers) store.customers = [];
  if (!store.sales) store.sales = [];
  if (!store.stock) store.stock = {};
  if (!store.expenses) store.expenses = [];
  store.sales.forEach(function (s) {
    var before = (typeof s.amountBeforeVat === 'number') ? s.amountBeforeVat : s.bags * s.pricePerBag;
    if (typeof s.vatApplied !== 'boolean') s.vatApplied = false;
    s.amountBeforeVat = Math.round(before * 100) / 100;
    if (typeof s.vatAmount !== 'number') s.vatAmount = s.vatApplied ? Math.round(s.amountBeforeVat * VAT_RATE * 100) / 100 : 0;
    if (typeof s.total !== 'number') s.total = Math.round((s.amountBeforeVat + s.vatAmount) * 100) / 100;
    if (!s.payments) s.payments = [];
  });
}

/* ---------------- Money helpers ---------------- */
function round2(n) { return Math.round(n * 100) / 100; }
/* bags x price = before VAT; total is after VAT when VAT is applied. */
function vatBreakdown(bags, price, vatApplied) {
  var before = round2((bags || 0) * (price || 0));
  var vat = vatApplied ? round2(before * VAT_RATE) : 0;
  return { amountBeforeVat: before, vatAmount: vat, total: round2(before + vat) };
}
function saleTotal(s) {
  if (typeof s.total === 'number') return s.total;
  return vatBreakdown(s.bags, s.pricePerBag, !!s.vatApplied).total;
}
function salePaid(s) { return s.payments.reduce(function (sum, p) { return sum + p.amount; }, 0); }
function saleBalance(s) { return saleTotal(s) - salePaid(s); }
function saleStatus(s) {
  var paid = salePaid(s), total = saleTotal(s);
  if (paid <= 0) return 'credit';
  if (paid < total) return 'partial';
  return 'paid';
}
function fmt(n) { return 'ETB ' + Math.round(n).toLocaleString('en-US'); }
function fmtNum(n) { return Math.round(n).toLocaleString('en-US'); }
function collectedBetween(fromISO, toISO) {
  var sum = 0;
  store.sales.forEach(function (s) {
    s.payments.forEach(function (p) { if (p.date >= fromISO && p.date <= toISO) sum += p.amount; });
  });
  return sum;
}
function collectedToday() { return collectedBetween(todayISO(), todayISO()); }
function collectedThisMonth() {
  var d = new Date();
  return collectedBetween(isoDate(new Date(d.getFullYear(), d.getMonth(), 1)), todayISO());
}
function totalOwed() { return store.sales.reduce(function (sum, s) { return sum + Math.max(0, saleBalance(s)); }, 0); }
function owingCustomers() {
  var ids = {};
  store.sales.forEach(function (s) { if (saleBalance(s) > 0) ids[s.customerId || s.customerName] = true; });
  return Object.keys(ids).length;
}
function totalStock() { return CEMENT_TYPES.reduce(function (sum, ty) { return sum + (store.stock[ty] || 0); }, 0); }
/* Expenses are a simple note of money out — never checked against income. */
function expensesBetween(fromISO, toISO) {
  return (store.expenses || []).filter(function (e) { return e.date >= fromISO && e.date <= toISO; });
}
function expensesThisMonth() {
  var d = new Date();
  return expensesBetween(isoDate(new Date(d.getFullYear(), d.getMonth(), 1)), todayISO());
}
function sumExpenses(list) { return list.reduce(function (sum, e) { return sum + (e.amount || 0); }, 0); }
function groupExpensesByDay(list) {
  var byDay = {};
  list.forEach(function (e) {
    if (!byDay[e.date]) byDay[e.date] = { date: e.date, count: 0, total: 0, items: [] };
    byDay[e.date].count += 1;
    byDay[e.date].total = round2(byDay[e.date].total + (e.amount || 0));
    byDay[e.date].items.push(e);
  });
  return Object.keys(byDay).sort().reverse().map(function (d) { return byDay[d]; });
}
function customerTotals(customer) {
  var bought = 0, paid = 0;
  store.sales.forEach(function (s) {
    if (s.customerId === customer.id) { bought += saleTotal(s); paid += salePaid(s); }
  });
  return { bought: bought, paid: paid, owes: bought - paid };
}
function findOrCreateCustomer(name) {
  var clean = name.trim();
  var found = null;
  store.customers.forEach(function (c) {
    if (c.name.toLowerCase() === clean.toLowerCase()) found = c;
  });
  if (!found) { found = { id: uid(), name: clean, phone: '' }; store.customers.push(found); }
  return found;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}
function initials(name) {
  var parts = name.trim().split(/\s+/);
  var out = (parts[0] || '?').charAt(0);
  if (parts.length > 1) out += parts[1].charAt(0);
  return out.toUpperCase();
}
var AVATAR_COLORS = [
  ['#ccfbf1', '#115e59'], ['#dbeafe', '#1e40af'], ['#fce7f3', '#9d174d'],
  ['#fef3c7', '#92400e'], ['#ede9fe', '#5b21b6'], ['#dcfce7', '#166534']
];
function avatarColor(name) {
  var sum = 0;
  for (var i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}
function prettyDate(iso) {
  if (iso === todayISO()) return t('today');
  if (iso === daysAgoISO(1)) return t('yesterday');
  var d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(prefs.lang === 'am' ? 'am-ET' : 'en-GB',
    { day: 'numeric', month: 'short', year: 'numeric' });
}
function greeting() {
  var h = new Date().getHours();
  if (h < 12) return t('goodMorning');
  if (h < 18) return t('goodAfternoon');
  return t('goodEvening');
}

/* ---------------- App state ---------------- */
var currentUser = null;
var currentTab = 'home';
var salesSearch = '';
var customersSearch = '';

var NAV_ICONS = {
  home: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg>',
  sales: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6"/></svg>',
  customers: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 15.3c1.6.7 2.7 2.2 3 4.7"/></svg>',
  stock: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
  expenses: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="13" rx="3"/><path d="M2.5 10h19M6 15h4"/></svg>',
  reports: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
  sun: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
};
var TABS = ['home', 'sales', 'customers', 'expenses', 'reports'];

function $(id) { return document.getElementById(id); }
function toast(msg) {
  var el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function () { el.hidden = true; }, 2400);
}

function applyPrefs() {
  document.documentElement.setAttribute('data-theme', prefs.theme);
  document.documentElement.setAttribute('lang', prefs.lang === 'am' ? 'am' : 'en');
  savePrefs();
}
function toggleLang() { prefs.lang = prefs.lang === 'en' ? 'am' : 'en'; applyPrefs(); renderAll(); }
function toggleTheme() { prefs.theme = prefs.theme === 'light' ? 'dark' : 'light'; applyPrefs(); renderAll(); }

/* ---------------- Login ---------------- */
function renderLogin() {
  $('loginCompany').textContent = t('company');
  $('loginSubtitle').textContent = t('subtitle');
  $('loginUserLabel').textContent = t('username');
  $('loginPassLabel').textContent = t('password');
  $('loginBtn').textContent = t('signIn');
  $('loginThemeBtn').innerHTML = prefs.theme === 'light' ? NAV_ICONS.moon : NAV_ICONS.sun;
  $('demoBox').innerHTML = '<b>' + esc(t('demoLogins')) + ':</b> owner / owner123 &nbsp;·&nbsp; manager / manager123<br>' + esc(t('demoNote'));
}
function doLogin(ev) {
  ev.preventDefault();
  var u = $('loginUser').value.trim().toLowerCase();
  var p = $('loginPass').value;
  var found = null;
  DEMO_USERS.forEach(function (d) { if (d.username === u && d.password === p) found = d; });
  if (!found) {
    $('loginError').textContent = t('wrongLogin');
    $('loginError').hidden = false;
    return;
  }
  currentUser = found;
  sessionStorage.setItem(SESSION_KEY, found.username);
  $('loginError').hidden = true;
  showApp();
}
function doLogout() {
  currentUser = null;
  sessionStorage.removeItem(SESSION_KEY);
  $('appView').hidden = true;
  $('loginView').hidden = false;
  renderLogin();
}
function showApp() {
  // Dismiss iOS keyboard + undo any keyboard scroll offset so the
  // dashboard money values are visible immediately, no scrolling.
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  $('loginView').hidden = true;
  $('appView').hidden = false;
  currentTab = 'home';
  renderAll();
  $('view').scrollTop = 0;
  window.scrollTo(0, 0);
}

/* ---------------- Header + nav ---------------- */
function renderHeader() {
  var title = '', sub = '';
  if (currentTab === 'home') { title = ''; }
  else if (currentTab === 'sales') { title = t('sales'); }
  else if (currentTab === 'customers') { title = t('customers'); }
  else if (currentTab === 'expenses') { title = t('expenses'); sub = t('expensesSub'); }
  else if (currentTab === 'reports') { title = t('reportsTitle'); sub = t('reportsSub'); }
  var html = '<div class="header-row"><div>' +
    '<div class="hello">' + esc(greeting()) + '</div>' +
    '<div class="brand">' + esc(t('company')) + '</div></div>' +
    '<div class="header-actions">' +
    '<button class="chip-btn" id="langBtn">EN | አማ</button>' +
    '<button class="icon-btn" id="themeBtn" aria-label="Theme">' +
      (prefs.theme === 'light' ? NAV_ICONS.moon : NAV_ICONS.sun) + '</button>' +
    '<button class="avatar" id="avatarBtn" aria-label="Settings">' +
      esc(initials(currentUser ? currentUser.name : 'A')) + '</button>' +
    '</div></div>';
  if (title) html += '<div class="page-title">' + esc(title) + '</div>';
  if (sub) html += '<p class="page-sub">' + esc(sub) + '</p>';
  $('appHeader').innerHTML = html;
  $('langBtn').addEventListener('click', toggleLang);
  $('themeBtn').addEventListener('click', toggleTheme);
  $('avatarBtn').addEventListener('click', openSettings);
}
function renderNav() {
  $('bottomNav').innerHTML = TABS.map(function (tab) {
    return '<button data-tab="' + tab + '" class="' + (currentTab === tab ? 'on' : '') + '">' +
      NAV_ICONS[tab] + '<span>' + esc(t(tab)) + '</span></button>';
  }).join('');
  Array.prototype.forEach.call($('bottomNav').querySelectorAll('button'), function (btn) {
    btn.addEventListener('click', function () { currentTab = btn.getAttribute('data-tab'); renderAll(); });
  });
}

/* ---------------- Shared bits ---------------- */
function statusPill(s) {
  var st = saleStatus(s);
  return '<span class="pill ' + st + '">' + esc(t(st)) + '</span>';
}
function saleRow(s) {
  var col = avatarColor(s.customerName);
  return '<button class="sale" data-sale="' + s.id + '">' +
    '<span class="init" style="background:' + col[0] + ';color:' + col[1] + '">' + esc(initials(s.customerName)) + '</span>' +
    '<span><span class="name">' + esc(s.customerName) + '</span>' +
    '<span class="sub" style="display:block">' + fmtNum(s.bags) + ' ' + esc(t('bags')) + ' · ' + esc(s.type) + ' · ' + esc(prettyDate(s.date)) + (s.vatApplied ? ' · ' + esc(t('inclVat')) : '') + '</span></span>' +
    '<span class="right"><span class="amt">' + fmtNum(saleTotal(s)) + '</span><br>' + statusPill(s) + '</span>' +
    '</button>';
}
function bindSaleRows(container) {
  Array.prototype.forEach.call(container.querySelectorAll('[data-sale]'), function (el) {
    el.addEventListener('click', function () { openSaleDetail(el.getAttribute('data-sale')); });
  });
}
function sortedSales() {
  return store.sales.slice().sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return 0;
  });
}

/* ---------------- Views ---------------- */
function viewHome() {
  var recent = sortedSales().slice(0, 5);
  var html =
    '<div class="hero"><small>' + esc(t('collectedToday')) + '</small>' +
    '<div class="big">' + fmt(collectedToday()) + '</div>' +
    '<div class="sub">' + esc(t('thisMonth')) + ' ' + fmt(collectedThisMonth()) + '</div></div>' +
    '<div class="kpis">' +
      '<div class="kpi"><small>' + esc(t('customersOwe')) + '</small><b>' + fmt(totalOwed()) + '</b>' +
      '<span class="tag">' + owingCustomers() + ' ' + esc(t('customersCount')) + '</span></div>' +
      '<div class="kpi"><small>' + esc(t('expensesThisMonth')) + '</small><b>' + fmt(sumExpenses(expensesThisMonth())) + '</b>' +
      '<span class="tag">' + expensesThisMonth().length + ' ' + esc(t('records')) + '</span></div>' +
    '</div>' +
    '<div class="actions">' +
      '<button class="btn primary" id="quickSale">+ ' + esc(t('newSale')) + '</button>' +
      '<button class="btn ghost" id="quickCustomer">+ ' + esc(t('addCustomer')) + '</button>' +
    '</div>' +
    '<div class="sec">' + esc(t('recentSales')) + '<button id="seeAllSales">' + esc(t('seeAll')) + '</button></div>';
  html += recent.length ? recent.map(saleRow).join('') : '<div class="empty">' + esc(t('noSales')) + '</div>';
  $('view').innerHTML = html;
  $('quickSale').addEventListener('click', openNewSale);
  $('quickCustomer').addEventListener('click', openAddCustomer);
  $('seeAllSales').addEventListener('click', function () { currentTab = 'sales'; renderAll(); });
  bindSaleRows($('view'));
}

function viewSales() {
  var q = salesSearch.toLowerCase();
  var list = sortedSales().filter(function (s) {
    return !q || s.customerName.toLowerCase().indexOf(q) !== -1 || s.type.toLowerCase().indexOf(q) !== -1;
  });
  $('view').innerHTML =
    '<input class="search" id="salesSearchInput" type="search" placeholder="' + esc(t('searchCustomer')) + '" value="' + esc(salesSearch) + '">' +
    '<div class="actions" style="margin:0 0 14px"><button class="btn primary" id="salesNewBtn">+ ' + esc(t('newSale')) + '</button></div>' +
    (list.length ? list.map(saleRow).join('') : '<div class="empty">' + esc(t('noSales')) + '</div>');
  $('salesNewBtn').addEventListener('click', openNewSale);
  $('salesSearchInput').addEventListener('input', function (e) {
    salesSearch = e.target.value;
    var pos = e.target.selectionStart;
    viewSales();
    var input = $('salesSearchInput');
    input.focus();
    try { input.setSelectionRange(pos, pos); } catch (err) { /* search inputs */ }
  });
  bindSaleRows($('view'));
}

function viewCustomers() {
  var q = customersSearch.toLowerCase();
  var list = store.customers.filter(function (c) {
    return !q || c.name.toLowerCase().indexOf(q) !== -1;
  }).sort(function (a, b) { return customerTotals(b).owes - customerTotals(a).owes; });
  var html =
    '<input class="search" id="custSearchInput" type="search" placeholder="' + esc(t('searchCustomer')) + '" value="' + esc(customersSearch) + '">' +
    '<div class="actions" style="margin:0 0 14px"><button class="btn primary" id="custAddBtn">+ ' + esc(t('addCustomer')) + '</button></div>';
  if (!list.length) html += '<div class="empty">' + esc(t('noCustomers')) + '</div>';
  html += list.map(function (c) {
    var tot = customerTotals(c);
    var col = avatarColor(c.name);
    return '<button class="sale" data-customer="' + c.id + '">' +
      '<span class="init" style="background:' + col[0] + ';color:' + col[1] + '">' + esc(initials(c.name)) + '</span>' +
      '<span><span class="name">' + esc(c.name) + '</span>' +
      '<span class="sub" style="display:block">' + esc(t('bought')) + ' ' + fmt(tot.bought) + ' · ' + esc(t('paidLabel')) + ' ' + fmt(tot.paid) + '</span></span>' +
      '<span class="right"><span class="amt" style="color:' + (tot.owes > 0 ? 'var(--danger)' : 'var(--paid-fg)') + '">' + fmt(tot.owes) + '</span>' +
      '<span class="sub" style="display:block">' + esc(t('owes')) + '</span></span></button>';
  }).join('');
  $('view').innerHTML = html;
  $('custAddBtn').addEventListener('click', openAddCustomer);
  $('custSearchInput').addEventListener('input', function (e) {
    customersSearch = e.target.value;
    var pos = e.target.selectionStart;
    viewCustomers();
    var input = $('custSearchInput');
    input.focus();
    try { input.setSelectionRange(pos, pos); } catch (err) { /* search inputs */ }
  });
  Array.prototype.forEach.call($('view').querySelectorAll('[data-customer]'), function (el) {
    el.addEventListener('click', function () { openCustomerDetail(el.getAttribute('data-customer')); });
  });
}

function viewStock() {
  var max = Math.max.apply(null, CEMENT_TYPES.map(function (ty) { return store.stock[ty] || 0; }).concat([1]));
  $('view').innerHTML = CEMENT_TYPES.map(function (ty) {
    var bags = store.stock[ty] || 0;
    var low = bags <= LOW_STOCK_BAGS;
    var pct = Math.max(2, Math.round(bags / max * 100));
    return '<div class="card"><div class="stock-row">' +
      '<span class="init" style="background:#ccfbf1;color:#115e59">' + esc(ty.charAt(0)) + '</span>' +
      '<span><span class="name" style="font-size:15px;font-weight:700">' + esc(ty) + '</span>' +
      (low ? '<span class="low" style="display:block">' + esc(t('lowStock')) + '</span>' : '') + '</span>' +
      '<span class="bags"><b>' + fmtNum(bags) + '</b> <span class="muted">' + esc(t('bags')) + '</span><br>' +
      '<button class="btn small ghost" data-adjust="' + esc(ty) + '" style="margin-top:6px">' + esc(t('adjustStock')) + '</button></span>' +
      '</div><div class="stock-bar"><i class="' + (low ? 'lowbar' : '') + '" style="width:' + pct + '%"></i></div></div>';
  }).join('');
  Array.prototype.forEach.call($('view').querySelectorAll('[data-adjust]'), function (el) {
    el.addEventListener('click', function () { openStockAdjust(el.getAttribute('data-adjust')); });
  });
}

function expenseRow(e) {
  var col = avatarColor(e.note || t(e.category));
  return '<button class="sale" data-expense="' + e.id + '">' +
    '<span class="init" style="background:' + col[0] + ';color:' + col[1] + '">' + esc((t(e.category) || '?').charAt(0)) + '</span>' +
    '<span><span class="name">' + esc(e.note || t(e.category)) + '</span>' +
    '<span class="sub" style="display:block">' + esc(t(e.category)) + ' · ' + esc(prettyDate(e.date)) + '</span></span>' +
    '<span class="right"><span class="amt">' + fmt(e.amount) + '</span></span></button>';
}
function viewExpenses() {
  var groups = groupExpensesByDay(store.expenses || []);
  var html =
    '<div class="actions" style="margin:0 0 14px"><button class="btn primary" id="expAddBtn">+ ' + esc(t('addExpense')) + '</button></div>';
  if (!groups.length) html += '<div class="empty">' + esc(t('noExpenses')) + '</div>';
  groups.forEach(function (g) {
    html += '<div class="day-head"><span>' + esc(prettyDate(g.date)) + '</span>' +
      '<span>' + esc(t('dayTotal')) + ' ' + fmt(g.total) + '</span></div>';
    html += g.items.slice().sort(function (a, b) { return 0; }).map(expenseRow).join('');
  });
  $('view').innerHTML = html;
  $('expAddBtn').addEventListener('click', function () { openExpenseForm(null); });
  Array.prototype.forEach.call($('view').querySelectorAll('[data-expense]'), function (el) {
    el.addEventListener('click', function () { openExpenseForm(el.getAttribute('data-expense')); });
  });
}

function viewReports() {
  var revenue = store.sales.reduce(function (sum, s) { return sum + saleTotal(s); }, 0);
  var collected = store.sales.reduce(function (sum, s) { return sum + salePaid(s); }, 0);
  var bagsSold = store.sales.reduce(function (sum, s) { return sum + s.bags; }, 0);
  var byType = {};
  CEMENT_TYPES.forEach(function (ty) { byType[ty] = 0; });
  store.sales.forEach(function (s) { byType[s.type] = (byType[s.type] || 0) + s.bags; });
  var maxType = Math.max.apply(null, CEMENT_TYPES.map(function (ty) { return byType[ty]; }).concat([1]));
  var expenseDayRows = groupExpensesByDay(store.expenses || []).map(function (g) {
    return '<div class="detail-row"><span>' + esc(prettyDate(g.date)) + ' · ' + g.count + ' ' + esc(t('records')) +
      '</span><b>' + fmt(g.total) + '</b></div>';
  }).join('');
  $('view').innerHTML =
    '<div class="hero"><small>' + esc(t('collectedThisMonth')) + '</small>' +
    '<div class="big">' + fmt(collectedThisMonth()) + '</div>' +
    '<div class="sub">' + esc(t('collectedToday')) + ' ' + fmt(collectedToday()) + '</div></div>' +
    '<div class="report-grid" style="margin-top:12px">' +
      '<div class="kpi"><small>' + esc(t('totalRevenue')) + '</small><b>' + fmt(revenue) + '</b></div>' +
      '<div class="kpi"><small>' + esc(t('totalCollected')) + '</small><b>' + fmt(collected) + '</b></div>' +
      '<div class="kpi"><small>' + esc(t('outstanding')) + '</small><b>' + fmt(totalOwed()) + '</b></div>' +
      '<div class="kpi"><small>' + esc(t('bagsSold')) + '</small><b>' + fmtNum(bagsSold) + ' ' + esc(t('bags')) + '</b>' +
      '<span class="tag">' + store.sales.length + ' ' + esc(t('salesCount')) + '</span></div>' +
    '</div>' +
    '<div class="sec">' + esc(t('soldByType')) + '</div>' +
    '<div class="card">' + CEMENT_TYPES.map(function (ty) {
      var pct = Math.max(2, Math.round(byType[ty] / maxType * 100));
      return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:14px">' +
        '<b>' + esc(ty) + '</b><span>' + fmtNum(byType[ty]) + ' ' + esc(t('bags')) + '</span></div>' +
        '<div class="stock-bar"><i style="width:' + pct + '%"></i></div></div>';
    }).join('') + '</div>' +
    '<div class="sec">' + esc(t('expenses')) + '</div>' +
    '<div class="report-grid">' +
      '<div class="kpi"><small>' + esc(t('totalExpenses')) + '</small><b>' + fmt(sumExpenses(store.expenses || [])) + '</b>' +
      '<span class="tag">' + (store.expenses || []).length + ' ' + esc(t('records')) + '</span></div>' +
      '<div class="kpi"><small>' + esc(t('expensesThisMonth')) + '</small><b>' + fmt(sumExpenses(expensesThisMonth())) + '</b>' +
      '<span class="tag">' + expensesThisMonth().length + ' ' + esc(t('records')) + '</span></div>' +
    '</div>' +
    '<div class="sec">' + esc(t('expensesByDay')) + '</div>' +
    '<div class="card">' + (expenseDayRows || '<div class="detail-row"><span>' + esc(t('noExpenses')) + '</span></div>') + '</div>' +
    '<button class="btn primary big" id="exportBtn" style="margin-top:6px">' + esc(t('exportCsv')) + '</button>' +
    '<button class="btn ghost big" id="exportExpBtn" style="margin-top:10px">' + esc(t('exportExpensesCsv')) + '</button>';
  $('exportBtn').addEventListener('click', exportCsv);
  $('exportExpBtn').addEventListener('click', exportExpensesCsv);
}

function exportCsv() {
  var rows = [['Date', 'Customer', 'Cement Type', 'Bags', 'Price Per Bag (ETB)', 'Before VAT (ETB)', 'VAT Applied', 'VAT Amount (ETB)', 'Total After VAT (ETB)', 'Paid (ETB)', 'Balance (ETB)', 'Status']];
  sortedSales().forEach(function (s) {
    var b = vatBreakdown(s.bags, s.pricePerBag, !!s.vatApplied);
    rows.push([s.date, s.customerName, s.type, s.bags, s.pricePerBag,
      (typeof s.amountBeforeVat === 'number' ? s.amountBeforeVat : b.amountBeforeVat),
      s.vatApplied ? 'YES' : 'NO',
      (typeof s.vatAmount === 'number' ? s.vatAmount : b.vatAmount),
      saleTotal(s), salePaid(s), saleBalance(s), saleStatus(s).toUpperCase()]);
  });
  var csv = rows.map(function (r) {
    return r.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\n');
  var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'adiss-sales-' + todayISO() + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
}

function exportExpensesCsv() {
  var rows = [['Date', 'Category', 'Note', 'Amount (ETB)']];
  (store.expenses || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (e) {
    rows.push([e.date, t(e.category), e.note || '', e.amount]);
  });
  var csv = rows.map(function (r) {
    return r.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\n');
  var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'adiss-expenses-' + todayISO() + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
}

function renderAll() {
  if (!currentUser) { renderLogin(); return; }
  renderHeader();
  renderNav();
  if (currentTab === 'home') viewHome();
  else if (currentTab === 'sales') viewSales();
  else if (currentTab === 'customers') viewCustomers();
  else if (currentTab === 'expenses') viewExpenses();
  else viewReports();
}

/* ---------------- Bottom sheet forms ---------------- */
function openSheet(html) {
  $('sheetContent').innerHTML = html;
  $('sheetBackdrop').hidden = false;
  $('sheet').scrollTop = 0;
}
function closeSheet() { $('sheetBackdrop').hidden = true; $('sheetContent').innerHTML = ''; }
function chipGroup(id, options, selected) {
  return '<div class="chips" id="' + id + '">' + options.map(function (opt) {
    return '<button type="button" class="chip' + (opt.value === selected ? ' on' : '') +
      '" data-value="' + esc(opt.value) + '">' + esc(opt.label) + '</button>';
  }).join('') + '</div>';
}
function bindChips(id, onChange) {
  var box = $(id);
  Array.prototype.forEach.call(box.querySelectorAll('.chip'), function (chip) {
    chip.addEventListener('click', function () {
      Array.prototype.forEach.call(box.querySelectorAll('.chip'), function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      if (onChange) onChange(chip.getAttribute('data-value'));
    });
  });
}
function chipValue(id) {
  var on = $(id).querySelector('.chip.on');
  return on ? on.getAttribute('data-value') : null;
}

function openNewSale() {
  var datalist = store.customers.map(function (c) {
    return '<option value="' + esc(c.name) + '"></option>';
  }).join('');
  openSheet(
    '<h2 class="sheet-title">' + esc(t('newSale')) + '</h2>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('customer')) + '</span>' +
      '<input id="nsCustomer" type="text" list="customerList" placeholder="' + esc(t('typeOrPick')) + '" autocomplete="off">' +
      '<datalist id="customerList">' + datalist + '</datalist></label></div>' +
    '<div class="form-card"><label class="lbl">' + esc(t('cementType')) + '</label>' +
      chipGroup('nsType', CEMENT_TYPES.map(function (ty) { return { value: ty, label: ty }; }), 'Dangote') + '</div>' +
    '<div class="two-col">' +
      '<div class="form-card"><label class="field"><span>' + esc(t('bags')) + '</span>' +
        '<input id="nsBags" type="number" inputmode="numeric" min="1" placeholder="200"></label></div>' +
      '<div class="form-card"><label class="field"><span>' + esc(t('pricePerBag')) + '</span>' +
        '<input id="nsPrice" type="number" inputmode="numeric" min="0" placeholder="1180"></label></div>' +
    '</div>' +
    '<div class="form-card"><label class="lbl">VAT 15%</label>' +
      chipGroup('nsVat', [
        { value: 'without', label: t('withoutVat') },
        { value: 'with', label: t('withVat') }
      ], 'without') + '</div>' +
    '<div class="form-card"><label class="lbl">' + esc(t('paymentMethod')) + '</label>' +
      chipGroup('nsMethod', PAYMENT_METHODS.map(function (m) { return { value: m, label: t(m) }; }), 'bank') + '</div>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('paidNow')) + '</span>' +
      '<input id="nsPaid" type="number" inputmode="numeric" min="0" placeholder="0"></label></div>' +
    '<div class="total-card"><div id="nsBreakdown"></div>' +
      '<small>' + esc(t('totalAmount')) + '</small>' +
      '<div class="big" id="nsTotal">ETB 0</div>' +
      '<div class="remaining" id="nsRemaining"></div></div>' +
    '<p class="error" id="nsError" hidden></p>' +
    '<div class="sheet-actions">' +
      '<button class="btn ghost" id="nsCancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" id="nsSave">' + esc(t('recordSale')) + '</button>' +
    '</div>'
  );
  function recalc() {
    var bags = parseFloat($('nsBags').value) || 0;
    var price = parseFloat($('nsPrice').value) || 0;
    var paid = parseFloat($('nsPaid').value) || 0;
    var vatApplied = chipValue('nsVat') === 'with';
    var b = vatBreakdown(bags, price, vatApplied);
    var total = b.total;
    var remaining = round2(total - paid);
    $('nsBreakdown').innerHTML = vatApplied
      ? '<div class="breakdown-row"><span>' + esc(t('beforeVat')) + '</span><b>' + fmt(b.amountBeforeVat) + '</b></div>' +
        '<div class="breakdown-row"><span>' + esc(t('vatAmount')) + '</span><b>' + fmt(b.vatAmount) + '</b></div>' +
        '<div class="breakdown-row"><span>' + esc(t('afterVat')) + '</span><b>' + fmt(b.total) + '</b></div>'
      : '<div class="breakdown-row"><span>' + esc(t('withoutVat')) + '</span><b>' + fmt(b.amountBeforeVat) + '</b></div>' +
        '<div class="breakdown-row"><span>' + esc(t('vatNotAdded')) + '</span><b>ETB 0</b></div>';
    $('nsTotal').textContent = fmt(total);
    var rem = $('nsRemaining');
    if (total > 0 && remaining > 0) {
      rem.textContent = t('remaining') + ' ' + fmt(remaining) + ' · ' + (paid > 0 ? t('partial') : t('credit'));
      rem.className = 'remaining warn';
    } else if (total > 0 && remaining === 0) {
      rem.textContent = t('paid');
      rem.className = 'remaining';
    } else if (remaining < 0) {
      rem.textContent = t('overpay');
      rem.className = 'remaining warn';
    } else {
      rem.textContent = '';
    }
  }
  ['nsBags', 'nsPrice', 'nsPaid'].forEach(function (id) {
    $(id).addEventListener('input', recalc);
  });
  bindChips('nsType');
  bindChips('nsMethod');
  bindChips('nsVat', recalc);
  recalc();
  $('nsCancel').addEventListener('click', closeSheet);
  $('nsSave').addEventListener('click', function () {
    var name = $('nsCustomer').value.trim();
    var bags = parseFloat($('nsBags').value) || 0;
    var price = parseFloat($('nsPrice').value) || 0;
    var paid = parseFloat($('nsPaid').value) || 0;
    var type = chipValue('nsType');
    var method = chipValue('nsMethod');
    var err = $('nsError');
    if (!name || bags <= 0 || price <= 0) {
      err.textContent = t('fillAll'); err.hidden = false; return;
    }
    var vatApplied = chipValue('nsVat') === 'with';
    var b = vatBreakdown(bags, price, vatApplied);
    if (paid > b.total) {
      err.textContent = t('overpay'); err.hidden = false; return;
    }
    var customer = findOrCreateCustomer(name);
    var sale = {
      id: uid(), customerId: customer.id, customerName: customer.name,
      type: type, bags: bags, pricePerBag: price, date: todayISO(),
      vatApplied: vatApplied, amountBeforeVat: b.amountBeforeVat,
      vatAmount: b.vatAmount, total: b.total,
      payments: paid > 0 ? [{ amount: paid, method: method, date: todayISO() }] : []
    };
    store.sales.push(sale);
    store.stock[type] = (store.stock[type] || 0) - bags;
    saveStore();
    closeSheet();
    currentTab = 'home';
    renderAll();
    toast(t('saleRecorded'));
  });
}

function openAddCustomer() {
  openSheet(
    '<h2 class="sheet-title">' + esc(t('addCustomer')) + '</h2>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('customerName')) + '</span>' +
      '<input id="acName" type="text" autocomplete="off"></label></div>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('phone')) + '</span>' +
      '<input id="acPhone" type="tel" autocomplete="off"></label></div>' +
    '<p class="error" id="acError" hidden></p>' +
    '<div class="sheet-actions">' +
      '<button class="btn ghost" id="acCancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" id="acSave">' + esc(t('save')) + '</button>' +
    '</div>'
  );
  $('acCancel').addEventListener('click', closeSheet);
  $('acSave').addEventListener('click', function () {
    var name = $('acName').value.trim();
    if (!name) { $('acError').textContent = t('nameRequired'); $('acError').hidden = false; return; }
    var customer = findOrCreateCustomer(name);
    var phone = $('acPhone').value.trim();
    if (phone) customer.phone = phone;
    saveStore();
    closeSheet();
    currentTab = 'customers';
    renderAll();
    toast(t('customerAdded'));
  });
}

function openSaleDetail(saleId) {
  var s = null;
  store.sales.forEach(function (x) { if (x.id === saleId) s = x; });
  if (!s) return;
  var balance = saleBalance(s);
  var paymentsHtml = s.payments.length
    ? s.payments.map(function (p) {
        return '<div class="detail-row"><span>' + esc(prettyDate(p.date)) + ' · ' + esc(t(p.method)) +
          '</span><b>' + fmt(p.amount) + '</b></div>';
      }).join('')
    : '<div class="detail-row"><span>' + esc(t('noPayments')) + '</span><b>—</b></div>';
  openSheet(
    '<h2 class="sheet-title">' + esc(s.customerName) + '</h2>' +
    '<div class="form-card">' +
      '<div class="detail-row"><span>' + esc(t('date')) + '</span><b>' + esc(prettyDate(s.date)) + '</b></div>' +
      '<div class="detail-row"><span>' + esc(t('cementType')) + '</span><b>' + esc(s.type) + '</b></div>' +
      '<div class="detail-row"><span>' + esc(t('bags')) + '</span><b>' + fmtNum(s.bags) + ' × ' + fmt(s.pricePerBag) + '</b></div>' +
      (s.vatApplied
        ? '<div class="detail-row"><span>' + esc(t('beforeVat')) + '</span><b>' + fmt(s.amountBeforeVat) + '</b></div>' +
          '<div class="detail-row"><span>' + esc(t('vatAmount')) + '</span><b>' + fmt(s.vatAmount) + '</b></div>' +
          '<div class="detail-row"><span>' + esc(t('afterVat')) + '</span><b>' + fmt(saleTotal(s)) + '</b></div>'
        : '<div class="detail-row"><span>' + esc(t('withoutVat')) + '</span><b>' + fmt(saleTotal(s)) + '</b></div>') +
      '<div class="detail-row"><span>' + esc(t('paidLabel')) + '</span><b>' + fmt(salePaid(s)) + '</b></div>' +
      '<div class="detail-row"><span>' + esc(t('balance')) + '</span><b>' + fmt(balance) + ' ' + statusPill(s) + '</b></div>' +
    '</div>' +
    '<div class="sec" style="margin-top:6px">' + esc(t('payments')) + '</div>' +
    '<div class="form-card">' + paymentsHtml + '</div>' +
    (balance > 0
      ? '<button class="btn primary big" id="sdPayBtn">' + esc(t('recordPayment')) + '</button>'
      : '') +
    '<div class="sheet-actions"><button class="btn ghost" id="sdClose">' + esc(t('cancel')) + '</button></div>'
  );
  $('sdClose').addEventListener('click', closeSheet);
  if (balance > 0) {
    $('sdPayBtn').addEventListener('click', function () { openRecordPayment(s.id); });
  }
}

function openRecordPayment(saleId) {
  var s = null;
  store.sales.forEach(function (x) { if (x.id === saleId) s = x; });
  if (!s) return;
  openSheet(
    '<h2 class="sheet-title">' + esc(t('recordPayment')) + '</h2>' +
    '<p class="muted" style="margin:-6px 2px 16px">' + esc(s.customerName) + ' · ' +
      esc(t('balance')) + ' ' + fmt(saleBalance(s)) + '</p>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('amount')) + '</span>' +
      '<input id="rpAmount" type="number" inputmode="numeric" min="0" value="' + saleBalance(s) + '"></label></div>' +
    '<div class="form-card"><label class="lbl">' + esc(t('paymentMethod')) + '</label>' +
      chipGroup('rpMethod', PAYMENT_METHODS.map(function (m) { return { value: m, label: t(m) }; }), 'bank') + '</div>' +
    '<p class="error" id="rpError" hidden></p>' +
    '<div class="sheet-actions">' +
      '<button class="btn ghost" id="rpCancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" id="rpSave">' + esc(t('save')) + '</button>' +
    '</div>'
  );
  bindChips('rpMethod');
  $('rpCancel').addEventListener('click', function () { openSaleDetail(saleId); });
  $('rpSave').addEventListener('click', function () {
    var amount = parseFloat($('rpAmount').value) || 0;
    if (amount <= 0) { $('rpError').textContent = t('amountRequired'); $('rpError').hidden = false; return; }
    if (amount > saleBalance(s)) { $('rpError').textContent = t('overpay'); $('rpError').hidden = false; return; }
    s.payments.push({ amount: amount, method: chipValue('rpMethod'), date: todayISO() });
    saveStore();
    closeSheet();
    renderAll();
    toast(t('paymentRecorded'));
  });
}

function openCustomerDetail(customerId) {
  var c = null;
  store.customers.forEach(function (x) { if (x.id === customerId) c = x; });
  if (!c) return;
  var tot = customerTotals(c);
  var sales = sortedSales().filter(function (s) { return s.customerId === c.id; });
  openSheet(
    '<h2 class="sheet-title">' + esc(c.name) + '</h2>' +
    (c.phone ? '<p class="muted" style="margin:-8px 2px 14px">' + esc(c.phone) + '</p>' : '') +
    '<div class="kpis" style="margin:0 0 6px">' +
      '<div class="kpi"><small>' + esc(t('totalBought')) + '</small><b>' + fmt(tot.bought) + '</b></div>' +
      '<div class="kpi"><small>' + esc(t('paidLabel')) + '</small><b>' + fmt(tot.paid) + '</b></div>' +
      '<div class="kpi"><small>' + esc(t('owes')) + '</small><b style="color:' +
        (tot.owes > 0 ? 'var(--danger)' : 'var(--paid-fg)') + '">' + fmt(tot.owes) + '</b></div>' +
    '</div>' +
    '<div class="sec">' + esc(t('customerSales')) + '</div>' +
    (sales.length ? sales.map(saleRow).join('') : '<div class="empty">' + esc(t('noSales')) + '</div>') +
    '<div class="sheet-actions"><button class="btn ghost" id="cdClose">' + esc(t('cancel')) + '</button></div>'
  );
  $('cdClose').addEventListener('click', closeSheet);
  bindSaleRows($('sheetContent'));
}

function openStockAdjust(type) {
  openSheet(
    '<h2 class="sheet-title">' + esc(type) + ' — ' + esc(t('adjustStock')) + '</h2>' +
    '<p class="muted" style="margin:-6px 2px 16px">' + esc(t('stockLeft')) + ': ' +
      fmtNum(store.stock[type] || 0) + ' ' + esc(t('bags')) + '</p>' +
    '<div class="form-card"><label class="lbl">' + esc(t('adjustStock')) + '</label>' +
      chipGroup('saMode', [
        { value: 'add', label: t('addBags') },
        { value: 'remove', label: t('removeBags') }
      ], 'add') + '</div>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('quantity')) + '</span>' +
      '<input id="saQty" type="number" inputmode="numeric" min="1" placeholder="500"></label></div>' +
    '<p class="error" id="saError" hidden></p>' +
    '<div class="sheet-actions">' +
      '<button class="btn ghost" id="saCancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" id="saSave">' + esc(t('save')) + '</button>' +
    '</div>'
  );
  bindChips('saMode');
  $('saCancel').addEventListener('click', closeSheet);
  $('saSave').addEventListener('click', function () {
    var qty = parseFloat($('saQty').value) || 0;
    if (qty <= 0) { $('saError').textContent = t('amountRequired'); $('saError').hidden = false; return; }
    if (chipValue('saMode') === 'add') store.stock[type] = (store.stock[type] || 0) + qty;
    else store.stock[type] = (store.stock[type] || 0) - qty;
    saveStore();
    closeSheet();
    renderAll();
    toast(t('stockAdjusted'));
  });
}

function openExpenseForm(expenseId) {
  var existing = null;
  (store.expenses || []).forEach(function (e) { if (e.id === expenseId) existing = e; });
  openSheet(
    '<h2 class="sheet-title">' + esc(existing ? t('editExpense') : t('addExpense')) + '</h2>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('amount')) + '</span>' +
      '<input id="exAmount" type="number" inputmode="numeric" min="0" placeholder="425000" value="' +
      (existing ? existing.amount : '') + '"></label></div>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('date')) + '</span>' +
      '<input id="exDate" type="date" value="' + (existing ? existing.date : todayISO()) + '"></label></div>' +
    '<div class="form-card"><label class="lbl">' + esc(t('category')) + '</label>' +
      chipGroup('exCategory', EXPENSE_CATEGORIES.map(function (c) { return { value: c, label: t(c) }; }),
        existing ? existing.category : 'cementPurchase') + '</div>' +
    '<div class="form-card"><label class="field"><span>' + esc(t('note')) + '</span>' +
      '<input id="exNote" type="text" autocomplete="off" placeholder="' + esc(t('expenseNote')) + '" value="' +
      (existing ? esc(existing.note || '') : '') + '"></label></div>' +
    '<p class="error" id="exError" hidden></p>' +
    (existing ? '<button class="btn danger-ghost big" id="exDelete" style="margin-bottom:4px">' + esc(t('deleteExpense')) + '</button>' : '') +
    '<div class="sheet-actions">' +
      '<button class="btn ghost" id="exCancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn primary" id="exSave">' + esc(t('save')) + '</button>' +
    '</div>'
  );
  bindChips('exCategory');
  $('exCancel').addEventListener('click', closeSheet);
  if (existing) {
    $('exDelete').addEventListener('click', function () {
      if (!window.confirm(t('deleteExpenseConfirm'))) return;
      store.expenses = store.expenses.filter(function (e) { return e.id !== existing.id; });
      saveStore();
      closeSheet();
      renderAll();
      toast(t('expenseDeleted'));
    });
  }
  $('exSave').addEventListener('click', function () {
    var amount = parseFloat($('exAmount').value) || 0;
    if (amount <= 0) { $('exError').textContent = t('amountRequired'); $('exError').hidden = false; return; }
    var data = {
      amount: round2(amount),
      date: $('exDate').value || todayISO(),
      category: chipValue('exCategory') || 'other',
      note: $('exNote').value.trim()
    };
    if (existing) {
      existing.amount = data.amount; existing.date = data.date;
      existing.category = data.category; existing.note = data.note;
    } else {
      data.id = uid();
      if (!store.expenses) store.expenses = [];
      store.expenses.push(data);
    }
    saveStore();
    closeSheet();
    currentTab = 'expenses';
    renderAll();
    toast(existing ? t('expenseUpdated') : t('expenseAdded'));
  });
}

function openSettings() {
  openSheet(
    '<h2 class="sheet-title">' + esc(t('settings')) + '</h2>' +
    '<div class="form-card">' +
      '<div class="settings-row"><span>' + esc(t('signedInAs')) + '</span><b>' +
        esc(currentUser ? currentUser.name + ' (' + currentUser.username + ')' : '') + '</b></div>' +
      '<div class="settings-row"><span>' + esc(t('language')) + '</span>' +
        '<button class="chip-btn" id="setLangBtn">' + (prefs.lang === 'en' ? 'English' : 'አማርኛ') + ' · EN | አማ</button></div>' +
      '<div class="settings-row"><span>' + esc(t('theme')) + '</span>' +
        '<button class="chip-btn" id="setThemeBtn">' + esc(prefs.theme === 'light' ? t('light') : t('dark')) + '</button></div>' +
    '</div>' +
    '<p class="muted" style="font-size:13px;line-height:1.55;margin:4px 2px 16px">' + esc(t('demoNote')) + '</p>' +
    '<button class="btn danger-ghost big" id="setResetBtn" style="margin-bottom:12px">' + esc(t('resetDemo')) + '</button>' +
    '<button class="btn primary big" id="setLogoutBtn">' + esc(t('signOut')) + '</button>' +
    '<div class="sheet-actions"><button class="btn ghost" id="setClose">' + esc(t('cancel')) + '</button></div>'
  );
  $('setClose').addEventListener('click', closeSheet);
  $('setLangBtn').addEventListener('click', function () { toggleLang(); openSettings(); });
  $('setThemeBtn').addEventListener('click', function () { toggleTheme(); openSettings(); });
  $('setLogoutBtn').addEventListener('click', function () { closeSheet(); doLogout(); });
  $('setResetBtn').addEventListener('click', function () {
    if (!window.confirm(t('resetConfirm'))) return;
    store = seedStore();
    saveStore();
    closeSheet();
    renderAll();
    toast(t('dataReset'));
  });
}

/* ---------------- Init ---------------- */
function init() {
  loadStore();
  applyPrefs();
  $('loginForm').addEventListener('submit', doLogin);
  $('loginLangBtn').addEventListener('click', toggleLang);
  $('loginThemeBtn').addEventListener('click', toggleTheme);
  $('sheetBackdrop').addEventListener('click', function (e) {
    if (e.target === $('sheetBackdrop')) closeSheet();
  });
  var savedUser = sessionStorage.getItem(SESSION_KEY);
  if (savedUser) {
    DEMO_USERS.forEach(function (d) { if (d.username === savedUser) currentUser = d; });
  }
  if (currentUser) showApp();
  else { $('loginView').hidden = false; renderLogin(); }
  if ('serviceWorker' in navigator) {
    // Force-update path: bypass HTTP cache for sw.js, check for a new
    // version on every launch, and reload once when it takes control so
    // a stale cached shell can never persist on the phone.
    var hadController = !!navigator.serviceWorker.controller;
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController && !reloaded) { reloaded = true; window.location.reload(); }
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then(function (reg) { if (reg.update) reg.update(); })
      .catch(function () { /* offline cache optional */ });
  }
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { vatBreakdown: vatBreakdown, groupExpensesByDay: groupExpensesByDay,
                     sumExpenses: sumExpenses, round2: round2, VAT_RATE: VAT_RATE };
}
