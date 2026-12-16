/* Cenzio mockup: sample data and store (window.Store). Persists in localStorage "cenzio-mockup". */
(function () {
  'use strict';
  var KEY = 'cenzio-mockup';
  var listeners = [];

  function uid(prefix) { return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 10); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function startOfDay(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = new Date(d); x.setMonth(x.getMonth() + n); return x; }

  // Deterministic random, so "Reset data" always gives the same sample.
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var CATEGORIES = [
    { id: 'cat-food', name: 'Food', icon: 'shopping-cart', color: '#FF9500', budget: 2500000 },
    { id: 'cat-transport', name: 'Transport', icon: 'truck', color: '#F2C230', budget: 800000 },
    { id: 'cat-home', name: 'Home', icon: 'home-modern', color: '#5AC8FA', budget: 3500000 },
    { id: 'cat-bills', name: 'Utilities', icon: 'bolt', color: '#FFCC00', budget: 600000 },
    { id: 'cat-internet', name: 'Internet & phone', icon: 'wifi', color: '#007AFF', budget: 300000 },
    { id: 'cat-health', name: 'Health', icon: 'heart', color: '#FF2D55', budget: 500000 },
    { id: 'cat-fun', name: 'Entertainment', icon: 'film', color: '#AF52DE', budget: 600000 },
    { id: 'cat-shopping', name: 'Shopping', icon: 'credit-card', color: '#34C759', budget: 1000000 },
    { id: 'cat-education', name: 'Education', icon: 'academic-cap', color: '#5856D6', budget: 700000 },
    { id: 'cat-gifts', name: 'Gifts', icon: 'gift', color: '#FF3B30', budget: 400000 }
  ];

  // title, category, min, max (so'm), weight
  var TEMPLATES = [
    ['Korzinka groceries', 'cat-food', 120000, 420000, 6],
    ['Somsa and tea', 'cat-food', 18000, 45000, 6],
    ['Plov at Besh Qozon', 'cat-food', 60000, 140000, 3],
    ['Coffee, Bon!', 'cat-food', 28000, 42000, 5],
    ['Makro', 'cat-food', 90000, 300000, 3],
    ['Yandex Go taxi', 'cat-transport', 14000, 48000, 7],
    ['Metro card top-up', 'cat-transport', 20000, 50000, 2],
    ['Fuel, UzGasOil', 'cat-transport', 150000, 260000, 2],
    ['Electricity', 'cat-bills', 85000, 160000, 1],
    ['Gas bill', 'cat-bills', 40000, 90000, 1],
    ['Pharmacy', 'cat-health', 35000, 180000, 2],
    ['Dentist', 'cat-health', 250000, 450000, 1],
    ['Cinema, Magic City', 'cat-fun', 60000, 120000, 2],
    ['Concert ticket', 'cat-fun', 150000, 300000, 1],
    ['Uzum Market order', 'cat-shopping', 90000, 650000, 3],
    ['Clothes, Samarqand Darvoza', 'cat-shopping', 250000, 800000, 1],
    ['English course', 'cat-education', 450000, 600000, 1],
    ['Books', 'cat-education', 60000, 180000, 1],
    ['Birthday gift', 'cat-gifts', 150000, 400000, 1],
    ['Flowers', 'cat-gifts', 80000, 200000, 1]
  ];

  // Sample times are picked on a day clock (8:00-21:00). On the current day that can be later than
  // now (early morning), and a future expense is left out of "this month so far" on some screens but
  // not others. Squeeze today's times into the part of the day that has passed; right after
  // midnight, move them to yesterday at the same clock time.
  function notFuture(d, today, now) {
    if (d <= now) return d;
    var passed = now - today;
    if (passed < 20 * 60e3) return new Date(d.getTime() - 86400e3);
    var frac = (d - today) / 86400e3;
    return new Date(today.getTime() + Math.max(60e3, frac * (passed - 5 * 60e3)));
  }

  function sampleExpenses() {
    var r = rng(20261213);
    var now = new Date();
    var today = startOfDay(now);
    var out = [];
    var pool = [];
    TEMPLATES.forEach(function (t) { for (var i = 0; i < t[4]; i++) pool.push(t); });
    var n = 62;
    for (var i = 0; i < n; i++) {
      var t = pool[Math.floor(r() * pool.length)];
      var dayBack = Math.floor(Math.pow(r(), 1.15) * 88);
      var d = addDays(today, -dayBack);
      d.setHours(8 + Math.floor(r() * 13), Math.floor(r() * 60), 0, 0);
      var amount = Math.round((t[2] + r() * (t[3] - t[2])) / 1000) * 1000;
      var src = r();
      out.push({
        id: 'exp-' + (1000 + i),
        title: t[0],
        amount: amount,
        categoryId: t[1],
        date: notFuture(d, today, now).toISOString(),
        note: '',
        source: src < 0.18 ? 'voice' : (src < 0.26 ? 'receipt' : 'manual')
      });
    }
    // a few that always sit on today and yesterday so the dashboard has something
    out.push({ id: 'exp-t1', title: 'Coffee, Bon!', amount: 32000, categoryId: 'cat-food', date: notFuture(new Date(today.getTime() + 9.25 * 3600e3), today, now).toISOString(), note: '', source: 'voice' });
    out.push({ id: 'exp-t2', title: 'Yandex Go taxi', amount: 26000, categoryId: 'cat-transport', date: notFuture(new Date(today.getTime() + 8.6 * 3600e3), today, now).toISOString(), note: 'To the office', source: 'voice' });
    out.push({ id: 'exp-y1', title: 'Korzinka groceries', amount: 214000, categoryId: 'cat-food', date: new Date(addDays(today, -1).getTime() + 19.5 * 3600e3).toISOString(), note: '', source: 'receipt' });
    // monthly rent and internet from recurring
    for (var m = 0; m < 3; m++) {
      var first = new Date(today.getFullYear(), today.getMonth() - m, 1, 10, 0, 0);
      if (first <= now) {
        out.push({ id: 'exp-rent-' + m, title: 'Apartment rent', amount: 3200000, categoryId: 'cat-home', date: first.toISOString(), note: '', source: 'manual' });
        var fifth = new Date(today.getFullYear(), today.getMonth() - m, 5, 11, 0, 0);
        if (fifth <= now) out.push({ id: 'exp-net-' + m, title: 'Uzonline internet', amount: 159000, categoryId: 'cat-internet', date: fifth.toISOString(), note: '', source: 'manual' });
      }
    }
    out.sort(function (a, b) { return b.date < a.date ? -1 : 1; });
    return out;
  }

  function nextMonthDay(day) {
    var today = startOfDay(new Date());
    var d = new Date(today.getFullYear(), today.getMonth(), day);
    if (d < today) d = new Date(today.getFullYear(), today.getMonth() + 1, day);
    return d.toISOString();
  }

  function sample() {
    var today = startOfDay(new Date());
    return {
      expenses: sampleExpenses(),
      categories: clone(CATEGORIES),
      recurring: [
        { id: 'rec-rent', title: 'Apartment rent', amount: 3200000, categoryId: 'cat-home', frequency: 'monthly', nextDate: nextMonthDay(1), active: true },
        { id: 'rec-net', title: 'Uzonline internet', amount: 159000, categoryId: 'cat-internet', frequency: 'monthly', nextDate: nextMonthDay(5), active: true },
        { id: 'rec-phone', title: 'Beeline mobile plan', amount: 65000, categoryId: 'cat-internet', frequency: 'monthly', nextDate: nextMonthDay(12), active: true },
        { id: 'rec-gym', title: 'Gym membership', amount: 350000, categoryId: 'cat-health', frequency: 'monthly', nextDate: nextMonthDay(20), active: false },
        { id: 'rec-icloud', title: 'iCloud+ 200 GB', amount: 1290000, categoryId: 'cat-internet', frequency: 'yearly', nextDate: addMonths(today, 4).toISOString(), active: true }
      ],
      deleted: [
        { id: 'exp-del-1', title: 'Parking', amount: 10000, categoryId: 'cat-transport', date: addDays(today, -3).toISOString(), note: '', source: 'manual', deletedAt: addDays(today, -2).toISOString() },
        { id: 'exp-del-2', title: 'Ice cream', amount: 15000, categoryId: 'cat-food', date: addDays(today, -6).toISOString(), note: '', source: 'voice', deletedAt: addDays(today, -5).toISOString() }
      ],
      settings: {
        currency: 'UZS', monthlyBudget: 9000000, salary: 14000000, language: 'en', appearance: 'system',
        notifications: true, iCloudSync: true, faceId: false, weekStart: 'monday'
      },
      user: { name: 'Aziz Karimov', email: 'aziz.k@icloud.com', signedIn: true, photo: null },
      streak: 12, level: 4, xp: 340
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        var base = sample();
        Object.keys(base).forEach(function (k) { if (s[k] === undefined) s[k] = base[k]; });
        s.settings = Object.assign(base.settings, s.settings || {});
        s.user = Object.assign(base.user, s.user || {});
        return s;
      }
    } catch (e) { /* bad data: fall back to the sample */ }
    return sample();
  }

  var Store = { state: load() };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(Store.state)); } catch (e) { /* storage full or blocked */ }
  }
  function changed(what) {
    save();
    listeners.slice().forEach(function (fn) { try { fn(what, Store.state); } catch (e) { console.error(e); } });
  }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  function sortExpenses() { Store.state.expenses.sort(function (a, b) { return b.date < a.date ? -1 : (b.date > a.date ? 1 : 0); }); }

  Store.on = function (fn) {
    listeners.push(fn);
    return function off() { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
  };

  Store.addExpense = function (e) {
    var x = Object.assign({ id: uid('exp'), title: '', amount: 0, categoryId: Store.state.categories[0] && Store.state.categories[0].id, date: new Date().toISOString(), note: '', source: 'manual' }, e);
    if (x.date instanceof Date) x.date = x.date.toISOString();
    Store.state.expenses.push(x);
    sortExpenses();
    changed('expenses');
    return x;
  };
  Store.updateExpense = function (id, patch) {
    var i = find(Store.state.expenses, id); if (i < 0) return null;
    if (patch && patch.date instanceof Date) patch.date = patch.date.toISOString();
    Object.assign(Store.state.expenses[i], patch);
    sortExpenses();
    changed('expenses');
    return Store.state.expenses[i];
  };
  Store.deleteExpense = function (id) {
    var i = find(Store.state.expenses, id); if (i < 0) return;
    var e = Store.state.expenses.splice(i, 1)[0];
    e.deletedAt = new Date().toISOString();
    Store.state.deleted.unshift(e);
    changed('expenses');
  };
  Store.restoreExpense = function (id) {
    var i = find(Store.state.deleted, id); if (i < 0) return;
    var e = Store.state.deleted.splice(i, 1)[0];
    delete e.deletedAt;
    Store.state.expenses.push(e);
    sortExpenses();
    changed('expenses');
  };
  Store.purgeDeleted = function (id) {
    if (id === undefined) Store.state.deleted = [];
    else { var i = find(Store.state.deleted, id); if (i >= 0) Store.state.deleted.splice(i, 1); }
    changed('deleted');
  };

  Store.addRecurring = function (r) {
    var x = Object.assign({ id: uid('rec'), title: '', amount: 0, categoryId: Store.state.categories[0] && Store.state.categories[0].id, frequency: 'monthly', nextDate: new Date().toISOString(), active: true }, r);
    if (x.nextDate instanceof Date) x.nextDate = x.nextDate.toISOString();
    Store.state.recurring.push(x);
    changed('recurring');
    return x;
  };
  Store.updateRecurring = function (id, patch) {
    var i = find(Store.state.recurring, id); if (i < 0) return null;
    if (patch && patch.nextDate instanceof Date) patch.nextDate = patch.nextDate.toISOString();
    Object.assign(Store.state.recurring[i], patch);
    changed('recurring');
    return Store.state.recurring[i];
  };
  Store.deleteRecurring = function (id) {
    var i = find(Store.state.recurring, id); if (i < 0) return;
    Store.state.recurring.splice(i, 1);
    changed('recurring');
  };

  Store.addCategory = function (c) {
    var x = Object.assign({ id: uid('cat'), name: '', icon: 'tag', color: '#8E8E93', budget: 0 }, c);
    Store.state.categories.push(x);
    changed('categories');
    return x;
  };
  Store.updateCategory = function (id, p) {
    var i = find(Store.state.categories, id); if (i < 0) return null;
    Object.assign(Store.state.categories[i], p);
    changed('categories');
    return Store.state.categories[i];
  };
  Store.deleteCategory = function (id) {
    var i = find(Store.state.categories, id); if (i < 0) return;
    Store.state.categories.splice(i, 1);
    changed('categories');
  };

  Store.setSetting = function (key, value) { Store.state.settings[key] = value; changed('settings'); };
  Store.setUser = function (patch) { Object.assign(Store.state.user, patch); changed('user'); };
  Store.reset = function () { Store.state = sample(); changed('reset'); };
  Store.clearAll = function () {
    var s = Store.state;
    Store.state = {
      expenses: [], categories: clone(CATEGORIES), recurring: [], deleted: [],
      settings: s.settings, user: s.user, streak: 0, level: 1, xp: 0
    };
    changed('reset');
  };

  var OTHER = { id: 'cat-other', name: 'Other', icon: 'tag', color: '#8E8E93', budget: 0 };
  Store.cat = function (id) {
    var i = find(Store.state.categories, id);
    return i >= 0 ? Store.state.categories[i] : OTHER;
  };

  var CURRENCY = {
    UZS: { locale: 'en-US', suffix: " so'm", digits: 0 },
    USD: { locale: 'en-US', code: 'USD' }, EUR: { locale: 'de-DE', code: 'EUR' },
    RUB: { locale: 'ru-RU', code: 'RUB' }, KZT: { locale: 'kk-KZ', code: 'KZT' },
    GBP: { locale: 'en-GB', code: 'GBP' }, TRY: { locale: 'tr-TR', code: 'TRY' },
    KRW: { locale: 'ko-KR', code: 'KRW' }
  };
  var fmtCache = {};
  // Like the app's CurrencyFormatter.formatFull: "1,250,000 so'm" for UZS, locale currency style otherwise.
  Store.fmt = function (amount, currency) {
    var code = currency || Store.state.settings.currency || 'UZS';
    var spec = CURRENCY[code] || { locale: 'en-US', code: code };
    var cents = !spec.suffix && Math.round(amount) !== amount;
    var key = code + (cents ? 'c' : '');
    if (!fmtCache[key]) {
      try {
        fmtCache[key] = spec.suffix
          ? new Intl.NumberFormat(spec.locale, { maximumFractionDigits: 0 })
          : new Intl.NumberFormat(spec.locale, { style: 'currency', currency: spec.code, minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 });
      } catch (e) { fmtCache[key] = new Intl.NumberFormat('en-US'); }
    }
    return fmtCache[key].format(amount || 0) + (spec.suffix || '');
  };

  // Compact amount for charts, legends and chips: "5M so'm", "5.2M so'm", "875K so'm", "1.3B so'm".
  // One decimal at most, never a trailing ".0". Below 1,000 the full amount. opts.unit === false drops
  // the unit (chart axes only). Other currencies: Intl compact currency ("$5.2K").
  Store.fmtCompact = function (amount, opts) {
    opts = opts || {};
    var code = opts.currency || Store.state.settings.currency || 'UZS';
    var n = Number(amount) || 0, a = Math.abs(n), sign = n < 0 ? '-' : '';
    var spec = CURRENCY[code] || { locale: 'en-US', code: code };
    if (!spec.suffix) {
      try {
        return new Intl.NumberFormat(spec.locale, opts.unit === false
          ? { notation: 'compact', maximumFractionDigits: 1 }
          : { style: 'currency', currency: spec.code, notation: 'compact', maximumFractionDigits: 1 }).format(n);
      } catch (e) { /* fall through */ }
    }
    if (a < 1000) return opts.unit === false ? sign + Math.round(a) : Store.fmt(n, code);
    var steps = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']], v = 0, u = '';
    for (var i = 0; i < steps.length; i++) {
      if (a >= steps[i][0]) { v = Math.round(a / steps[i][0] * 10) / 10; u = steps[i][1];
        // 999,950 rounds to 1000K: move up a unit
        if (v >= 1000 && i > 0) { v = Math.round(a / steps[i - 1][0] * 10) / 10; u = steps[i - 1][1]; }
        break; }
    }
    var txt = sign + String(v).replace(/\.0$/, '') + u;
    return opts.unit === false ? txt : txt + (spec.suffix || '');
  };
  // Percent with no decimals and an explicit sign: Store.pct(27.4) -> "+27%", Store.pct(-3) -> "-3%".
  // Takes a percent number (27.4), not a ratio (.274). opts.sign === false drops the "+".
  Store.pct = function (n, opts) {
    var r = Math.round(Number(n) || 0);
    if (r === 0) return '0%';
    return (r > 0 ? (opts && opts.sign === false ? '' : '+') : '-') + Math.abs(r) + '%';
  };

  function inRange(e, from, to) { var t = new Date(e.date).getTime(); return t >= from.getTime() && t < to.getTime(); }

  Store.monthTotal = function (date) {
    var d = date ? new Date(date) : new Date();
    var from = new Date(d.getFullYear(), d.getMonth(), 1);
    var to = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    return Store.state.expenses.reduce(function (s, e) { return inRange(e, from, to) ? s + e.amount : s; }, 0);
  };

  // [{category, total, count}] for from <= date < to, biggest first.
  Store.byCategory = function (from, to) {
    var f = from ? new Date(from) : new Date(0);
    var t = to ? new Date(to) : new Date(8.64e15);
    var map = {};
    Store.state.expenses.forEach(function (e) {
      if (!inRange(e, f, t)) return;
      var m = map[e.categoryId] || (map[e.categoryId] = { category: Store.cat(e.categoryId), total: 0, count: 0 });
      m.total += e.amount; m.count++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; });
  };

  // Daily totals for the last n days, oldest first: [{date: Date, total, count}].
  Store.days = function (n) {
    var today = startOfDay(new Date());
    var out = [];
    for (var i = n - 1; i >= 0; i--) out.push({ date: addDays(today, -i), total: 0, count: 0 });
    var first = out[0].date.getTime();
    Store.state.expenses.forEach(function (e) {
      var idx = Math.round((startOfDay(new Date(e.date)).getTime() - first) / 864e5);
      if (idx >= 0 && idx < n) { out[idx].total += e.amount; out[idx].count++; }
    });
    return out;
  };

  window.Store = Store;
})();
