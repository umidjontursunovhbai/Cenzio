/* Cenzio mockup: Expenses tab, Add/Edit expense, Voice result, Deleted expenses, Recurring tab, Add/Edit recurring.
   Mirrors SmartSpend/Views/{ExpenseListView, ExpenseRowView, ExpenseEntryButton, AddExpenseView, EditExpenseView,
   VoiceResultView, DeletedExpensesView, RecurringExpensesView, AddRecurringExpenseView}.swift.
   Uses only the API in CONTRACT.md (App, UI, Store). */
(function () {
  'use strict';

  // ---------- English copy (Localizable.xcstrings, en) ----------
  const L = {
    expenses: 'Expenses', search_expenses: 'Search expenses...', items: '%d items', item_one: '1 item', all_time: 'All Time',
    custom_range: 'Custom range', cats_count: '%d categories', empty_title: 'No expenses yet',
    empty_body: 'Add your first expense. Each one lights a window in this building.',
    no_found: 'No expenses found', no_matches_in: 'No results for “%@” in %@.', nothing_in: 'Nothing recorded for %@.',
    clear_filters: 'Clear Filters', del: 'Delete', moved: '%d moved to Deleted', undo: 'Undo', select: 'Select',
    deleted_expenses: 'Deleted Expenses', more: 'More', all: 'All', today: 'Today', yesterday: 'Yesterday',
    this_week: 'This Week', this_month: 'This Month', custom: 'Custom', add_expense: 'Add Expense',
    title_ph: 'Enter expense title...', edit_title_ph: 'Expense title', category: 'Category', select_category: 'Select Category',
    create_category: 'Create New Category', date: 'Date', details: 'Expense Details', save: 'Save', cancel: 'Cancel',
    done: 'Done', edit_expense: 'Edit Expense', amount_positive: 'Enter an amount greater than zero.',
    delete_expense: 'Delete Expense', delete_footer: 'Deleted expenses can be restored for 30 days.',
    search_deleted: 'Search deleted expenses...', no_deleted: 'No deleted expenses',
    deleted_empty_body: 'Expenses you delete stay here for 30 days, so you can restore them.',
    deleted_footer: 'Swipe left to restore. Expenses are removed for good 30 days after deletion.',
    delete_perm: 'Delete Permanently', restore: 'Restore', forever_title: 'Delete permanently?',
    forever_msg: "This expense will be removed for good. This can't be undone.", days_left: '%d days left', day_left: '1 day left', expired: 'Expired',
    untitled: 'Untitled', vr_one: '1 expense', vr_many: '%d expenses', vr_header: 'From your voice',
    vr_note: 'Nothing is saved until you tap Save all.', vr_total: 'Total', vr_save_all: 'Save all (%d)',
    vr_item: 'Expense %d', vr_need_title: 'Add a title and an amount.', vr_need_cat: 'Pick a category to save this one.',
    vr_check_date: 'Check the date for: %@', filter: 'Filter', time_period: 'Time Period', all_categories: 'All Categories',
    filter_hint: 'Select one or more categories. None selected shows all.', reset: 'Reset', custom_date_range: 'Custom Date Range',
    edit: 'Edit', add_again: 'Add Again Today', selected: '%d selected', select_all: 'Select All', deselect_all: 'Deselect All',
    no_categories: 'No categories yet', date_from: 'Date From', date_to: 'Date To',
    instr1: 'Select a start date', instr2: 'Select an end date',
    no_results: 'No results for “%@”', no_results_body: 'Check the spelling or try another word.',
    del_no_results: 'No Results for “%@”', del_no_results_body: 'Check the spelling or try a new search.', loading_more: 'Loading more…',
    // voice (InlineVoiceExpenseController, ExpenseSpeechRecorder)
    v_title: 'Voice expense', v_retry_title: 'Try once more', v_retry: "Couldn't prepare this expense. Try again.", v_again: 'Try again',
    v_mic: 'Allow Microphone access for Cenzio in iPhone Settings, then try recording again.',
    v_silent: 'No speech heard. Try again.', v_none: 'No expense found. Try again.', v_currency: 'Only %@ expenses can be added by voice for now.',
    v_person: "Expenses with a person or account can't be added by voice yet.",
    // recurring
    recurring: 'Recurring', active: 'Active', inactive: 'Inactive', g_week: 'This week', g_later: 'Later', g_paused: 'Paused',
    monthly_fmt: '%@ a month', active_count: '%d active', bills: '%d bills', bill_one: '1 bill', rdel_title: 'Delete recurring expense?',
    rdel_msg: 'Future charges stop. Expenses already recorded stay in your history.', rdel_many: 'Delete %d recurring expenses?',
    pause: 'Pause', resume: 'Resume', paused: 'Paused', ended: 'Ended %@', overdue1: 'Overdue by 1 day',
    overdue_n: 'Overdue by %d days', due_today: 'Due today', due_tomorrow: 'Due tomorrow', due_in: 'Due in %d days',
    no_recurring: 'No recurring expenses',
    setup_recurring: 'Set up expenses that repeat automatically like rent, subscriptions, or bills',
    add_recurring: 'Add Recurring Expense', edit_recurring: 'Edit Recurring Expense',
    empty_active_t: 'Nothing active', empty_active_m: 'Resume a paused expense or add a new one.',
    empty_inactive_t: 'Nothing paused or ended', empty_inactive_m: 'Paused and ended recurring expenses show up here.',
    recurring_expenses: 'Recurring Expenses', upcoming_bills: 'Upcoming bills', and_more: '%@ and %d more', record: 'Record',
    status: 'Status', active_footer: "Paused expenses don't record charges. Resuming continues from today.",
    upcoming: 'Upcoming Occurrences', rdel_button: 'Delete Recurring Expense', title: 'Title', amount: 'Amount',
    start_date: 'Start Date', set_end: 'Set End Date', end_date: 'End Date', recurrence: 'Recurrence',
    schedule_footer: 'A new start date or frequency applies from today. Charges already recorded are not added again.',
    last_processed: 'Last Processed', next_due: 'Next Due', start: 'Start',
    backfill1: '1 past charge on %@ will be added to your expenses.',
    backfillN: '%d past charges since %@ will be added to your expenses.',
    then_every: { daily: 'Then every day.', weekly: 'Then every week.', biweekly: 'Then every 2 weeks.', monthly: 'Then every month.', quarterly: 'Then every 3 months.', yearly: 'Then every year.' }
  };
  const FREQS = [
    ['daily', 'Daily', 365 / 12], ['weekly', 'Weekly', 52 / 12], ['biweekly', 'Every 2 weeks', 26 / 12],
    ['monthly', 'Monthly', 1], ['quarterly', 'Quarterly', 1 / 3], ['yearly', 'Yearly', 1 / 12]
  ];
  const freqName = f => (FREQS.find(x => x[0] === f) || FREQS[3])[1];
  const freqPerMonth = f => (FREQS.find(x => x[0] === f) || FREQS[3])[2];
  const QUICK = [['all', L.all], ['today', L.today], ['yesterday', L.yesterday], ['week', L.this_week], ['month', L.this_month]];

  // ---------- helpers ----------
  const fmt = (s, ...a) => { let i = 0; return s.replace(/%[@d]/g, () => a[i++]); };
  const count = n => Number(n).toLocaleString('en-US');
  const plural = (n, one, many) => n === 1 ? one : many.replace('%d', count(n));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = html => { const t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
  // Icons missing from core's set, drawn in the same heroicons outline style.
  const EXTRA_ICONS = { 'pause-circle': '<path d="M14.25 9v6m-4.5 0V9M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>', 'play-circle': '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M15.91 11.672a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112Z"/>',
    'plus-on-square': '<rect x="3.2" y="7.4" width="13.4" height="13.4" rx="2.6"/><path d="M7.4 4.9A2.6 2.6 0 0 1 9.9 3.2h8.3a2.6 2.6 0 0 1 2.6 2.6v8.3a2.6 2.6 0 0 1-1.7 2.5M9.9 11v6.2M6.8 14.1H13"/>', 'plus-circle': '<path d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>',
    'squares-2x2': '<path d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/>', 'exclamation-triangle': '<path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>' };
  const ic = (name, size, fallback) => {
    let s = '';
    if (EXTRA_ICONS[name]) return `<svg class="hi" width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA_ICONS[name]}</svg>`;
    if (fallback && window.UI && UI.icons && UI.icons().indexOf(name) < 0) return ic(fallback, size);
    try { s = (window.UI && UI.icon) ? UI.icon(name, size || 22) : ''; } catch (e) { s = ''; }
    if ((!s || s.length < 20) && fallback) return ic(fallback, size);
    return s || '';
  };
  const st = () => Store.state;
  // CurrencyFormatter.format: the short form ("250K so'm", "$12.5K") from a threshold per currency, the full
  // number below it. Lists, headers and chips use it; the save strip and the voice total show the full number.
  const COMPACT_FROM = { UZS: 1e5, IRR: 1e5, IDR: 1e5, VND: 1e5, KRW: 1e5, JPY: 1e6, CLP: 1e6, COP: 1e6, HUF: 1e6 };
  const money = v => Math.abs(v || 0) >= (COMPACT_FROM[sym()] || 1e4) ? Store.fmtCompact(v) : Store.fmt(v || 0);
  const moneyFull = v => Store.fmt(v || 0);
  const sym = () => (st().settings && st().settings.currency) || 'UZS';
  const cat = id => (id && Store.cat(id)) || null;
  const catOr = id => cat(id) || { id: null, name: 'Other', icon: 'tag' };
  // one source with the shell: App.reduceMotion() (OS setting or ?reduce=1), .phone.reduce-motion in CSS
  const reduceMotion = () => (window.App && typeof App.reduceMotion === 'function') ? !!App.reduceMotion() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // dates
  const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addMonths = (d, n) => {
    const x = new Date(d), day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n);
    x.setDate(Math.min(day, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x;
  };
  const sameDay = (a, b) => sod(a).getTime() === sod(b).getTime();
  const dayDiff = (a, b) => Math.round((sod(b) - sod(a)) / 864e5);
  const ymd = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const hm = d => { const x = new Date(d); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
  const fromYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtShort = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtTime = d => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const thisYear = d => new Date(d).getFullYear() === new Date().getFullYear();
  function dayTitle(d) {
    const now = new Date();
    if (sameDay(d, now)) return L.today;
    if (sameDay(d, addDays(now, -1))) return L.yesterday;
    const o = { weekday: 'long', month: 'short', day: 'numeric' };
    if (!thisYear(d)) o.year = 'numeric';
    return new Date(d).toLocaleDateString('en-US', o);
  }
  function rangeText(a, b) {
    const lo = a < b ? a : b, hi = a < b ? b : a;
    const o = { month: 'short', day: 'numeric' };
    if (!thisYear(lo) || !thisYear(hi)) o.year = 'numeric';
    const f = d => new Date(d).toLocaleDateString('en-US', o);
    return sameDay(lo, hi) ? f(lo) : f(lo) + ' – ' + f(hi);
  }
  const weekStartsMonday = () => (st().settings && st().settings.weekStart) !== 'sunday';
  function weekStart(now) { const d = sod(now); const off = weekStartsMonday() ? (d.getDay() + 6) % 7 : d.getDay(); return addDays(d, -off); }

  // amounts: "2500" -> "2,500" as you type (AmountInputFormatter)
  const groupInt = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function formatEditing(raw, maxFrac) {
    let s = String(raw).replace(/[^\d.,]/g, '').replace(/,/g, '');
    const i = s.indexOf('.');
    let int = i < 0 ? s : s.slice(0, i);
    const frac = i < 0 ? null : s.slice(i + 1).replace(/\./g, '').slice(0, maxFrac == null ? 2 : maxFrac);
    int = int.replace(/^0+(?=\d)/, '');
    if (int === '' && frac !== null) int = '0';
    return groupInt(int) + (frac !== null ? '.' + frac : '');
  }
  function formatValue(v) {
    if (v == null || !isFinite(v)) return '';
    const r = Math.round(v * 100) / 100; const [a, b] = String(r).split('.');
    return groupInt(a) + (b ? '.' + b : '');
  }
  function parseAmt(t) {
    const s = String(t || '').replace(/[,\s]/g, '');
    if (!s || !/\d/.test(s)) return null;
    const v = parseFloat(s); return isFinite(v) ? v : null;
  }
  const validAmt = t => { const v = parseAmt(t); return v != null && v > 0 ? v : null; };
  function bindAmount(inp, onChange) {
    inp.setAttribute('inputmode', 'decimal');
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
      const after = inp.value.slice(pos).replace(/[^\d.]/g, '').length;
      const f = formatEditing(inp.value);
      if (f !== inp.value) {
        inp.value = f;
        let p = f.length, c = 0;
        while (p > 0 && c < after) { p--; if (/[\d.]/.test(f[p])) c++; }
        try { inp.setSelectionRange(p, p); } catch (e) { /* ignore */ }
      }
      onChange(inp.value);
    });
  }

  // ---------- small UI pieces ----------
  function navText(label, onTap, opts) {
    const b = h(`<button class="xp-textbtn${opts && opts.medium ? ' medium' : ''}">${esc(label)}</button>`);
    b.addEventListener('click', e => { e.stopPropagation(); if (!b.disabled) onTap(); });
    return b;
  }
  const cancelNav = () => navText(L.cancel, () => App.dismiss(), { medium: true });

  // iOS context menu / Menu popover anchored to an element.
  function openMenu(anchor, items) {
    const phone = anchor.closest('.phone');
    const host = (phone && phone.querySelector('.screen')) || phone || document.body;
    const fixed = !phone || getComputedStyle(host).position === 'static';
    const hr = fixed ? { top: 0, left: 0, width: innerWidth } : host.getBoundingClientRect();
    const W = fixed ? innerWidth : host.offsetWidth, H = fixed ? innerHeight : host.offsetHeight;
    const scale = fixed ? 1 : (hr.width / (host.offsetWidth || hr.width)) || 1;
    const ar = anchor.getBoundingClientRect();
    const scrim = h('<div class="xp-menu-scrim"></div>');
    if (fixed) scrim.style.position = 'fixed';
    const m = h('<div class="xp-menu" role="menu"></div>');
    const close = () => { m.classList.add('closing'); setTimeout(() => scrim.remove(), 180); };
    menuItems(m, items, close);
    scrim.appendChild(m);
    host.appendChild(scrim);
    const top = (ar.bottom - hr.top) / scale + 6;
    const right = W - (ar.right - hr.left) / scale;
    m.style.right = Math.max(8, Math.min(right, W - 246)) + 'px';
    const mh = m.offsetHeight;
    if (top + mh > H - 40) { m.classList.add('up'); m.style.top = Math.max(54, (ar.top - hr.top) / scale - 6 - mh) + 'px'; }
    else m.style.top = top + 'px';
    scrim.addEventListener('pointerdown', e => { if (e.target === scrim) close(); });
  }

  function menuItems(m, items, close) {
    items.forEach(it => {
      if (it.divider) { m.appendChild(h('<hr>')); return; }
      const b = h(`<button role="menuitem"><span class="ck">${it.checked ? ic('check', 18) : ''}</span><span class="lb">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${it.icon ? `<span class="ic">${ic(it.icon, 20)}</span>` : ''}</button>`);
      if (it.noCheckCol) b.querySelector('.ck').remove();
      if (it.destructive) b.style.color = 'var(--red)';
      b.addEventListener('click', e => { e.stopPropagation(); close(); setTimeout(() => it.onTap && it.onTap(), 160); });
      m.appendChild(b);
    });
  }

  // iOS context menu for a long-pressed row: the row lifts as a preview (scale 1.03), the rest dims and blurs,
  // and the menu opens 8 pt below the preview, or above it when there is no room (the preview moves up if
  // neither fits), so the menu never covers the row it belongs to.
  function contextMenu(row, items) {
    const phone = row.closest('.phone');
    const host = (phone && phone.querySelector('.screen')) || phone || document.body;
    const fixed = !phone || getComputedStyle(host).position === 'static';
    const hr = fixed ? { top: 0, left: 0, width: innerWidth } : host.getBoundingClientRect();
    const W = fixed ? innerWidth : host.offsetWidth, H = fixed ? innerHeight : host.offsetHeight;
    const scale = fixed ? 1 : (hr.width / (host.offsetWidth || hr.width)) || 1;
    const rr = row.getBoundingClientRect();
    const top0 = (rr.top - hr.top) / scale, left = (rr.left - hr.left) / scale, width = rr.width / scale, height = rr.height / scale;
    const ov = h('<div class="xp-ctx"><div class="xp-ctx-dim"></div></div>');
    if (fixed) ov.style.position = 'fixed';
    const prev = h('<div class="xp-ctx-preview"></div>');
    const clone = row.cloneNode(true);
    clone.classList.remove('xp-row-in', 'selected', 'xp-dragging'); clone.style.transform = ''; clone.removeAttribute('role');
    prev.appendChild(clone);
    const m = h('<div class="xp-menu xp-ctx-menu" role="menu"></div>');
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      ov.classList.remove('open'); prev.style.transform = ''; m.classList.add('closing');
      setTimeout(() => { ov.remove(); row.style.visibility = ''; }, reduceMotion() ? 0 : 300);
    };
    menuItems(m, items, close);
    ov.append(prev, m);
    host.appendChild(ov);
    const mh = m.offsetHeight, gap = 8, topSafe = 54, botSafe = H - 34;
    let pTop = top0, mTop, up = false;
    if (top0 + height + gap + mh <= botSafe) mTop = top0 + height + gap;
    else if (top0 - gap - mh >= topSafe) { mTop = top0 - gap - mh; up = true; }
    else { pTop = Math.max(topSafe, botSafe - mh - gap - height); mTop = pTop + height + gap; }
    Object.assign(prev.style, { left: left + 'px', top: top0 + 'px', width: width + 'px', height: height + 'px' });
    m.style.top = mTop + 'px';
    m.style.right = Math.max(8, W - (left + width)) + 'px';
    if (up) m.classList.add('up');
    row.style.visibility = 'hidden';
    requestAnimationFrame(() => { ov.classList.add('open'); prev.style.transform = `translateY(${(pTop - top0).toFixed(1)}px) scale(1.03)`; });
    ov.addEventListener('pointerdown', e => { if (!m.contains(e.target)) { e.preventDefault(); close(); } });
  }

  // Long press (context menu) on a row; marks the element so the following click is ignored.
  function onLongPress(el, fn) {
    let t = null, x = 0, y = 0;
    // on the window: during a swipe the finger can be over the buttons, not the row
    const moved = e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) stop(); };
    const ends = ['pointerup', 'pointercancel'];
    function stop() { clearTimeout(t); window.removeEventListener('pointermove', moved, true); ends.forEach(n => window.removeEventListener(n, stop, true)); }
    el.addEventListener('pointerdown', e => {
      stop(); x = e.clientX; y = e.clientY; el._lp = false;
      t = setTimeout(() => { stop(); el._lp = true; fn(); }, 520);
      window.addEventListener('pointermove', moved, true); ends.forEach(n => window.addEventListener(n, stop, true));
    });
    el.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(t); el._lp = true; fn(); });
  }

  // Track sideways drags so the tap that ends a swipe does not open the row.
  function guardTap(el, fn) {
    let x = 0, y = 0;
    const moved = e => { if (Math.abs(e.clientX - x) > 8) { el._moved = true; el.classList.add('xp-dragging'); } };
    const ends = ['pointerup', 'pointercancel'];
    const stop = () => { el.classList.remove('xp-dragging'); window.removeEventListener('pointermove', moved, true); ends.forEach(n => window.removeEventListener(n, stop, true)); };
    el.addEventListener('pointerdown', e => {
      stop(); x = e.clientX; y = e.clientY; el._moved = false;
      window.addEventListener('pointermove', moved, true); ends.forEach(n => window.addEventListener(n, stop, true));
    });
    el.addEventListener('click', e => {
      if (el._moved || el._lp) { el._moved = false; el._lp = false; return; }
      fn(e);
    });
  }

  // Swipe left on a row (UI.swipeRow): round buttons, the last one stretches on a full pull.
  const swipeRow = (row, actions, opts) => UI.swipeRow(row, Object.assign({ actions: actions.map(a => ({ label: esc(a.label), icon: ic(a.icon, 20), kind: a.kind || 'delete', onTap: a.onTap })) }, opts));

  // Night street with one unlit building (EmptyStreetView).
  // ---------- Street cast (StreetCast.swift), drawn as SVG and animated like StreetFigureView ----------
  const FIG_BOX = { walker: [-8, -27, 16, 27], snacker: [-8, -27, 16, 27], shopper: [-9, -27, 18, 27], cyclist: [-13, -27, 26, 27] };
  const ln = (a, b, c, d, w) => `<line x1="${a.toFixed(2)}" y1="${b.toFixed(2)}" x2="${c.toFixed(2)}" y2="${d.toFixed(2)}" stroke-width="${w}"/>`;
  function figureDraw(kind, walking, ph) {
    let g = '';
    if (kind === 'cyclist') {
      [-7, 7].forEach(cx => {
        g += `<circle cx="${cx}" cy="-4.5" r="4.3" fill="none" stroke-width="1.4"/>`;
        if (walking) { const dx = Math.cos(ph) * 4, dy = Math.sin(ph) * 4; g += ln(cx - dx, -4.5 - dy, cx + dx, -4.5 + dy, 0.7); }
      });
      [[-7, -4.5, -1, -4.5, 1.4], [-1, -4.5, 4, -11, 1.4], [-1, -4.5, -3, -12, 1.4], [4, -11, 7, -4.5, 1.4], [-4.5, -12, -1.5, -12, 1.6],
        [-2, -12, 1, -19, 4.4], [0.5, -17.5, 5, -12, 2]].forEach(f => { g += ln(...f); });
      if (walking) {
        const fx = -1 + Math.cos(ph) * 2.6, fy = -4.5 + Math.sin(ph) * 2.6, kx = (fx - 2) / 2 + 1.5, ky = (fy - 12) / 2 - 1;
        g += ln(-2, -12, kx, ky, 2.4) + ln(kx, ky, fx, fy, 2.4);
      } else g += ln(-2, -12, 0, -6, 2.4) + ln(0, -6, -1, -4.5, 2.4);
      return g + '<circle cx="2.2" cy="-22.6" r="3" stroke="none"/>';
    }
    const sw = walking ? Math.sin(ph) * 0.5 : 0;
    [sw, -sw].forEach(a => { g += ln(0, -10, Math.sin(a) * 10, -10 + Math.cos(a) * 10, 2.6); });
    g += ln(0, -11, 0, -18.5, 4.6) + '<circle cx="0.6" cy="-22.4" r="3" stroke="none"/>';
    if (kind === 'snacker') {
      const p = walking ? ph : 3.5, k = (Math.sin(p * 0.45) + 1) / 2, hx = 3.2 + k * 0.8, hy = -12 - k * 8, bx = (hx + 1.6).toFixed(2), by = (hy - 0.5).toFixed(2);
      g += ln(0.5, -17.5, hx, hy, 2) + `<ellipse cx="${bx}" cy="${by}" rx="2.4" ry="1.6" transform="rotate(-23 ${bx} ${by})" fill="#D99A4A" stroke="none"/>`;
      g += ln(0, -17.5, -Math.sin(sw) * 6, -11, 2);
    } else if (kind === 'shopper') {
      [[2.5, '#B48A5A'], [-2, '#8F6C45']].forEach(([bx, c]) => {
        g += ln(0, -17.5, bx, -11, 2) + `<rect x="${bx - 3}" y="-11" width="6" height="7" fill="${c}" stroke="none"/><path d="M${bx - 1.8} -11 A1.8 1.8 0 0 1 ${bx + 1.8} -11" fill="none" stroke="${c}" stroke-width="1"/>`;
      });
    } else [-sw, sw].forEach(a => { g += ln(0, -17.5, Math.sin(a) * 6, -11, 2); });
    return g;
  }
  // Walk in ~40 pt over 1.2 s (opacity over the first .3 s), then rest. `paces`: ping-pong `pace` pt forever
  // (20 pt/s, legs at least 1.2 s; leg swing scales with the actual speed so feet do not slide; rest 1.6 s right, 1.0 s left), resting at the left end under Reduce Motion.
  // Runs at ~30 fps and parks while its tab or page is hidden.
  const FIGS = new Set(); let figTimer = 0;
  function figure(kind, o) {
    o = o || {};
    const height = o.height || 22, [bx, by, bw, bh] = FIG_BOX[kind], w = bw * height / bh;
    const el = h(`<span class="xp-fig" aria-hidden="true" style="width:${w.toFixed(1)}px;height:${height}px"><svg viewBox="${bx} ${by} ${bw} ${bh}" width="${w.toFixed(1)}" height="${height}" overflow="visible"></svg></span>`);
    const f = { el, svg: el.firstChild, kind, pace: o.pace == null ? 12 : o.pace, paces: !!o.paces, walkIn: !!o.walkIn, start: null, born: performance.now(), px: height / bh };
    el._fig = f;
    if (reduceMotion() || o.still) { figPaint(f, f.paces ? -f.pace : 0, false, 0, 1, 1); return el; }
    figPaint(f, -40, false, 0, 1, 0);
    FIGS.add(f); figKick();
    return el;
  }
  function figPaint(f, x, walking, ph, dir, alpha) {
    f.svg.innerHTML = `<g fill="currentColor" stroke="currentColor" stroke-linecap="round">${figureDraw(f.kind, walking, ph)}</g>`;
    f.svg.style.transform = `translateX(${x.toFixed(1)}px)${dir < 0 ? ' scaleX(-1)' : ''}`;
    f.svg.style.opacity = alpha;
  }
  function figKick() { if (!figTimer) figTimer = setTimeout(figTick, 33); }
  function figTick() {
    figTimer = 0;
    const now = performance.now();
    let active = false;
    FIGS.forEach(f => {
      if (!f.el.isConnected) { if (f.seen || now - f.born > 3000) FIGS.delete(f); return; }
      f.seen = true;
      if (f.el.closest('.tab-stack:not(.active), .page.covered')) return; // parked off screen
      active = true;
      if (f.start == null) f.start = now;
      const t = (now - f.start) / 1000;
      if (f.paces) {
        const w = Math.max(1.2, f.pace / 20), rr = 1.6, rl = 1.0, u = t % (2 * w + rr + rl);
        const [k, walking, back] = u < w ? [u / w, true, false] : u < w + rr ? [1, false, false] : u < 2 * w + rr ? [1 - (u - w - rr) / w, true, true] : [0, false, true];
        const e = k * k * (3 - 2 * k);
        // walkIn: the first leg doubles as the walk-in, fading in over its first .3 s
        figPaint(f, -f.pace * (1 - e), walking, t * 9 * (f.pace / w) / 40, back ? -1 : 1, f.walkIn ? Math.min(1, t / 0.3) : 1);
      } else {
        const k = Math.min(1, t / 1.2), e = 1 - Math.pow(1 - k, 3);
        figPaint(f, -40 * (1 - e), k < 1, t * 9, 1, Math.min(1, t / 0.3));
        if (k >= 1) FIGS.delete(f);
      }
    });
    if (FIGS.size) figTimer = setTimeout(figTick, active ? 33 : 250);
  }

  // Empty street (EmptyStreetView): one unlit building, a lamp and a figure. Walker walks in and rests at
  // x 34; the cyclist rides from x 22 past the lamp and back, forever (paceDistance 136).
  function streetEl(kind) {
    const wins = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) wins.push(`<rect class="xp-st-win" x="${80 + c * 14}" y="${26 + r * 20}" width="9" height="12" rx="1.5"/>`);
    const el = h(`<div class="xp-streetbox" aria-hidden="true"><svg class="xp-street" viewBox="0 0 190 120">
      <rect class="xp-st-bld" x="70" y="14" width="56" height="96" rx="3"/>${wins.join('')}
      <line x1="6" y1="110.5" x2="184" y2="110.5" stroke="var(--separator)"/>
      <path d="M150 110 L150 52 Q150 46 156 46 L162 46" stroke="var(--accent)" stroke-width="2" fill="none"/>
      <circle cx="163" cy="48" r="10" fill="var(--window)" fill-opacity=".16"/><rect x="160" y="45" width="7" height="4" rx="1" fill="var(--window)"/></svg></div>`);
    const f = kind === 'cyclist' ? figure('cyclist', { paces: true, pace: 136 }) : figure('walker');
    f.style.left = (kind === 'cyclist' ? 22 + 136 : 34) + 'px'; f.style.top = '88px';
    el.appendChild(f);
    return el;
  }

  // =====================================================================
  // Save area (StreetSaveArea.swift, StreetDrawing.swift). Keyboard down: a night street (dusk in light mode)
  // fills the space under the fields and Save sits on its road. Keyboard up: only a 52 pt strip, the amount
  // and a compact Save, rides on the keyboard. The street never moves with the keyboard: it stays at the
  // bottom of the screen, fades and slides 24 pt on the keyboard's own curve.
  // The city is a line-by-line port of the app's drawing: same seed, same order of random numbers, so the
  // mockup shows the same street as the phone does this month.
  // =====================================================================
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgba = (hex, a) => `rgba(${hex >> 16 & 255},${hex >> 8 & 255},${hex & 255},${a == null ? 1 : a})`;
  const fade0 = c => c.replace(/[\d.]+\)$/, '0)');
  const mulA = (c, k) => c.replace(/([\d.]+)\)$/, (m, a) => (a * k).toFixed(4) + ')');
  const PAL = dark => dark ? {
    dark, ground: '#05070D', sky: [[0, rgba(0x0D1A3E, 0)], [0.5, rgba(0x0D1A3E, 0.52)], [1, rgba(0x223A76, 0.66)]], horizon: rgba(0xFFBE78, 0.13),
    farBack: rgba(0x1B2853), farFront: rgba(0x121C3F), farWindow: rgba(0x96ACE8, 0.16), mist: rgba(0x26386C, 0.5), near: rgba(0x070A14),
    darkWindow: rgba(0x26345C, 0.7), rim: rgba(0xC4D2F5, 0.22), lattice: rgba(0x1A2238), tree: rgba(0x0B1311), lampPost: rgba(0x2C3857),
    road: rgba(0x0C0F19), kerb: rgba(0xEEF1F6, 0.16), lane: rgba(0xEEF1F6, 0.2)
  } : {
    dark, ground: '#E6E7EE', sky: [[0, rgba(0xBAB0DE, 0)], [0.4, rgba(0xBAAEE0, 0.44)], [0.74, rgba(0xEEB2B0, 0.66)], [1, rgba(0xFFC696, 0.9)]], horizon: rgba(0xFFA868, 0.32),
    farBack: rgba(0xCBBBD8), farFront: rgba(0xA898C0), farWindow: rgba(0xFFF4E8, 0.34), mist: rgba(0xFCD4C0, 0.6), near: rgba(0x3A3352),
    darkWindow: rgba(0xFFE8D6, 0.1), rim: rgba(0xFFB888, 0.6), lattice: rgba(0x4A4264), tree: rgba(0x2C2840), lampPost: rgba(0x2C2840),
    road: rgba(0x5E5674), kerb: rgba(0xFFE4D2, 0.45), lane: 'rgba(255,255,255,0.6)'
  };
  const LIT = ['#FFC878', '#FFB15A', '#FFE1A6'], LAMP = 0xFFC878, WINDOW = 0xFFC878;
  const FAR_W = 900, FAR_H = 210, NEAR_W = 800, NEAR_H = 84, LAMPS = [252, 470, 690], TOWER_X = 356;
  const ROAD = 86, SCENE_BOTTOM = 76, TAXI_Y = 79; // from the bottom: the kerb, the end of the sky, the wheels

  // StreetCity: everything that stands still, in design coordinates.
  function buildCity(monthKey) {
    let state = monthKey * 31 + 7;
    const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
    const whole = (a, b) => a + Math.floor(next() * (b - a) + 0.5);
    const c = { center: [], flanks: [], stars: [], streaks: [] };
    ['farBack', 'farBackWin', 'tower', 'towerRim', 'farFront', 'farFrontWin', 'farLit', 'near', 'rim', 'lattice', 'trees'].forEach(k => { c[k] = new Path2D(); });
    const dome = (p, cx, base, r) => { const d = new Path2D(); d.arc(cx, base, r, Math.PI, 2 * Math.PI); d.closePath(); p.addPath(d); };
    const farBuilding = (body, win, lit, x, w, hh, litRooms) => {
      const top = FAR_H - hh, roof = next();
      body.rect(x, top, w, hh + 1);
      if (roof < 0.3) { // one or two stepped tiers
        const w2 = Math.round(w * 0.62), h2 = whole(8, 18);
        body.rect(x + (w - w2) / 2, top - h2, w2, h2 + 1);
        if (next() < 0.5) { const w3 = Math.round(w2 * 0.5), h3 = whole(5, 10); body.rect(x + (w - w3) / 2, top - h2 - h3, w3, h3 + 1); }
      } else if (roof < 0.48) { // slanted roof
        body.moveTo(x, top + 1); body.lineTo(x, top); body.lineTo(x + w, top - whole(9, 20)); body.lineTo(x + w, top + 1); body.closePath();
      } else if (roof < 0.62) body.rect(x + Math.round(w * 0.62), top - whole(12, 22), 1.4, 23); // antenna
      else if (roof < 0.76) body.rect(x + 4, top - 4, Math.min(12, w - 8), 5); // roof box
      if (!(w > 18 && hh > 30)) return;
      const gx = Math.ceil((x + 4) / 6) * 6, gy = Math.ceil((top + 6) / 8) * 8;
      const cols = Math.floor((x + w - gx) / 6), rows = Math.floor((FAR_H - 10 - gy) / 8);
      if (cols <= 0 || rows <= 0) return;
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) win.rect(gx + k * 6, gy + r * 8, 2, 3);
      if (!litRooms || !(next() < 0.6)) return;
      for (let i = 0, n = whole(1, 2); i < n; i++) { const lx = gx + 6 * whole(0, cols - 1); lit.rect(lx, gy + 8 * whole(0, rows - 1), 2, 3); }
    };
    // far city: back row, the Tashkent TV tower, front row
    let x = -10;
    while (x < FAR_W) { const w = whole(30, 58), hh = whole(70, 150); farBuilding(c.farBack, c.farBackWin, null, x, w, hh, false); x += w + whole(-4, 6); }
    const shape = pts => { pts.forEach(([dx, y], i) => c.tower[i ? 'lineTo' : 'moveTo'](TOWER_X + dx, y)); c.tower.closePath(); };
    const pod = (dx, y, w, hh, r) => c.tower.roundRect(TOWER_X + dx, y, w, hh, r);
    shape([[-18, FAR_H], [-3, 124], [-1, 124], [-14.6, FAR_H]]); shape([[14.6, FAR_H], [1, 124], [3, 124], [18, FAR_H]]);
    shape([[-0.8, 124], [0.8, 124], [0.8, FAR_H], [-0.8, FAR_H]]); shape([[-3.2, 128], [-1.9, 50], [1.9, 50], [3.2, 128]]);
    pod(-12, 103, 24, 11, 5); pod(-8, 113, 16, 4.5, 2); pod(-5.5, 49, 11, 5, 2.5);
    shape([[-1, 52], [-0.35, 5], [0.35, 5], [1, 52]]);
    c.towerRim.moveTo(TOWER_X + 1.9, 54); c.towerRim.lineTo(TOWER_X + 3.2, 103); c.towerRim.moveTo(TOWER_X + 11.5, 106); c.towerRim.lineTo(TOWER_X + 11.5, 111);
    x = -6;
    while (x < FAR_W) {
      const w = whole(26, 50), byTower = x + w > TOWER_X - 20 && x < TOWER_X + 20;
      if (x > 512 && x < 560) { // a low dome on the far street
        c.farFront.rect(x, FAR_H - 26, 38, 27); dome(c.farFront, x + 19, FAR_H - 25, 13); c.farFront.rect(x + 18.4, FAR_H - 44, 1.2, 6);
        x += 40; continue;
      }
      const hh = byTower ? whole(34, 54) : whole(44, 118);
      farBuilding(c.farFront, c.farFrontWin, c.farLit, x, w, hh, true);
      x += w + (next() < 0.3 ? whole(2, 12) : -2);
    }
    // near street: per-building window grids, varied roofs, a rim of moonlight
    const GRIDS = [[4, 5, 8, 10], [3, 6, 6, 10], [6, 4, 9, 9]];
    const central = (bx, w) => bx >= 212 && bx + w <= 588;
    const addWin = (wx, wy, w, hh, r, mid) => { (mid ? c.center : c.flanks).push({ x: wx, y: wy, w, h: hh, r, tone: Math.floor(next() * 3) }); };
    const addGrid = (bx, top, w, hh, g, mid) => {
      const [gw, gh, dx, dy] = g, cols = Math.floor((w - 6 + dx - gw) / dx), rows = Math.floor((hh - 12 + dy - gh) / dy);
      if (cols <= 0 || rows <= 0) return;
      const left = bx + (w - (cols * dx - (dx - gw))) / 2;
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) addWin(left + k * dx, top + 6 + r * dy, gw, gh, 0, mid);
    };
    const addRim = (bx, y, w, hh) => { c.rim.moveTo(bx, y + 0.5); c.rim.lineTo(bx + w - 0.5, y + 0.5); c.rim.lineTo(bx + w - 0.5, y + hh); };
    let hasSlab = false, hasDome = false;
    x = -6;
    while (x < NEAR_W) {
      let kind = next() < 0.2 ? 'tall' : next() < 0.5 ? 'step' : 'block', w;
      if (!hasSlab && x >= 262) { kind = 'slab'; hasSlab = true; } else if (!hasDome && x >= 432) { kind = 'dome'; hasDome = true; }
      const near = c.near;
      if (kind === 'slab') { // modernist slab with a concrete lattice over the windows
        w = 56; const top = NEAR_H - 78, gx = x + 3, gy = top + 4;
        near.rect(x, top, w, 79); near.rect(x - 2, top - 3, w + 4, 3);
        for (let r = 0; r < 8; r++) for (let k = 0; k < 7; k++) addWin(gx + k * 7.2 + 1.6, gy + r * 8.6 + 1.6, 4, 5.4, 0, central(x, w));
        for (let k = 0; k <= 7; k++) c.lattice.rect(gx + k * 7.2, gy, 0.75, 8 * 8.6 + 0.6);
        for (let r = 0; r <= 8; r++) c.lattice.rect(gx, gy + r * 8.6, 7 * 7.2 + 0.6, 0.75);
        addRim(x - 2, top - 3, w + 4, 81);
      } else if (kind === 'dome') { // low domed hall with arched windows
        w = 46; const top = NEAR_H - 26;
        near.rect(x, top, w, 27); near.rect(x + 8, top - 3, 30, 4); dome(near, x + 23, top - 2.5, 15); near.rect(x + 22.4, top - 23, 1.2, 6);
        for (let k = 0; k < 4; k++) addWin(x + 7 + k * 9.5, top + 8, 4, 10, 2, central(x, w));
        c.rim.moveTo(x + 23 + 15 * Math.cos(-82 * Math.PI / 180), top - 2.5 + 15 * Math.sin(-82 * Math.PI / 180));
        c.rim.arc(x + 23, top - 2.5, 15, -82 * Math.PI / 180, 0);
        addRim(x, top, w, 26);
      } else if (kind === 'tall') {
        w = whole(22, 30); const hh = whole(64, 80), top = NEAR_H - hh;
        near.rect(x, top, w, hh + 1); near.rect(x + w / 2 - 0.6, top - 15, 1.2, 15); near.rect(x + w / 2 - 3, top - 10, 6, 1);
        addGrid(x, top, w, hh, GRIDS[whole(0, 2)], central(x, w)); addRim(x, top, w, hh);
      } else if (kind === 'step') {
        w = whole(34, 48); const hh = whole(40, 66), top = NEAR_H - hh, w2 = Math.round(w * 0.6), h2 = whole(9, 15), g = GRIDS[whole(0, 2)];
        near.rect(x, top, w, hh + 1); near.rect(x + (w - w2) / 2, top - h2, w2, h2 + 1);
        addGrid(x, top, w, hh, g, central(x, w)); addGrid(x + (w - w2) / 2, top - h2 - 2, w2, h2 + 8, g, central(x, w));
        addRim(x + (w - w2) / 2, top - h2, w2, h2); addRim(x, top, w, hh);
      } else {
        w = whole(26, 44); const hh = whole(28, 56), top = NEAR_H - hh, roof = next();
        near.rect(x, top, w, hh + 1);
        if (roof < 0.34) { near.roundRect(x + 5, top - 8, 10, 5, 1); near.rect(x + 6, top - 3, 1, 3); near.rect(x + 13, top - 3, 1, 3); } // water tank
        else if (roof < 0.56) { near.rect(x + w - 8, top - 11, 1.2, 11); near.rect(x + w - 10.5, top - 8, 6, 0.9); } // antenna
        else if (roof < 0.74) near.rect(x + 4, top - 4, Math.min(12, w - 8), 5); // roof box
        addGrid(x, top, w, hh, GRIDS[whole(0, 2)], central(x, w)); addRim(x, top, w, hh);
      }
      x += w + (next() < 0.3 ? whole(3, 9) : 0);
    }
    // trees along the pavement, kept clear of the lamps
    x = 10;
    while (x < NEAR_W) {
      if (!LAMPS.some(l => Math.abs(l - 6 - x) < 16)) {
        const r = 4.5 + next() * 2.5, side = next() < 0.5 ? -1 : 1;
        const crown = (cx, cy, cr) => { c.trees.moveTo(cx + cr, cy); c.trees.arc(cx, cy, cr, 0, 2 * Math.PI); };
        c.trees.rect(x - 0.6, NEAR_H - 6, 1.2, 6);
        crown(x, NEAR_H - 6 - r, r); crown(x + side * r * 0.7, NEAR_H - 4 - r * 0.6, r * 0.7);
      }
      x += whole(30, 58);
    }
    for (let i = 0; i < 14; i++) {
      const sx = (4 + next() * 92) / 100, sy = (6 + next() * 78) / 100 * 0.66, period = 3.4 + next() * 3, phase = next() * 6;
      c.stars.push({ x: sx, y: sy, size: next() < 0.35 ? 1 : 2, period, phase });
    }
    [-150, -62, 34, 128].forEach(d => c.streaks.push(d + whole(-10, 10)));
    const shuffled = n => { const o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    c.centerOrder = shuffled(c.center.length); c.flankOrder = shuffled(c.flanks.length);
    return c;
  }
  let cityKey = 0, cityNow = null;
  function currentCity() {
    const now = new Date(), key = now.getFullYear() * 12 + now.getMonth() + 1;
    if (key !== cityKey) { cityNow = buildCity(key); cityKey = key; }
    return cityNow;
  }
  // lit windows = days of this month with an expense (plus today once saved)
  function litDays(saved) {
    const now = new Date(), days = new Set();
    st().expenses.forEach(e => { const d = new Date(e.date); if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) days.add(d.getDate()); });
    if (saved) days.add(now.getDate());
    return days.size;
  }
  const farT = (w, hh) => { const scene = hh - SCENE_BOTTOM, k = clampN((scene - 50) / 250, 0.42, 1.06); return { k, x: w / 2 - FAR_W / 2 * k, y: scene - FAR_H * k }; };
  const nearT = (w, hh) => ({ x: Math.round((w - NEAR_W) / 2), y: hh - ROAD - NEAR_H });
  const lampXs = w => LAMPS.map(l => l - 7.5 + Math.round((w - NEAR_W) / 2));
  function glow(g, cx, cy, rx, ry, color, alpha, clip) { // a soft oval of light
    g.save();
    if (clip) { g.beginPath(); g.rect(...clip); g.clip(); }
    g.globalAlpha *= alpha == null ? 1 : alpha;
    g.translate(cx, cy); g.scale(1, ry / rx);
    const f = g.createRadialGradient(0, 0, 0, 0, 0, rx); f.addColorStop(0, color); f.addColorStop(1, fade0(color));
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, rx, 0, 2 * Math.PI); g.fill(); g.restore();
  }
  function drawCity(g, w, hh, p, c, lit) {
    const bottom = hh - SCENE_BOTTOM, fill = (path, color) => { g.fillStyle = color; g.fill(path); };
    g.fillStyle = p.ground; g.fillRect(0, 0, w, hh);
    const sky = g.createLinearGradient(0, 0, 0, bottom); p.sky.forEach(([o, col]) => sky.addColorStop(o, col));
    g.fillStyle = sky; g.fillRect(0, 0, w, bottom);
    glow(g, w / 2, bottom, w * 0.7, 90, p.horizon, 1, [0, 0, w, bottom]);
    if (bottom >= 220) { // the crescent moon at night, the low sun at dusk, both behind the city
      if (p.dark) {
        const mx = w * 0.85 - 10, my = bottom * 0.15 + 10;
        glow(g, mx, my, 44, 44, rgba(0xDCE4F5, 0.15));
        g.save(); g.translate(mx, my); g.rotate(-16 * Math.PI / 180);
        const cut = new Path2D(); cut.rect(-40, -40, 80, 80); cut.moveTo(4, 3); cut.arc(-6, 3, 10, 0, 2 * Math.PI); g.clip(cut, 'evenodd');
        g.fillStyle = '#E8ECF6'; g.beginPath(); g.arc(0, 0, 10, 0, 2 * Math.PI); g.fill(); g.restore();
      } else {
        const sx = w * 0.8 - 13, sy = bottom * 0.76 - 13;
        glow(g, sx, sy, 77, 77, rgba(0xFFB878, 0.55));
        g.fillStyle = '#FFE2B0'; g.beginPath(); g.arc(sx, sy, 13, 0, 2 * Math.PI); g.fill();
      }
    }
    const f = farT(w, hh), n = nearT(w, hh), warm = rgba(WINDOW, 0.6);
    g.save(); g.translate(f.x, f.y); g.scale(f.k, f.k); g.lineWidth = 1;
    fill(c.farBack, p.farBack); fill(c.farBackWin, mulA(p.farWindow, 0.45)); fill(c.tower, p.farFront);
    const deck = new Path2D(); deck.roundRect(TOWER_X - 9.5, 107.2, 19, 1.6, 0.8); fill(deck, warm);
    g.strokeStyle = p.rim; g.stroke(c.towerRim);
    fill(c.farFront, p.farFront); fill(c.farFrontWin, p.farWindow); fill(c.farLit, warm); g.restore();
    // mist between the far city and the street, then the road and its kerb
    const mt = bottom * 0.38, mist = g.createLinearGradient(0, mt, 0, bottom); mist.addColorStop(0, fade0(p.mist)); mist.addColorStop(0.72, p.mist); mist.addColorStop(1, p.mist);
    g.fillStyle = mist; g.fillRect(0, mt, w, bottom - mt);
    g.fillStyle = p.road; g.fillRect(0, hh - ROAD, w, ROAD); g.fillStyle = p.kerb; g.fillRect(0, hh - ROAD, w, 1);
    // near street
    g.save(); g.translate(n.x, n.y); g.lineWidth = 1;
    fill(c.near, p.near);
    const windows = (list, order, count) => {
      const off = new Path2D(), on = [new Path2D(), new Path2D(), new Path2D()];
      order.forEach((idx, place) => { const q = list[idx]; (place < count ? on[q.tone] : off).roundRect(q.x, q.y, q.w, q.h, q.r); });
      fill(off, p.darkWindow); on.forEach((path, i) => fill(path, LIT[i]));
    };
    windows(c.center, c.centerOrder, Math.min(lit, Math.max(c.center.length - 6, 0)));
    windows(c.flanks, c.flankOrder, Math.round(lit * c.flanks.length / Math.max(c.center.length, 1)));
    fill(c.lattice, p.lattice); g.strokeStyle = p.rim; g.stroke(c.rim); fill(c.trees, p.tree); g.restore();
    // lane, lamp light on the kerb, wet streaks
    g.fillStyle = p.lane; for (let x = 0; x < w; x += 28) g.fillRect(x, bottom + 4, 12, 1.5);
    const wet = p.dark ? 1 : 0.6, below = [0, bottom, w, SCENE_BOTTOM];
    lampXs(w).forEach(x => { glow(g, x, bottom, 60, 15, rgba(LAMP, 0.26), wet); glow(g, x, bottom, 6, 48, rgba(LAMP, 0.3), wet, below); });
    c.streaks.forEach(d => glow(g, w / 2 + d, bottom, 2, 26, rgba(LAMP, 0.3), 0.55 * wet, below));
  }
  // Everything that moves: stars, a shooting star, the tower beacon, lamp light and the taxi.
  function drawLive(g, w, hh, p, c, t, headlight, driveOff, still) {
    const bottom = hh - SCENE_BOTTOM, f = farT(w, hh);
    g.clearRect(0, 0, w, hh);
    if (p.dark) {
      c.stars.forEach(s => {
        const ax = s.x * w, ay = s.y * bottom, fx = (ax - f.x) / f.k, fy = (ay - f.y) / f.k;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const hidden = g.isPointInPath(c.farBack, fx, fy) || g.isPointInPath(c.farFront, fx, fy); g.restore(); // behind the city
        if (hidden || Math.hypot(ax - (w * 0.85 - 10), ay - (bottom * 0.15 + 10)) < 16) return; // or behind the moon
        const a = still ? 0.5 : 0.5 + 0.35 * Math.sin(Math.PI * t / s.period + s.phase);
        g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(ax, ay, s.size, s.size);
      });
      if (!still) { // one short streak every 5.5 s
        const cycle = Math.floor(t / 5.5), k = (t - cycle * 5.5) / 0.8;
        if (k < 1) {
          let q = cycle % 1000000 + 99; const nx = () => (q = (q * 16807) % 2147483647) / 2147483647; nx();
          const hx = w * (0.35 + 0.65 * nx()) - 100 * k, hy = bottom * (0.04 + 0.22 * nx()) + 36 * k;
          const l = g.createLinearGradient(hx, hy, hx + 40, hy - 14.4); l.addColorStop(0, `rgba(255,255,255,${Math.sin(Math.PI * k).toFixed(3)})`); l.addColorStop(1, 'rgba(255,255,255,0)');
          g.strokeStyle = l; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 40, hy - 14.4); g.stroke();
        }
      }
    }
    const beat = (t / 3) % 1, flash = still ? 0.7 : beat < 0.06 ? 0.2 + 0.8 * beat / 0.06 : Math.max(0.2, 1 - 0.8 * (beat - 0.06) / 0.24);
    g.fillStyle = rgba(0xFF6B5C, flash.toFixed(3)); g.beginPath(); g.arc(TOWER_X * f.k + f.x, 5 * f.k + f.y, 1.6, 0, 2 * Math.PI); g.fill();
    // street lamps: the light breathes, the posts stand in front of it
    const wave = still ? 1 : 0.5 + 0.5 * Math.sin(Math.PI * t / 4.6), light = p.dark ? 0.78 + 0.22 * wave : 0.4 + 0.15 * wave, n = nearT(w, hh);
    lampXs(w).forEach(x => glow(g, x, n.y + NEAR_H - 36, 26, 26, rgba(LAMP, 0.5), light));
    g.save(); g.translate(n.x, n.y); g.strokeStyle = p.lampPost; g.lineWidth = 2; g.beginPath();
    LAMPS.forEach(x => { g.moveTo(x, NEAR_H); g.lineTo(x, NEAR_H - 32); g.quadraticCurveTo(x, NEAR_H - 37, x - 5, NEAR_H - 37); g.lineTo(x - 8, NEAR_H - 37); }); g.stroke();
    g.fillStyle = rgba(WINDOW); g.beginPath(); LAMPS.forEach(x => g.roundRect(x - 11, NEAR_H - 38.6, 7, 2.6, 1)); g.fill(); g.restore();
    // taxi: right to left at 60 pt/s with a 1.5 s pause; drives off fast after a save
    const span = w + 120, loop = span / 60 + 1.5, baseX = time => w + 40 - Math.min(time % loop, span / 60) * 60;
    let x = still ? (driveOff != null ? -100 : w * 0.6) : driveOff != null ? baseX(t - driveOff) - 520 * driveOff * driveOff - 120 * driveOff : baseX(t);
    drawTaxi(g, x, hh - TAXI_Y + (still ? 0 : Math.sin(t * 9) * 0.6), headlight, still ? 0 : t);
  }
  function drawTaxi(g, x, y, headlight, t) { // 44 pt, facing left
    const R = (a, b, w, hh, col) => { g.fillStyle = col; g.fillRect(a, b, w, hh); };
    const beam = g.createLinearGradient(x, 0, x - 70, 0); beam.addColorStop(0, `rgba(255,242,191,${0.45 * headlight})`); beam.addColorStop(1, 'rgba(255,242,191,0)');
    g.fillStyle = beam; g.beginPath(); g.moveTo(x + 2, y - 9); g.lineTo(x - 70, y - 16); g.lineTo(x - 70, y + 2); g.closePath(); g.fill();
    g.fillStyle = '#F2C230'; g.beginPath(); g.roundRect(x, y - 14, 44, 10, 3); g.roundRect(x + 10, y - 22, 24, 9, 4); g.fill();
    R(x + 13, y - 20, 8, 6, '#262626'); R(x + 23, y - 20, 8, 6, '#262626'); R(x + 18, y - 25, 8, 3, '#F2F2F2');
    R(x + 2, y - 10, 40, 1.5, 'rgba(26,26,26,.6)');
    g.fillStyle = `rgba(255,242,191,${0.4 + 0.6 * headlight})`; g.beginPath(); g.ellipse(x + 1, y - 10.5, 2, 1.5, 0, 0, 2 * Math.PI); g.fill();
    R(x + 42, y - 12, 2, 3, 'rgba(255,66,69,.8)');
    [x + 10, x + 34].forEach(wx => {
      g.fillStyle = '#141414'; g.beginPath(); g.arc(wx, y - 3.5, 4.5, 0, 2 * Math.PI); g.fill();
      const a = -t * 12; g.strokeStyle = '#808080'; g.lineWidth = 1; g.beginPath();
      g.moveTo(wx - 3 * Math.cos(a), y - 3.5 - 3 * Math.sin(a)); g.lineTo(wx + 3 * Math.cos(a), y - 3.5 + 3 * Math.sin(a)); g.stroke();
    });
  }
  // StreetScene: the still city on one canvas, the moving bits on a second one at 30 fps. It holds while the
  // keyboard is up, while the tab is hidden and under Reduce Motion.
  function streetScene(host) {
    const cv = [document.createElement('canvas'), document.createElement('canvas')], g = cv.map(x => x.getContext('2d'));
    host.prepend(...cv);
    const s = { active: true, enabled: false, saved: false, savedAt: null };
    let w = 0, hh = 0, raf = 0, last = 0, seen = false;
    const pal = () => PAL((host.closest('.phone') || document.documentElement).getAttribute('data-theme') !== 'light');
    const now = () => Date.now() / 1000 - 978307200;
    const live = () => { if (w) drawLive(g[1], w, hh, pal(), currentCity(), reduceMotion() ? 0 : now(), s.enabled ? 1 : 0.35, s.savedAt == null ? null : now() - s.savedAt, reduceMotion()); };
    const city = () => { if (w) drawCity(g[0], w, hh, pal(), currentCity(), litDays(s.saved)); live(); };
    const tick = ts => {
      raf = 0;
      if (!host.isConnected) { if (seen) { mo.disconnect(); return; } } else seen = true;
      if (s.active && !document.hidden && !reduceMotion() && ts - last >= 32) { last = ts; live(); }
      raf = requestAnimationFrame(tick);
    };
    const mo = new MutationObserver(city);
    requestAnimationFrame(() => { const ph = host.closest('.phone'); if (ph) mo.observe(ph, { attributes: true, attributeFilter: ['data-theme'] }); });
    raf = requestAnimationFrame(tick);
    return {
      size(nw, nh) {
        if (nw === w && nh === hh) return;
        w = nw; hh = nh; const k = Math.max(2, window.devicePixelRatio || 1);
        cv.forEach((x, i) => { x.width = Math.round(w * k); x.height = Math.round(hh * k); x.style.height = hh + 'px'; g[i].setTransform(k, 0, 0, k, 0, 0); });
        city();
      },
      set(patch) { const lit = patch.saved && !s.saved; if (lit && !reduceMotion()) s.savedAt = now(); Object.assign(s, patch); if (lit) city(); else live(); }
    };
  }

  const SV_CHECK = '<svg class="xp-sv-check" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.8 4.4 4.7L19 6.5"/></svg>';
  // Form shell (streetSaveArea): the scrolling fields, the street with the full Save pinned to the bottom of
  // the screen, and the strip that rides on the keyboard. o: { ctx, label, onSave, caption, street, done }.
  // `done` puts the keyboard's Done toolbar under the strip (every form except Add Expense has it).
  function formShell(o) {
    const page = o.ctx.el, street = o.street !== false, H34 = 34, rideH = o.done ? 96 : 52;
    const root = h('<div class="xp-form"><div class="xp-form-body"></div><div class="xp-save-room"></div></div>');
    const body = root.firstElementChild, room = root.lastElementChild;
    const pill = cls => h(`<button class="xp-save ${cls}" disabled><span class="xp-sheen" aria-hidden="true"><i></i></span><span class="lb">${SV_CHECK}<span class="t"></span></span></button>`);
    const full = pill('full'), compact = pill('compact');
    const area = h(`<div class="xp-street-area${street ? '' : ' plain'}">${o.caption ? `<div class="xp-totalrow"><span>${esc(o.caption)}</span><b></b></div>` : ''}<div class="xp-scene"></div></div>`);
    const strip = h('<div class="xp-kbstrip" data-kb-ride><div class="in"><span class="amt"></span></div></div>');
    page.querySelectorAll(':scope > .xp-street-area, :scope > .xp-kbstrip').forEach(x => x.remove());
    strip.setAttribute('data-kb-ride-h', rideH);
    const sceneEl = area.querySelector('.xp-scene'), scene = street ? streetScene(sceneEl) : null;
    sceneEl.appendChild(full); strip.firstChild.appendChild(compact);
    if (o.done) {
      const tool = h(`<div class="tool"><button>${esc(L.done)}</button></div>`);
      tool.firstChild.addEventListener('pointerdown', e => e.preventDefault());
      tool.firstChild.addEventListener('click', () => UI.keyboard.hide());
      strip.classList.add('has-tool'); strip.appendChild(tool);
    }
    page.append(area, strip);
    [full, compact].forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('click', () => { if (!b.disabled && !s.saved) o.onSave(); }); });
    const s = { enabled: false, saved: false, up: false, amount: 0, label: o.label };
    let raf = 0;
    const place = () => {
      raf = 0;
      const sc = root.closest('.scroller'); if (!sc || !page.isConnected) return;
      const cs = getComputedStyle(sc), pad = parseFloat(cs.paddingBottom) || 0;
      if (s.up) { room.style.height = rideH + 'px'; return; }
      let areaH;
      if (street) {
        // the space under the fields, less the home indicator: 170 to 460 pt
        const target = Math.round(clampN(sc.clientHeight - parseFloat(cs.paddingTop) - body.offsetHeight - H34, 170, 460));
        const sceneH = Math.max(target - (o.caption ? 38 : 0), 170);
        sceneEl.style.height = sceneH + 'px'; scene.size(page.clientWidth, sceneH);
        areaH = sceneH + (o.caption ? 34 : 0);
      } else areaH = 76;
      room.style.height = Math.max(0, areaH + H34 - pad) + 'px';
    };
    const later = () => { if (!raf) raf = requestAnimationFrame(place); };
    const ro = new ResizeObserver(later); ro.observe(body); ro.observe(page);
    const paint = () => {
      [full, compact].forEach(b => { b.disabled = !s.enabled && !s.saved; b.classList.toggle('done', s.saved); b.querySelector('.t').textContent = s.label; b.setAttribute('aria-label', s.label); });
      const amt = strip.querySelector('.amt'), txt = moneyFull(s.amount);
      if (amt.textContent !== txt) { amt.textContent = txt; fitText(amt, 0.6); }
      amt.classList.toggle('off', !s.enabled && !s.saved);
      if (o.caption) area.querySelector('b').textContent = txt;
    };
    const keyboard = up => {
      if (up === s.up) return;
      s.up = up; clearTimeout(root._accT);
      page.classList.toggle('xp-kb', up); if (scene) scene.set({ active: !up });
      // the strip owns the rounded top of the keyboard until the keyboard is gone
      if (up) { root.classList.add('kb-acc-on'); place(); requestAnimationFrame(() => fitText(strip.querySelector('.amt'), 0.6)); }
      else root._accT = setTimeout(() => { root.classList.remove('kb-acc-on'); place(); }, 260);
    };
    page.classList.remove('xp-kb');
    root.addEventListener('kb:show', () => keyboard(true)); root.addEventListener('kb:hide', () => keyboard(false));
    page.addEventListener('kb:hide', () => keyboard(false));
    paint(); later();
    return { root, body,
      set(patch) { Object.assign(s, patch); if (scene && 'enabled' in patch) scene.set({ enabled: s.enabled }); paint(); },
      // one more window lights, the taxi drives off, then the page closes
      success() { s.saved = true; if (scene) scene.set({ saved: true }); paint(); return reduceMotion() ? 300 : 700; } };
  }
  // minimumScaleFactor: shrink one line of text to fit its box, down to `min` of its size
  function fitText(el, min) {
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize); let k = 1;
    while (el.clientWidth && el.scrollWidth > el.clientWidth + 0.5 && k > min) { k = Math.max(min, k - 0.04); el.style.fontSize = (base * k).toFixed(2) + 'px'; }
  }
  // StreetSectionHeader: label, then the figure 8 pt after the text, feet 1 pt under the baseline.
  const sectionHdr = (title, kind) => { const el = h(`<div class="xp-shdr"><span>${esc(title)}</span></div>`); if (kind) el.appendChild(figure(kind)); return el; };

  // Category Menu row (CategoryMenuRow).
  function categoryRow(getId, setId) {
    const row = h(`<div class="xp-frow btn cat" role="button"><span class="xp-lbl">${L.category}</span><span class="xp-val"></span><svg class="xp-updown" width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 5 L4.5 1.5 L8 5 M1 9 L4.5 12.5 L8 9"/></svg></div>`);
    const paint = () => {
      const c = cat(getId());
      row.querySelector('.xp-val').innerHTML = c ? `<span class="ci">${ic(c.icon || 'tag', 22)}</span><span class="nm">${esc(c.name)}</span>` : esc(L.select_category);
    };
    row.addEventListener('click', () => {
      const items = st().categories.map(c => ({ label: c.name, icon: c.icon || 'tag', checked: c.id === getId(), onTap: () => { setId(c.id); paint(); } }));
      if (items.length) items.push({ divider: true });
      items.push({ label: L.create_category, icon: 'plus-circle', onTap: () => createCategory(id => { setId(id); paint(); }) });
      openMenu(row, items);
    });
    paint();
    row._paint = paint;
    return row;
  }
  // CategoryManagementView belongs to the Settings screens. A category made there is picked in this form.
  function createCategory(pick) {
    const had = new Set(st().categories.map(c => c.id));
    const p = App.present('settings-categories', {}, { style: 'sheet' });
    if (p && p.then) p.then(() => { const made = st().categories.filter(c => !had.has(c.id)).pop(); if (made) pick(made.id); });
  }

  function datePill(value, opts) {
    opts = opts || {};
    const p = h(`<label class="xp-datepill"><span></span><input type="${opts.time ? 'time' : 'date'}"></label>`);
    const inp = p.querySelector('input'), span = p.querySelector('span');
    const show = () => { span.textContent = opts.time ? fmtTime(new Date('2000-01-01T' + (inp.value || '00:00'))) : fmtShort(fromYmd(inp.value)); };
    inp.value = value; if (opts.max) inp.max = opts.max; if (opts.min) inp.min = opts.min;
    inp.addEventListener('change', () => {
      if (!inp.value) inp.value = value;
      if (opts.max && inp.value > opts.max) inp.value = opts.max;
      if (opts.min && inp.value < opts.min) inp.value = opts.min;
      value = inp.value; show(); opts.onChange && opts.onChange(inp.value);
    });
    p.addEventListener('click', () => { try { inp.showPicker && inp.showPicker(); } catch (e) { /* */ } });
    show();
    p._set = v => { inp.value = v; value = v; show(); };
    p._input = inp;
    return p;
  }
  // A wrapping title field: Add grows with the text, Edit stops at 3 lines and scrolls.
  function growTA(ta, max) {
    const lim = max ? max * 22 : Infinity;
    ta.style.height = 'auto'; const full = ta.scrollHeight;
    ta.style.height = Math.min(full, lim) + 'px'; ta.style.overflowY = full > lim ? 'auto' : 'hidden';
  }
  // AmountFieldRow: currency code leading, a 30 pt display value trailing that shrinks to half to fit.
  function amountRow(initial, onChange) {
    const row = h(`<label class="xp-frow xp-amtrow"><span class="xp-amtcur">${esc(sym())}</span><input class="xp-amt" type="text" placeholder="0" aria-label="${esc(L.amount)}, ${esc(sym())}" autocomplete="off" enterkeyhint="done"></label>`);
    const inp = row.querySelector('input'); inp.value = initial || '';
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    const fit = () => fitText(inp, 0.5);
    bindAmount(inp, v => { fit(); onChange(v); });
    requestAnimationFrame(fit);
    row._input = inp; row._fit = fit;
    return row;
  }
  function toggle(checked, onChange) {
    const t = h(`<input type="checkbox" class="toggle xp-toggle" ${checked ? 'checked' : ''}>`);
    t.addEventListener('change', () => onChange(t.checked));
    return t;
  }

  // ---------- smart category suggestion ----------
  const FAMILIES = [
    { re: /food|eat|restaurant|cafe|café|dining|meal|lunch/i, words: ['lunch', 'dinner', 'breakfast', 'plov', 'osh', 'burger', 'pizza', 'cafe', 'restaurant', 'somsa', 'shashlik', 'lavash', 'food', 'evos', 'kfc'] },
    { re: /coffee/i, words: ['coffee', 'latte', 'cappuccino', 'espresso', 'tea'] },
    { re: /grocer|market|supermarket/i, words: ['grocer', 'korzinka', 'makro', 'havas', 'bread', 'milk', 'market', 'bazaar', 'eggs', 'vegetables', 'fruit'] },
    { re: /transport|taxi|car|fuel|travel/i, words: ['taxi', 'yandex', 'uber', 'bus', 'metro', 'fuel', 'petrol', 'gas', 'benzin', 'parking', 'train', 'flight'] },
    { re: /bill|utilit|home|rent|housing/i, words: ['rent', 'electric', 'water', 'gas bill', 'internet', 'utility', 'utilities', 'bill'] },
    { re: /phone|mobile|internet|telecom/i, words: ['beeline', 'ucell', 'uzmobile', 'mobiuz', 'phone', 'internet', 'data'] },
    { re: /health|pharm|medic/i, words: ['pharmacy', 'apteka', 'doctor', 'medicine', 'dentist', 'clinic', 'vitamin'] },
    { re: /entertain|fun|leisure|movie/i, words: ['cinema', 'movie', 'netflix', 'spotify', 'concert', 'game', 'youtube'] },
    { re: /shop|cloth|fashion/i, words: ['clothes', 'shoes', 'shirt', 'jacket', 'uzum', 'shopping', 'mall'] },
    { re: /educat|study|course|book/i, words: ['course', 'book', 'books', 'school', 'tuition', 'lesson', 'udemy'] },
    { re: /gift/i, words: ['gift', 'present', 'flowers', 'birthday'] },
    { re: /sport|gym|fitness/i, words: ['gym', 'fitness', 'yoga', 'pool', 'football'] }
  ];
  function suggestCategories(text) {
    const q = norm(text).trim();
    const out = new Map();
    if (!q) return { cats: [], price: null };
    const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'this', 'that', 'into', 'very', 'long', 'new', 'bir', 'uchun', 'va']);
    const words = q.split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
    // learned: earlier expenses whose title shares a word
    const hits = st().expenses.filter(e => { const t = norm(e.title); return t === q || words.some(w => t.split(/\s+/).some(tw => tw === w || (w.length >= 4 && tw.startsWith(w)) || (tw.length >= 4 && w.startsWith(tw)))); });
    const exact = hits.filter(e => norm(e.title) === q);
    const pool = exact.length ? exact : hits;
    pool.forEach(e => out.set(e.categoryId, (out.get(e.categoryId) || 0) + 1));
    const total = pool.length;
    const scored = [...out.entries()].filter(([id]) => cat(id)).map(([id, n]) => ({ c: cat(id), conf: exact.length ? Math.max(0.6, n / total) : 0.7 * n / total }));
    // keyword fallback by category family
    st().categories.forEach(c => {
      if (scored.some(s => s.c.id === c.id)) return;
      const fam = FAMILIES.find(f => f.re.test(c.name) || f.re.test(c.icon || ''));
      if (fam && fam.words.some(w => w.includes(' ') ? q.includes(w) : q.split(/\s+/).some(t => t === w || t === w + 's'))) scored.push({ c, conf: 0.65 });
      else if (norm(c.name).split(/\s+/).some(n => n.length > 2 && words.some(w => w.startsWith(n) || n.startsWith(w) && w.length > 2))) scored.push({ c, conf: 0.6 });
    });
    scored.sort((a, b) => b.conf - a.conf);
    let price = null;
    if (exact.length && scored.length) { // a price is suggested only for a title used before
      const freq = new Map(); pool.forEach(e => freq.set(e.amount, (freq.get(e.amount) || 0) + 1));
      price = [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0];
    }
    return { cats: scored.filter(x => x.conf >= 0.6).slice(0, 3), price: price > 0 ? price : null };
  }
  const guessCategoryId = text => { const s = suggestCategories(text).cats[0]; return s ? s.c.id : null; };

  // =====================================================================
  // Expenses tab (ExpenseListView). The app hides the navigation bar: the header, the search field and the
  // chips stay in place and only the list under them scrolls.
  // =====================================================================
  const XQ = { search: '', period: 'all', cats: [], start: new Date(), end: new Date() };
  const X = { selecting: false, sel: new Set(), undo: null, undoTimer: null, toast: null, limit: 40, dom: null, justAdded: new Set() };

  const periodTitle = () => XQ.period === 'all' ? L.all_time : XQ.period === 'custom' ? rangeText(XQ.start, XQ.end) : (QUICK.find(q => q[0] === XQ.period) || [, ''])[1];
  const hasFilters = () => XQ.period !== 'all' || XQ.cats.length > 0;
  function matchesPeriod(d) {
    const now = new Date(); d = new Date(d);
    switch (XQ.period) {
      case 'today': return sameDay(d, now);
      case 'yesterday': return sameDay(d, addDays(now, -1));
      case 'week': { const ws = weekStart(now); return d >= ws && d < addDays(ws, 7); }
      case 'month': return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      case 'custom': { const a = sod(XQ.start < XQ.end ? XQ.start : XQ.end), b = addDays(sod(XQ.start < XQ.end ? XQ.end : XQ.start), 1); return d >= a && d < b; }
      default: return true;
    }
  }
  function matchesSearch(e) {
    const q = norm(XQ.search).trim(); if (!q) return true;
    if (norm(e.title).includes(q)) return true;
    const c = cat(e.categoryId); if (c && norm(c.name).includes(q)) return true;
    if (/\d/.test(q) && /^[\d.,\s]+$/.test(q)) { const v = parseAmt(q); return v != null && Math.abs(e.amount - v) < 0.005; }
    return false;
  }
  function results() {
    return st().expenses.map((e, i) => [e, i])
      .filter(([e]) => (!XQ.cats.length || XQ.cats.includes(e.categoryId)) && matchesPeriod(e.date) && matchesSearch(e))
      .sort((a, b) => (new Date(b[0].date) - new Date(a[0].date)) || (b[1] - a[1]))
      .map(x => x[0]);
  }
  function groupsOf(list, limit) {
    const gs = []; let cur = null, shown = 0;
    for (const e of list) {
      const k = ymd(e.date);
      if (!cur || cur.key !== k) { if (shown >= limit) break; cur = { key: k, day: sod(e.date), items: [], total: 0 }; gs.push(cur); }
      cur.total += e.amount;
      if (shown < limit) { cur.items.push(e); shown++; }
    }
    return gs;
  }

  function archive(ids) {
    if (!ids.length) return;
    ids.forEach(id => Store.deleteExpense(id));
    X.undo = { ids: ids.slice() };
    clearTimeout(X.undoTimer);
    X.undoTimer = setTimeout(() => { X.undo = null; xPaintDock(); }, 5000);
    xPaintDock();
  }
  function undo() {
    if (!X.undo) return;
    const ids = X.undo.ids; X.undo = null; clearTimeout(X.undoTimer);
    ids.forEach(id => X.justAdded.add(id)); // restored rows open up in the list
    ids.forEach(id => Store.restoreExpense(id));
    xPaintDock();
  }
  const mounted = () => !!X.dom && (X.dom.building || X.dom.root.isConnected);

  // ---------- parts shared by the two list tabs (Expenses, Recurring) ----------
  // Header: 46 pt title, summary line, round buttons at the bottom right.
  function tabHead(title) {
    const head = h(`<header class="xp-head"><div class="xp-headtext"><h1 class="xp-title"><span>${esc(title)}</span></h1><div class="xp-sub"></div></div><div class="xp-navbtns"></div></header>`);
    return { head, title: head.querySelector('.xp-title'), sub: head.querySelector('.xp-sub'), nav: head.querySelector('.xp-navbtns') };
  }
  const circleBtn = (label, html, onTap, filled) => {
    const b = h(`<button class="xp-circle${filled ? ' filled' : ''}" aria-label="${esc(label)}">${html}</button>`);
    b.addEventListener('click', () => onTap(b)); return b;
  };
  const headText = (label, onTap, cls) => { const b = h(`<button class="xp-headbtn${cls ? ' ' + cls : ''}">${esc(label)}</button>`); b.addEventListener('click', () => { if (!b.disabled) onTap(); }); return b; };
  const selMark = (on, enter) => `<span class="xp-selmark${on ? ' on' : ''}${enter ? ' ' + enter : ''}">${on ? ic('check', 12) : ''}</span>`;
  const DOTS = '<svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><circle cx="4" cy="11" r="2.05"/><circle cx="11" cy="11" r="2.05"/><circle cx="18" cy="11" r="2.05"/></svg>';
  const MIC = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.1" y="2.2" width="7.8" height="13" rx="3.9" fill="currentColor"/><path d="M4.9 10.6v1.1a7.1 7.1 0 0 0 14.2 0v-1.1M12 18.9v2.7M8.2 21.7h7.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const emptyBlock = (title, message, action, onTap) => {
    const e = h(`<div class="xp-empty"><h2>${esc(title)}</h2>${message ? `<p>${esc(message)}</p>` : ''}${action ? `<button class="xp-pillbtn">${esc(action)}</button>` : ''}</div>`);
    if (action) e.querySelector('button').addEventListener('click', onTap);
    return e;
  };
  // Keep the list where it was when the page is drawn again.
  const keepScroll = (el, y) => { if (y) Promise.resolve().then(() => { el.scrollTop = y; }); };

  function xPaint() {
    if (!mounted()) return;
    const empty = !st().expenses.length;
    if (empty !== X.dom.empty) { X.dom.ctx && X.dom.ctx.rerender(); return; }
    X.dom.results = empty ? [] : results();
    // rows hidden by a filter must not stay selected
    if (X.sel.size) { const vis = new Set(X.dom.results.map(e => e.id)); [...X.sel].forEach(id => { if (!vis.has(id)) X.sel.delete(id); }); }
    xPaintNav(); xPaintSub();
    if (!empty) { xPaintChips(); xPaintList(); }
    xPaintDock();
  }
  // A new query starts at the top of the list, without an animation.
  function xQuery() { X.limit = 40; xPaint(); if (X.dom && X.dom.scroll) X.dom.scroll.scrollTop = 0; }

  // The shopper beside the title: paces a 40 pt lane, 20 pt clear of the word. One element per session, so the
  // walk-in plays once; gone while selecting and when it does not fit before the buttons.
  function titleFigure() {
    const box = X.dom.title, cur = box.querySelector('.xp-fig');
    if (X.selecting) { if (cur) cur.remove(); return; }
    if (cur) return;
    const fresh = !X.titleFig;
    if (fresh) X.titleFig = figure('shopper', { paces: true, pace: 40, walkIn: true });
    X.titleFig.classList.add('xp-titlefig');
    box.appendChild(X.titleFig);
    if (!fresh && !reduceMotion() && X.titleFig._fig) { FIGS.add(X.titleFig._fig); figKick(); }
  }
  function xPaintSub() {
    const r = X.dom.results || [], sub = X.dom.sub;
    if (X.selecting) sub.textContent = fmt(L.selected, X.sel.size);
    else if (!st().expenses.length) sub.textContent = '';
    else sub.textContent = `${periodTitle()} · ${plural(r.length, L.item_one, L.items)} · ${money(r.reduce((s, e) => s + e.amount, 0))}`;
    sub.hidden = !sub.textContent;
    requestAnimationFrame(() => fitText(sub, 0.8));
  }
  function xPaintNav() {
    const box = X.dom.nav; box.innerHTML = '';
    titleFigure();
    if (X.selecting) {
      const r = X.dom.results || [], all = r.length > 0 && r.length === X.sel.size;
      const sa = headText(all ? L.deselect_all : L.select_all, () => { if (all) X.sel.clear(); else r.forEach(e => X.sel.add(e.id)); xPaint(); }, 'medium');
      sa.disabled = !r.length;
      box.append(sa, headText(L.done, endSelection, 'last'));
      return;
    }
    if (st().expenses.length) box.appendChild(circleBtn(L.filter, ic('funnel', 22) + (hasFilters() ? '<span class="xp-dot"></span>' : ''),
      () => App.present('expense-filter', {}, { style: 'sheet', detents: ['medium', 'large'] })));
    box.appendChild(circleBtn(L.more, DOTS, b => {
      const items = [];
      if ((X.dom.results || []).length) items.push({ label: L.select, icon: 'check-circle', noCheckCol: true, onTap: () => { X.selecting = true; X.selEnter = true; X.sel.clear(); xPaint(); X.selEnter = false; } });
      const n = (st().deleted || []).length;
      items.push({ label: L.deleted_expenses, sub: n ? plural(n, L.item_one, L.items) : '', icon: 'trash', noCheckCol: true, onTap: () => App.push('deleted-expenses') });
      openMenu(b, items);
    }));
  }
  function endSelection() { X.selecting = false; X.sel.clear(); xPaint(); }

  function scrollChip(box, chip, trailing) {
    if (!chip) return;
    const l = chip.offsetLeft, w = chip.offsetWidth, view = box.clientWidth;
    box.scrollTo({ left: Math.max(0, trailing ? l + w - view : l + w / 2 - view / 2), behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
  function xPaintChips() {
    const box = X.dom.chips, was = box._was || {}; box.innerHTML = '';
    box.classList.toggle('disabled', X.selecting);
    QUICK.forEach(([k, label]) => {
      const c = h(`<button class="xp-chip${XQ.period === k ? ' on' : ''}"><i>${esc(label)}</i></button>`);
      c.addEventListener('click', () => { XQ.period = k; xQuery(); });
      box.appendChild(c);
    });
    const cu = h(`<button class="xp-chip${XQ.period === 'custom' ? ' on' : ''}"><i>${ic('calendar', 14)}<span>${esc(XQ.period === 'custom' ? rangeText(XQ.start, XQ.end) : L.custom_range)}</span></i></button>`);
    cu.addEventListener('click', () => App.present('expense-range', {}, { style: 'sheet', detents: ['fraction:0.85'] }));
    box.appendChild(cu);
    let cc = null;
    if (XQ.cats.length) {
      const names = st().categories.filter(c => XQ.cats.includes(c.id)).map(c => c.name);
      cc = h(`<button class="xp-chip on"><i><span>${esc(names.length === 1 ? names[0] : fmt(L.cats_count, names.length))}</span><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M1.2 1.2l7.6 7.6M8.8 1.2 1.2 8.8"/></svg></i></button>`);
      cc.addEventListener('click', () => {
        cc.classList.add('out');
        setTimeout(() => { XQ.cats = []; xQuery(); }, reduceMotion() ? 0 : 250);
      });
      box.appendChild(cc);
    }
    // the chosen period moves to the middle, a new category chip into view at the end
    const key = XQ.period, has = !!XQ.cats.length;
    if (was.key !== undefined && (was.key !== key || (has && !was.has))) requestAnimationFrame(() => scrollChip(box, has && !was.has ? cc : box.querySelector('.xp-chip.on'), has && !was.has));
    box._was = { key, has };
  }

  function expenseRow(e) {
    const c = catOr(e.categoryId), d = new Date(e.date);
    const timed = d.getHours() !== 0 || d.getMinutes() !== 0, on = X.sel.has(e.id);
    const inserted = X.justAdded.delete(e.id); // play the insert once
    const row = h(`<div class="xp-row${X.selecting && on ? ' selected' : ''}${inserted ? ' xp-row-in' : ''}" data-id="${esc(e.id)}" role="button">
      ${X.selecting ? selMark(on, X.selEnter ? 'enter' : '') : ''}<span class="xp-ricon">${ic(c.icon || 'tag', 18)}</span>
      <span class="xp-rtext"><div class="xp-rtitle">${esc((e.title || '').trim() || L.untitled)}</div><div class="xp-rsub">${esc(c.name)}${timed ? ' · ' + esc(fmtTime(d)) : ''}</div></span>
      <span class="xp-ramt">${esc(money(e.amount))}</span></div>`);
    guardTap(row, () => {
      if (voiceBusy()) return;
      if (X.selecting) { on ? X.sel.delete(e.id) : X.sel.add(e.id); xPaint(); return; }
      App.present('edit-expense', { id: e.id }, { style: 'cover' });
    });
    onLongPress(row, () => {
      if (X.selecting) return;
      contextMenu(row, [
        { label: L.edit, icon: 'pencil', noCheckCol: true, onTap: () => { if (!voiceBusy()) App.present('edit-expense', { id: e.id }, { style: 'cover' }); } },
        { label: L.add_again, icon: 'plus-on-square', noCheckCol: true, onTap: () => {
          const had = new Set(st().expenses.map(x => x.id));
          X.expectNew = had; Store.addExpense({ title: e.title, amount: e.amount, categoryId: e.categoryId, date: new Date().toISOString(), note: '', source: 'manual' });
        } },
        { divider: true },
        { label: L.del, icon: 'trash', noCheckCol: true, destructive: true, onTap: () => { const w = row.closest('.swipe-wrap') || row; w.classList.add('xp-row-out'); setTimeout(() => archive([e.id]), reduceMotion() ? 0 : 300); } }
      ]);
    });
    return row;
  }

  function xPaintList() {
    const box = X.dom.list, sc = X.dom.scroll, y = sc.scrollTop; box.innerHTML = '';
    const r = X.dom.results;
    // "Add Again Today": the copy opens up in the list
    if (X.expectNew) { r.forEach(e => { if (!X.expectNew.has(e.id)) X.justAdded.add(e.id); }); X.expectNew = null; }
    X.dom.root.classList.toggle('no-results', !r.length);
    if (!r.length) {
      const q = XQ.search.trim(), only = q && !hasFilters();
      box.appendChild(emptyBlock(q ? fmt(L.no_results, q) : L.no_found, only ? L.no_results_body : q ? fmt(L.no_matches_in, q, periodTitle()) : fmt(L.nothing_in, periodTitle()),
        only ? null : L.clear_filters, () => { XQ.period = 'all'; XQ.cats = []; XQ.search = ''; X.dom.searchInput.value = ''; X.dom.searchBox.classList.remove('has-text'); xQuery(); }));
      return;
    }
    groupsOf(r, X.limit).forEach(g => {
      const sec = h(`<section class="xp-group"><div class="xp-dayhdr"><span class="xp-daytitle">${esc(dayTitle(g.day))}</span><span class="xp-daytotal">${esc(money(g.total))}</span></div><div class="xp-card"></div></section>`);
      const card = sec.querySelector('.xp-card');
      g.items.forEach(e => {
        const row = expenseRow(e);
        card.appendChild(X.selecting ? row : swipeRow(row, [{ label: L.del, icon: 'trash', onTap: () => archive([e.id]) }], { full: 'remove', enabled: () => !X.selecting }));
      });
      box.appendChild(sec);
    });
    if (r.length > X.limit) {
      const more = h(`<div class="xp-loadmore"><span class="xp-spinner"></span>${esc(L.loading_more)}</div>`);
      box.appendChild(more);
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); X.limit += 60; xPaintList(); } });
      io.observe(more);
    }
    if (sc.scrollTop !== y) sc.scrollTop = y;
    requestAnimationFrame(() => box.querySelectorAll('.xp-ramt').forEach(a => { if (a.scrollWidth > a.clientWidth) fitText(a, 0.7); }));
  }

  const selectionBar = (n, small, onDelete) => {
    const bar = h(`<div class="xp-glassbar"><div class="xp-gtext">${esc(fmt(L.selected, n))}${small ? `<small>${esc(small)}</small>` : ''}</div>
      <button class="xp-redpill" ${n ? '' : 'disabled'}>${ic('trash', 18)}${esc(L.del)}</button></div>`);
    bar.querySelector('button').addEventListener('click', onDelete);
    return bar;
  };
  function xPaintDock() {
    if (!mounted()) return;
    const dock = X.dom.dock, hadBar = !!dock.querySelector('.xp-glassbar:not(.xp-undobar)'); dock.innerHTML = '';
    if (X.selecting) {
      if (X.toast) { X.toast.remove(); X.toast = null; }
      const sel = (X.dom.results || []).filter(e => X.sel.has(e.id));
      const bar = selectionBar(sel.length, sel.length ? money(sel.reduce((s, e) => s + e.amount, 0)) : '', () => {
        const ids = sel.map(e => e.id);
        X.selecting = false; X.sel.clear(); archive(ids); xPaint();
      });
      if (!hadBar) bar.classList.add('rise');
      dock.appendChild(bar);
      return;
    }
    // Undo toast (ExpenseListView.undoToast). The page is drawn again on every store change, so the toast is one
    // element kept across renders (X.toast): a repaint or a new batch only updates its text. Enter and exit run
    // as Web Animations, which survive the re-append: .move(edge: .bottom) + .opacity; Reduce Motion = opacity.
    let t = X.toast;
    const rm = reduceMotion();
    const away = rm ? { opacity: 0 } : { opacity: 0, transform: 'translateY(180px)' };
    const here = rm ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0)' };
    if (X.undo) {
      if (!t || t._leaving) {
        if (t) t.remove();
        t = h(`<div class="xp-glassbar xp-undobar">${ic('trash', 18)}<div class="xp-gtext"></div><button class="xp-undo">${esc(L.undo)}</button></div>`);
        t.querySelector('button').addEventListener('click', undo);
        X.toast = t;
        t.style.opacity = '0';
        requestAnimationFrame(() => {
          t.style.opacity = '';
          if (t.animate && t.isConnected) t.animate([away, here], { duration: rm ? 200 : 500, easing: rm ? 'ease-in-out' : 'cubic-bezier(.32,.72,0,1)', fill: 'backwards' });
        });
      }
      t.querySelector('.xp-gtext').textContent = fmt(L.moved, X.undo.ids.length);
      dock.appendChild(t);
    } else if (t) {
      if (!t._leaving) {
        t._leaving = true;
        t.style.pointerEvents = 'none';
        const done = () => { t.remove(); if (X.toast === t) X.toast = null; };
        if (t.animate) t.animate([here, away], { duration: rm ? 200 : 500, easing: rm ? 'ease-in-out' : 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).finished.then(done, done);
        else done();
      }
      if (t.isConnected || X.toast === t) dock.appendChild(t);
    }
    // Entry bar (ExpenseEntryBar, compact): while the voice runs the Add pill is off; the mic is the one stop control
    const busy = voiceBusy(), rec = voice.state === 'rec', proc = voice.state === 'proc';
    const entry = h(`<div class="xp-entry"><button class="xp-addbtn" ${busy ? 'disabled' : ''}>${ic('plus', 16)}<span>${esc(L.add_expense)}</span></button>
      <button class="xp-mic${rec ? ' rec' : ''}" ${proc ? 'disabled' : ''} aria-label="${rec ? 'Stop recording' : proc ? 'Preparing expense' : 'Add expense by voice'}">${rec ? '<span class="xp-stop"></span>' : proc ? '<span class="xp-spinner"></span>' : MIC}</button></div>`);
    entry.querySelector('.xp-addbtn').addEventListener('click', () => App.present('add-expense', {}, { style: 'cover' }));
    entry.querySelector('.xp-mic').addEventListener('click', () => { if (voice.state === 'idle') voiceStart(); else if (rec) voiceStop(); });
    dock.appendChild(entry);
  }

  // ---------- inline voice (InlineVoiceExpenseController) ----------
  // Recording and preparing show only on the mic. A card at the top appears when it needs an answer (no
  // microphone access, a failed request with Try again); a short line that needs none is a pill that hides
  // itself after 3 s. The header fades away behind either one. `outcome` picks how the next voice input ends:
  // ExpenseScreens.voice('mic' | 'silent' | 'none' | 'currency' | 'person' | 'retry'), or ?voice=... in the URL.
  const voice = { state: 'idle', t: 0, nt: 0, card: null, notice: null, items: null, outcome: null };
  const voiceBusy = () => voice.state !== 'idle';
  const voiceSet = patch => { Object.assign(voice, patch); xPaintVoice(); xPaintDock(); };
  function xPaintVoice() {
    if (!mounted()) return;
    const a = X.dom.voice, want = voice.state !== 'idle' ? null : voice.card ? 'card:' + voice.card : voice.notice ? 'pill:' + voice.notice : null;
    X.dom.root.classList.toggle('xp-covered', !!want);
    const cur = a.querySelector(':scope > :not(.leaving)');
    if (cur && cur._key === want) return;
    if (cur) { cur.classList.add('leaving'); setTimeout(() => cur.remove(), reduceMotion() ? 0 : 250); }
    if (!want) return;
    let el;
    if (voice.card) {
      const retry = voice.card === 'retry';
      el = h(`<div class="xp-voicecard"><div class="hd"><span class="xp-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b>${esc(retry ? L.v_retry_title : L.v_title)}</b>
        <button class="xp-vclose" aria-label="Cancel voice entry"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M1.2 1.2l9.6 9.6M10.8 1.2 1.2 10.8"/></svg></button></div>
        <div class="bd"><p>${esc(retry ? L.v_retry : L.v_mic)}</p>${retry ? `<button class="again">${esc(L.v_again)}</button>` : ''}</div></div>`);
      el.querySelector('.xp-vclose').addEventListener('click', voiceCancel);
      if (retry) el.querySelector('.again').addEventListener('click', () => { voice.outcome = null; voiceSet({ card: null, state: 'proc' }); voice.t = setTimeout(voiceEnd, 1000); });
    } else {
      el = h(`<div class="xp-notice" role="status">${esc(voice.notice)}</div>`);
      el.addEventListener('click', () => { clearTimeout(voice.nt); voiceSet({ notice: null }); });
    }
    el._key = want;
    a.appendChild(el);
  }
  function voiceNotice(text) {
    clearTimeout(voice.nt);
    voiceSet({ state: 'idle', notice: text });
    voice.nt = setTimeout(() => voiceSet({ notice: null }), 3000);
  }
  function voiceStart() {
    clearTimeout(voice.nt);
    if (voice.outcome === 'mic') { voice.outcome = null; voiceSet({ notice: null, card: 'mic' }); return; }
    voiceSet({ state: 'rec', card: null, notice: null });
    voice.t = setTimeout(voiceStop, 2300);
  }
  function voiceStop() {
    clearTimeout(voice.t); if (voice.state !== 'rec') return;
    voiceSet({ state: 'proc' });
    voice.t = setTimeout(voiceEnd, 1000);
  }
  function voiceEnd() {
    const how = voice.outcome; voice.outcome = null;
    if (how === 'silent') return voiceNotice(L.v_silent);
    if (how === 'none') return voiceNotice(L.v_none);
    if (how === 'currency') return voiceNotice(fmt(L.v_currency, sym()));
    if (how === 'person') return voiceNotice(L.v_person);
    if (how === 'retry') return voiceSet({ state: 'idle', card: 'retry' });
    voiceSet({ state: 'idle' });
    openVoiceResult(sampleVoiceItems());
  }
  function voiceCancel() { clearTimeout(voice.t); clearTimeout(voice.nt); voiceSet({ state: 'idle', card: null, notice: null }); }
  function sampleVoiceItems() {
    // "Taxi twenty five thousand, lunch with the team eighty five thousand, and coffee eighteen thousand yesterday"
    const y = addDays(new Date(), -1);
    return [
      { title: 'Taxi', amount: 25000, categoryId: guessCategoryId('taxi'), date: new Date() },
      { title: 'Lunch with the team', amount: 85000, categoryId: guessCategoryId('lunch'), date: new Date() },
      { title: 'Coffee', amount: 18000, categoryId: guessCategoryId('coffee'), date: y, dateExpression: 'yesterday' }
    ];
  }
  function openVoiceResult(items) { voice.items = items; App.present('voice-result', { items }, { style: 'cover' }); }
  try { voice.outcome = new URLSearchParams(location.search).get('voice'); } catch (e) { /* */ }
  window.ExpenseScreens = { voice: how => { voice.outcome = how || null; voiceStart(); if (voice.state === 'rec') voiceStop(); } };

  App.register('expenses', {
    title: '', chrome: false, tab: 1, live: true,
    render(params, ctx) {
      const empty = !st().expenses.length, old = X.dom && !X.dom.empty && !empty ? X.dom : null;
      const y = old ? old.scroll.scrollTop : 0, cx = old ? old.chips.scrollLeft : 0;
      const root = h('<div class="xp-tab"></div>'), hd = tabHead(L.expenses);
      X.dom = { root, ctx, empty, building: true, title: hd.title, sub: hd.sub, nav: hd.nav };
      root.appendChild(hd.head);
      if (empty) {
        X.selecting = false; X.sel.clear();
        const em = h('<div class="xp-emptytop"></div>');
        em.append(streetEl('walker'), emptyBlock(L.empty_title, L.empty_body));
        root.appendChild(em);
      } else {
        const search = h(`<label class="xp-gsearch${XQ.search ? ' has-text' : ''}">${ic('magnifying-glass', 19)}<input type="search" placeholder="${esc(L.search_expenses)}" autocapitalize="none" enterkeyhint="search"><button class="xp-clear" aria-label="Clear">${ic('x-mark', 18)}</button></label>`);
        const input = search.querySelector('input'); input.value = XQ.search;
        input.addEventListener('input', () => { XQ.search = input.value; search.classList.toggle('has-text', !!input.value); xQuery(); });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
        search.querySelector('.xp-clear').addEventListener('click', e => { e.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); });
        const chips = h('<div class="xp-chips"></div>');
        const wrap = h('<div class="xp-lwrap"><div class="scroller"><div class="scroll-inner"><div class="xp-list"></div></div></div></div>');
        root.append(search, chips, wrap);
        const scroll = wrap.firstElementChild;
        if (old) chips._was = old.chips._was;
        scroll.addEventListener('scroll', () => { if (UI.keyboard && UI.keyboard.isShown() && document.activeElement === input) UI.keyboard.hide(); }, { passive: true });
        Object.assign(X.dom, { chips, scroll, list: wrap.querySelector('.xp-list'), searchInput: input, searchBox: search });
      }
      const dock = h('<div class="xp-dock"></div>'), va = h('<div class="xp-voice-anchor"></div>');
      root.append(dock, va);
      X.dom.dock = dock; X.dom.voice = va;
      xPaint(); xPaintVoice();
      if (old) { keepScroll(X.dom.scroll, y); if (cx) Promise.resolve().then(() => { X.dom.chips.scrollLeft = cx; }); }
      X.dom.building = false;
      return root;
    },
    onShow() { xPaint(); },
    onHide() { voiceCancel(); }
  });

  // ---------- Filter sheet (ExpenseFilterSheet) ----------
  let fDraft = null, fReset = null;
  function fPaintReset() { if (fReset && fDraft) fReset.disabled = !(fDraft.period !== 'all' || fDraft.cats.length); }
  App.register('expense-filter', {
    title: L.filter, largeTitle: false,
    navLeft() { fReset = navText(L.reset, () => { fDraft.period = 'all'; fDraft.cats = []; fDraft.paint(); }, { medium: true }); fPaintReset(); return fReset; },
    navRight() { return navText(L.done, () => { XQ.period = fDraft.period; XQ.cats = fDraft.cats.slice(); App.dismiss(); xQuery(); }); },
    render(params, ctx) {
      ctx.el.classList.add('xp-ground');
      fDraft = { period: XQ.period, cats: XQ.cats.slice() };
      const root = h('<div class="xp-form-body"></div>');
      const lead = (icon, label) => `<span class="li">${ic(icon, 20)}</span><span class="xp-lbl">${esc(label)}</span>`;
      const checkRow = (html, on, onTap, ico) => {
        const r = h(`<div class="xp-frow btn${ico ? ' ico' : ''}" role="button">${html}${on ? '<svg class="xp-check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.2 8.8 3.7 4.3L13.6 2.9"/></svg>' : ''}</div>`);
        r.addEventListener('click', onTap); return r;
      };
      const head = t => { const e = sectionHdr(t); e.classList.add('silver'); return e; };
      fDraft.paint = () => {
        root.innerHTML = '';
        const c1 = h('<div class="xp-fcard"></div>');
        QUICK.forEach(([k, label]) => c1.appendChild(checkRow(`<span class="xp-lbl">${esc(label)}</span>`, fDraft.period === k, () => { fDraft.period = k; fDraft.paint(); })));
        const cr = h(`<div class="xp-frow btn ico" role="button">${lead('calendar-days', L.custom_date_range)}${fDraft.period === 'custom' ? `<span class="xp-val silver">${esc(rangeText(XQ.start, XQ.end))}</span>` : ''}<svg class="xp-chev" width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.4 1.4 5 5.1-5 5.1"/></svg></div>`);
        cr.addEventListener('click', () => { XQ.cats = fDraft.cats.slice(); Promise.resolve(App.dismiss()).then(() => { xQuery(); App.present('expense-range', {}, { style: 'sheet', detents: ['fraction:0.85'] }); }); });
        c1.appendChild(cr);
        const c2 = h('<div class="xp-fcard"></div>');
        const cats = st().categories.slice().sort((a, b) => a.name.localeCompare(b.name));
        if (!cats.length) c2.appendChild(h(`<div class="xp-frow"><span class="xp-val">${esc(L.no_categories)}</span></div>`));
        else {
          c2.appendChild(checkRow(`<span class="xp-lbl">${esc(L.all_categories)}</span>`, !fDraft.cats.length, () => { fDraft.cats = []; fDraft.paint(); }));
          cats.forEach(c => c2.appendChild(checkRow(lead(c.icon || 'tag', c.name), fDraft.cats.includes(c.id), () => {
            const i = fDraft.cats.indexOf(c.id); i < 0 ? fDraft.cats.push(c.id) : fDraft.cats.splice(i, 1); fDraft.paint();
          }, true)));
        }
        root.append(head(L.time_period), c1, head(L.category), c2, h(`<div class="xp-ffoot silver">${esc(L.filter_hint)}</div>`));
        fPaintReset();
      };
      fDraft.paint();
      return root;
    }
  });

  // ---------- Custom date range sheet (CalendarPickerView) ----------
  let rDraft = null;
  App.register('expense-range', {
    title: L.custom_date_range, largeTitle: false,
    navLeft() { return cancelNav(); },
    navRight() { return navText(L.done, () => { XQ.start = rDraft.a; XQ.end = rDraft.b; XQ.period = 'custom'; App.dismiss(); xQuery(); }); },
    render(params, ctx) {
      ctx.el.classList.add('xp-ground');
      rDraft = { a: sod(XQ.start), b: sod(XQ.end), step: 'start', month: new Date(XQ.start.getFullYear(), XQ.start.getMonth(), 1) };
      const root = h('<div class="xp-cal"></div>');
      const card = (which, label, d) => `<button class="xp-cal-card${rDraft.step === which ? ' on' : ''}" data-s="${which}"><small><i></i>${esc(label)}</small><b>${esc(fmtShort(d))}</b></button>`;
      const paint = () => {
        const { a, b, step, month } = rDraft, days = Math.max(dayDiff(a, b), 0) + 1, first = weekStartsMonday() ? 1 : 0;
        let html = `<div class="xp-cal-instr">${ic('calendar-days', 18)}<span>${esc(step === 'start' ? L.instr1 : L.instr2)}</span></div>
          <div class="xp-cal-cards">${card('start', L.date_from, a)}<span class="ar">${ic('arrow-right', 15)}</span>${card('end', L.date_to, b)}</div>
          <div class="xp-cal-len">${ic('arrows-right-left', 18)}<span>${days} ${days === 1 ? 'day' : 'days'}</span><button data-reset>${ic('arrow-path', 14)}${esc(L.reset)}</button></div>
          <div class="xp-cal-grid"><div class="xp-cal-nav"><button class="xp-circle" data-m="-1" aria-label="Previous month">${ic('chevron-left', 22)}</button>
          <span>${esc(month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</span>
          <button class="xp-circle" data-m="1" aria-label="Next month">${ic('chevron-right', 22)}</button></div><div class="xp-cal-week">`;
        const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 0; i < 7; i++) html += `<span>${names[(i + first) % 7]}</span>`;
        html += '</div><div class="xp-cal-days">';
        // 41 slots, so the grid always has six rows
        const lead = (month.getDay() - first + 7) % 7, n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        for (let i = 0; i < 41; i++) {
          const d = i - lead + 1;
          if (d < 1 || d > n) { html += '<span></span>'; continue; }
          const dt = new Date(month.getFullYear(), month.getMonth(), d);
          const sel = sameDay(dt, a) || sameDay(dt, b), inR = !sel && dt > a && dt < b;
          html += `<button data-d="${ymd(dt)}" class="${sel ? 'sel' : ''}${inR ? 'range' : ''}${sameDay(dt, new Date()) ? ' today' : ''}"><span>${d}</span></button>`;
        }
        root.innerHTML = html + '</div></div>';
        root.querySelectorAll('[data-s]').forEach(x => x.addEventListener('click', () => { rDraft.step = x.dataset.s; paint(); }));
        root.querySelector('[data-reset]').addEventListener('click', () => { rDraft.a = sod(XQ.start); rDraft.b = sod(XQ.end); rDraft.step = 'start'; paint(); });
        root.querySelectorAll('[data-m]').forEach(x => x.addEventListener('click', () => { rDraft.month = addMonths(rDraft.month, +x.dataset.m); paint(); }));
        root.querySelectorAll('[data-d]').forEach(x => x.addEventListener('click', () => {
          const d = fromYmd(x.dataset.d);
          if (rDraft.step === 'start') { rDraft.a = d; if (rDraft.b < d) rDraft.b = d; rDraft.step = 'end'; }
          else if (d < rDraft.a) { rDraft.a = d; rDraft.b = d; rDraft.step = 'end'; }
          else { rDraft.b = d; rDraft.step = 'start'; }
          paint();
        }));
      };
      paint();
      return root;
    }
  });

  // =====================================================================
  // Add expense (cover)
  // =====================================================================
  App.register('add-expense', {
    title: L.add_expense, largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params, ctx) {
      params = params || {};
      const s = { title: '', amount: '', catId: params.categoryId || (st().categories[0] && st().categories[0].id) || null,
        chose: false, date: ymd(new Date()), sugg: { cats: [], price: null }, usedCat: false, usedPrice: false, saved: false };
      const shell = formShell({ ctx, label: L.save, onSave: save });
      const { root, body } = shell;
      body.appendChild(sectionHdr(L.details, 'cyclist'));
      const aRow = amountRow('', v => { s.amount = v; check(); });
      const amt = aRow._input;
      const card = h('<div class="xp-fcard"></div>');
      const tRow = h(`<div class="xp-frow col"><textarea rows="1" placeholder="${esc(L.title_ph)}" enterkeyhint="next"></textarea><div class="xp-sugwrap"></div></div>`);
      const ta = tRow.querySelector('textarea'), sugWrap = tRow.querySelector('.xp-sugwrap');
      const cRow = categoryRow(() => s.catId, id => { s.catId = id; s.chose = true; check(); });
      const dRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.date)}</span></div>`);
      dRow.appendChild(datePill(s.date, { max: ymd(new Date()), onChange: v => { s.date = v; } }));
      card.append(tRow, aRow, cRow, dRow);
      body.appendChild(card);

      // While saving (window lights) the button keeps its enabled look; repeat taps are ignored.
      const check = () => { shell.set({ enabled: s.saved || !!(s.title.trim() && validAmt(s.amount) && cat(s.catId)), amount: validAmt(s.amount) || 0 }); };
      const paintSugg = () => {
        const cats = s.usedCat ? [] : s.sugg.cats, price = s.usedPrice ? null : s.sugg.price;
        sugWrap.innerHTML = '';
        if (!cats.length && price == null) return;
        const bar = h(`<div class="xp-sugg"><span class="xp-spark">${ic('sparkles', 11)}</span></div>`);
        if (price != null) {
          const p = h(`<button class="xp-schip">${esc(money(price))}</button>`);
          p.addEventListener('click', () => { amt.value = formatValue(price); aRow._fit(); s.amount = amt.value; s.usedPrice = true; paintSugg(); check(); });
          bar.appendChild(p);
        }
        cats.forEach(x => {
          const b = h(`<button class="xp-schip">${ic(x.c.icon || 'tag', 13)}${esc(x.c.name)}</button>`);
          b.addEventListener('click', () => { s.catId = x.c.id; s.chose = true; s.usedCat = true; cRow._paint(); paintSugg(); check(); });
          bar.appendChild(b);
        });
        sugWrap.appendChild(bar);
      };
      let deb = null;
      ta.addEventListener('input', () => {
        if (/\n/.test(ta.value)) ta.value = ta.value.replace(/\n+/g, ' ');
        growTA(ta);
        s.title = ta.value; check();
        clearTimeout(deb);
        deb = setTimeout(() => {
          s.usedCat = false; s.usedPrice = false;
          const q = s.title.replace(/\s+/g, ' ').trim();
          s.sugg = q && st().expenses.length >= 3 ? suggestCategories(q) : { cats: [], price: null };
          // auto-apply only a strong match, and never over a category the user picked
          if (!s.chose && s.sugg.cats[0] && s.sugg.cats[0].conf >= 0.8) { s.catId = s.sugg.cats[0].c.id; cRow._paint(); check(); }
          paintSugg();
        }, 200);
      });
      ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); amt.focus(); } });

      function save() {
        if (s.saved) return;
        const v = validAmt(s.amount); if (!v || !cat(s.catId) || !s.title.trim()) return;
        const now = new Date(), d = fromYmd(s.date); d.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
        const draft = { title: s.title.replace(/\s+/g, ' ').trim(), amount: v, categoryId: s.catId, date: (d > now ? now : d).toISOString(), note: '', source: 'manual' };
        // stored at once; the page closes after the success moment
        s.saved = true; Store.addExpense(draft); check(); document.activeElement && document.activeElement.blur();
        setTimeout(() => App.dismiss(), shell.success());
      }
      check();
      // the title takes the keyboard 350 ms after the page opens
      setTimeout(() => { if (root.isConnected && !document.activeElement.matches('input,textarea')) ta.focus({ preventScroll: true }); }, 350);
      return root;
    }
  });

  // =====================================================================
  // Edit expense (cover)
  // =====================================================================
  App.register('edit-expense', {
    title: L.edit_expense, largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params, ctx) {
      const e = st().expenses.find(x => x.id === (params && params.id));
      if (!e) return emptyBlock(L.no_found);
      const d0 = new Date(e.date);
      const s = { title: e.title, amount: formatValue(e.amount), catId: cat(e.categoryId) ? e.categoryId : null, date: ymd(d0), time: hm(d0) };
      const shell = formShell({ ctx, label: L.save, onSave: save, done: true }), { root, body } = shell;
      body.appendChild(sectionHdr(L.details, 'cyclist'));
      const aRow = amountRow(s.amount, v => { s.amount = v; check(); });
      const err = h(`<div class="xp-ffoot red" hidden>${esc(L.amount_positive)}</div>`);
      const card = h('<div class="xp-fcard"></div>');
      const tRow = h(`<div class="xp-frow"><textarea rows="1" placeholder="${esc(L.edit_title_ph)}" enterkeyhint="next"></textarea></div>`);
      const ta = tRow.querySelector('textarea'); ta.value = s.title;
      const cRow = categoryRow(() => s.catId, id => { s.catId = id; check(); });
      const dRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.date)}</span><span class="xp-datepills"></span></div>`);
      const maxDay = ymd(new Date() > d0 ? new Date() : d0);
      dRow.querySelector('.xp-datepills').append(datePill(s.date, { max: maxDay, onChange: v => { s.date = v; } }), datePill(s.time, { time: true, onChange: v => { s.time = v; } }));
      card.append(tRow, aRow, cRow, dRow);
      body.append(card, err);
      requestAnimationFrame(() => growTA(ta, 3));
      const delCard = h(`<div class="xp-fcard gap"><div class="xp-frow destructive">${ic('trash', 18)}<span>${esc(L.delete_expense)}</span></div></div>`);
      delCard.firstElementChild.addEventListener('click', () => {
        App.actionSheet({ title: L.delete_expense, message: L.delete_footer, actions: [
          { label: L.del, style: 'destructive', onTap: () => { App.dismiss(); setTimeout(() => archive([e.id]), 50); } },
          { label: L.cancel, style: 'cancel' }
        ] });
      });
      body.append(delCard, h(`<div class="xp-ffoot silver">${esc(L.delete_footer)}</div>`));

      function check() {
        const ok = s.title.trim() && validAmt(s.amount);
        shell.set({ enabled: !!ok, amount: validAmt(s.amount) || 0 });
        err.hidden = !(s.amount && !validAmt(s.amount));
      }
      ta.addEventListener('input', () => { if (/\n/.test(ta.value)) ta.value = ta.value.replace(/\n+/g, ' '); growTA(ta, 3); s.title = ta.value; check(); });
      ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aRow._input.focus(); } });
      function save() {
        const v = validAmt(s.amount); if (!v || !s.title.trim()) return;
        const [hh, mm] = (s.time || '00:00').split(':').map(Number);
        const d = fromYmd(s.date); d.setHours(hh, mm, 0, 0);
        Store.updateExpense(e.id, { title: s.title.trim(), amount: v, categoryId: s.catId || e.categoryId, date: d.toISOString() });
        App.dismiss();
      }
      check();
      return root;
    }
  });

  // =====================================================================
  // Voice result (cover): review several parsed expenses, Save all
  // =====================================================================
  App.register('voice-result', {
    title(params) { const n = ((params && params.items) || voice.items || []).length; return n === 1 ? L.vr_one : fmt(L.vr_many, n); },
    largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params, ctx) {
      const src = (params && params.items) || voice.items || sampleVoiceItems();
      let rows = src.map((p, i) => ({ id: 'v' + i + Date.now(), title: p.title || '', amount: p.amount ? formatValue(p.amount) : '',
        catId: cat(p.categoryId) ? p.categoryId : null, date: ymd(p.date || new Date()), dateExpression: p.dateExpression || null, needsDate: !!p.needsDateConfirmation }));
      let saved = false;
      const shell = formShell({ ctx, label: '', onSave: saveAll, caption: L.vr_total, done: true }), { root, body } = shell;
      root.classList.add('xp-voiceform');
      body.appendChild(sectionHdr(L.vr_header, 'cyclist'));
      const list = h('<div class="xp-vlist"></div>'); body.appendChild(list);
      body.appendChild(h(`<div class="xp-vnote">${esc(L.vr_note)}</div>`));
      const problem = r => (!r.title.trim() || !validAmt(r.amount)) ? L.vr_need_title : !cat(r.catId) ? L.vr_need_cat : null;
      const setTitle = () => {
        const t = rows.length === 1 ? L.vr_one : fmt(L.vr_many, rows.length);
        if (ctx && typeof ctx.setTitle === 'function') ctx.setTitle(t);
      };
      const refresh = () => {
        const total = rows.reduce((a, r) => a + (validAmt(r.amount) || 0), 0);
        shell.set({ enabled: saved || (rows.length > 0 && !rows.some(problem)), amount: total, label: fmt(L.vr_save_all, rows.length) });
        list.querySelectorAll('.xp-vcard').forEach((c, i) => {
          const r = rows[i]; if (!r) return;
          const p = problem(r);
          c.classList.toggle('problem', !!p);
          c.querySelector('.xp-vhead span').textContent = fmt(L.vr_item, i + 1);
          const pe = c.querySelector('.xp-vprob'); pe.textContent = p || ''; pe.hidden = !p;
        });
      };
      rows.forEach(r => {
        const c = h(`<div class="xp-vcard"><div class="xp-vhead"><span></span><button aria-label="${L.del}">${ic('trash', 22)}</button></div>
          <div class="xp-frow"><input type="text" placeholder="${esc(L.title_ph)}" enterkeyhint="next"></div><div class="xp-hair"></div>
          <div class="xp-amtslot"></div><div class="xp-hair"></div>
          <div class="xp-catslot"></div><div class="xp-hair"></div><div class="xp-frow xp-daterow"><span class="xp-lbl">${esc(L.date)}</span></div>
          ${r.dateExpression && r.needsDate ? `<div class="xp-vprob">${esc(fmt(L.vr_check_date, r.dateExpression))}</div>` : ''}
          <div class="xp-vprob" hidden></div></div>`);
        const aRow = amountRow(r.amount, v => { r.amount = v; refresh(); });
        c.querySelector('.xp-amtslot').replaceWith(aRow);
        const ti = c.querySelector('input[placeholder]:not(.xp-amt)'), ai = aRow._input;
        ti.value = r.title;
        ti.addEventListener('input', () => { r.title = ti.value; refresh(); });
        ti.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ai.focus(); } });
        c.querySelector('.xp-catslot').replaceWith(categoryRow(() => r.catId, id => { r.catId = id; refresh(); }));
        c.querySelector('.xp-daterow').appendChild(datePill(r.date, { max: ymd(new Date()), onChange: v => { r.date = v; } }));
        c.querySelector('.xp-vhead button').addEventListener('click', () => {
          c.classList.add('out');
          setTimeout(() => {
            rows = rows.filter(x => x !== r); c.remove(); voice.items = rows; refresh(); setTitle();
            if (!rows.length && !saved) App.dismiss();
          }, reduceMotion() ? 0 : 260);
        });
        list.appendChild(c);
      });
      function saveAll() {
        if (saved || rows.some(problem)) return;
        saved = true; document.activeElement && document.activeElement.blur();
        const now = new Date();
        const drafts = rows.map(r => {
          const d = fromYmd(r.date); d.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
          return { title: r.title.replace(/\s+/g, ' ').trim(), amount: validAmt(r.amount), categoryId: r.catId, date: (d > now ? now : d).toISOString(), note: '', source: 'voice' };
        });
        drafts.forEach(dr => Store.addExpense(dr));
        refresh();
        setTimeout(() => App.dismiss(), shell.success());
      }
      refresh();
      return root;
    }
  });

  // =====================================================================
  // Deleted expenses (pushed from the Expenses "More" menu)
  // =====================================================================
  let delSearch = '';
  const SYS_LENS = n => `<svg width="${n}" height="${n}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${n > 30 ? 1.5 : 1.8}" stroke-linecap="round" aria-hidden="true"><circle cx="8.4" cy="8.4" r="6.2"/><path d="m13 13 5.2 5.2"/></svg>`;
  App.register('deleted-expenses', {
    title: L.deleted_expenses, largeTitle: true, live: true,
    render() {
      const root = h('<div class="xp-screen"></div>');
      const search = h(`<label class="xp-syssearch${delSearch ? ' has-text' : ''}">${SYS_LENS(17)}<input type="search" placeholder="${esc(L.search_deleted)}"><button class="xp-clear" aria-label="Clear">${ic('x-mark', 11)}</button></label>`);
      const input = search.querySelector('input'); input.value = delSearch;
      const list = h('<div class="xp-list"></div>');
      root.append(search, list);
      const daysLeft = x => Math.max(0, 30 - Math.floor((Date.now() - new Date(x.deletedAt || Date.now())) / 864e5));
      const paint = () => {
        list.innerHTML = '';
        const q = norm(delSearch).trim();
        const items = (st().deleted || []).slice().sort((a, b) => new Date(b.deletedAt || 0) - new Date(a.deletedAt || 0))
          .filter(x => !q || norm(x.title).includes(q));
        if (!items.length) {
          list.appendChild(h(`<div class="xp-sysempty">${q ? SYS_LENS(48) : ic('archive-box', 52, 'trash')}<h3>${esc(q ? fmt(L.del_no_results, delSearch.trim()) : L.no_deleted)}</h3><p>${esc(q ? L.del_no_results_body : L.deleted_empty_body)}</p></div>`));
          return;
        }
        const card = h('<div class="xp-card xp-delcard"></div>');
        items.forEach(x => {
          const c = catOr(x.categoryId), dl = daysLeft(x);
          const row = h(`<div class="xp-row"><span class="xp-ricon dim">${ic(c.icon || 'tag', 18)}</span>
            <span class="xp-rtext"><div class="xp-rtitle">${esc(x.title || L.untitled)}</div><div class="xp-rsub">${esc(c.name)} · ${esc(fmtShort(x.date))}</div></span>
            <span class="xp-ramt xp-muted">${esc(money(x.amount))}<small class="${dl <= 7 ? 'red' : ''}">${esc(dl > 0 ? plural(dl, L.day_left, L.days_left) : L.expired)}</small></span></div>`);
          const restore = () => Store.restoreExpense(x.id);
          const purge = () => App.actionSheet({ title: L.forever_title, message: L.forever_msg, actions: [
            { label: L.delete_perm, style: 'destructive', onTap: () => Store.purgeDeleted(x.id) },
            { label: L.cancel, style: 'cancel' }
          ] });
          const wrap = swipeRow(row, [
            { label: L.restore, icon: 'arrow-uturn-left', kind: 'quiet', onTap: restore },
            { label: L.delete_perm, icon: 'trash', onTap: purge }
          ]);
          guardTap(row, () => {});
          onLongPress(row, () => contextMenu(row, [
            { label: L.restore, icon: 'arrow-uturn-left', noCheckCol: true, onTap: restore },
            { label: L.delete_perm, icon: 'trash', noCheckCol: true, destructive: true, onTap: purge }
          ]));
          card.appendChild(wrap);
        });
        list.append(card, h(`<div class="xp-footer">${esc(L.deleted_footer)}</div>`));
      };
      input.addEventListener('input', () => { delSearch = input.value; search.classList.toggle('has-text', !!input.value); paint(); });
      search.querySelector('.xp-clear').addEventListener('click', e => { e.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); });
      paint();
      return root;
    },
    onHide() { /* keep search like .searchable keeps text while on screen */ }
  });

  // =====================================================================
  // Recurring tab
  // =====================================================================
  const R = { filter: 'all', selecting: false, sel: new Set(), nav: null, ctx: null, scroll: null };
  function occurrence(freq, start, i) {
    switch (freq) {
      case 'daily': return addDays(start, i);
      case 'weekly': return addDays(start, 7 * i);
      case 'biweekly': return addDays(start, 14 * i);
      case 'quarterly': return addMonths(start, 3 * i);
      case 'yearly': return addMonths(start, 12 * i);
      default: return addMonths(start, i);
    }
  }
  const rStart = r => sod(r.startDate || r.nextDate || new Date());
  const rNext = r => sod(r.nextDate || r.startDate || new Date());
  const rExpired = r => !!r.endDate && rNext(r) > sod(r.endDate);
  const rRunning = r => r.active !== false && !rExpired(r);
  const rOverdue = r => rNext(r) < sod(new Date());
  const rDue = r => sameDay(rNext(r), new Date()) || rOverdue(r);
  function relDue(d) {
    const n = dayDiff(new Date(), d);
    if (n < 0) return n === -1 ? L.overdue1 : fmt(L.overdue_n, -n);
    if (n === 0) return L.due_today; if (n === 1) return L.due_tomorrow; return fmt(L.due_in, n);
  }
  function nextFrom(freq, start, from, end) {
    for (let i = 0; i < 20000; i++) { const d = occurrence(freq, start, i); if (d >= sod(from)) return d; if (end && d > sod(end)) break; }
    return occurrence(freq, start, 0);
  }
  function recordDue() {
    st().recurring.filter(r => rRunning(r) && rDue(r)).forEach(r => {
      let next = rNext(r); const start = rStart(r), end = r.endDate ? sod(r.endDate) : null, today = sod(new Date());
      let i = 0; while (occurrence(r.frequency, start, i) < next && i < 20000) i++;
      while (next <= today && (!end || next <= end)) {
        const d = new Date(next); d.setHours(9, 0, 0, 0);
        Store.addExpense({ title: r.title, amount: r.amount, categoryId: r.categoryId, date: d.toISOString(), note: '', source: 'manual' });
        i++; next = occurrence(r.frequency, start, i);
      }
      Store.updateRecurring(r.id, { nextDate: next.toISOString(), lastProcessed: new Date().toISOString() });
    });
  }
  const rDelete = ids => {
    App.actionSheet({ title: ids.length > 1 ? fmt(L.rdel_many, ids.length) : L.rdel_title, message: L.rdel_msg, actions: [
      { label: L.del, style: 'destructive', onTap: () => { ids.forEach(id => Store.deleteRecurring(id)); R.selecting = false; R.sel.clear(); rRepaint(); } },
      { label: L.cancel, style: 'cancel', onTap: () => UI.closeSwipe() }
    ] });
  };
  const openRecurringForm = id => { R.editId = id || null; App.present('add-recurring', id ? { id } : {}, { style: 'cover' }); };
  function rRepaint() { if (R.ctx) R.ctx.rerender(); }

  App.register('recurring', {
    title: '', chrome: false, tab: 2, live: true,
    render(params, ctx) {
      const y = R.y || 0;
      R.ctx = ctx; R.scroll = null;
      const root = h('<div class="xp-tab xp-rtab"></div>'), hd = tabHead(L.recurring);
      root.appendChild(hd.head);
      const all = st().recurring, running = all.filter(rRunning);
      if (!all.length) R.selecting = false;
      // header: the monthly cost of the running bills, or the number selected
      if (R.selecting) hd.sub.textContent = fmt(L.selected, R.sel.size);
      else if (running.length) hd.sub.textContent = `${fmt(L.monthly_fmt, money(running.reduce((s, r) => s + r.amount * freqPerMonth(r.frequency), 0)))} · ${fmt(L.active_count, running.length)}`;
      hd.sub.hidden = !hd.sub.textContent;
      requestAnimationFrame(() => fitText(hd.sub, 0.8));
      if (R.selecting) hd.nav.appendChild(headText(L.cancel, () => { R.selecting = false; R.sel.clear(); rRepaint(); }, 'last'));
      else {
        if (all.length) hd.nav.appendChild(circleBtn(L.select, ic('check-circle', 20, 'check'), () => { R.selecting = true; R.selEnter = true; R.sel.clear(); rRepaint(); R.selEnter = false; }));
        hd.nav.appendChild(circleBtn(L.add_recurring, ic('plus', 20), () => openRecurringForm(null), true));
      }
      if (!all.length) {
        const em = h('<div class="xp-emptytop"></div>');
        em.append(streetEl('cyclist'), emptyBlock(L.no_recurring, L.setup_recurring, L.add_recurring, () => openRecurringForm(null)));
        root.appendChild(em);
        return root;
      }
      const visible = r => R.filter === 'all' || (R.filter === 'active' ? rRunning(r) : !rRunning(r));
      const chips = h('<div class="xp-chips plain"></div>');
      [['all', L.all, all.length], ['active', L.active, running.length], ['inactive', L.inactive, all.length - running.length]].forEach(([k, label, n]) => {
        const c = h(`<button class="xp-chip${R.filter === k ? ' on' : ''}"><i><span>${esc(label)}</span><span class="xp-count">${n}</span></i></button>`);
        c.addEventListener('click', () => { R.filter = k; [...R.sel].forEach(id => { const r = all.find(x => x.id === id); if (r && !visible(r)) R.sel.delete(id); }); rRepaint(); });
        chips.appendChild(c);
      });
      root.appendChild(chips);
      const sorted = all.filter(visible).sort((a, b) => {
        const ra = rRunning(a), rb = rRunning(b);
        if (ra !== rb) return ra ? -1 : 1;
        if (ra && rNext(a) - rNext(b)) return rNext(a) - rNext(b);
        return a.title.localeCompare(b.title);
      });
      const wrap = h(`<div class="xp-lwrap${R.selecting ? ' selecting' : ''}"><div class="scroller"><div class="scroll-inner"><div class="xp-list"></div></div></div></div>`);
      const list = wrap.querySelector('.xp-list'), scroll = wrap.firstElementChild;
      // attention row: due or overdue charges
      const notes = all.filter(r => rRunning(r) && rDue(r)).sort((a, b) => rNext(a) - rNext(b));
      if (notes.length && !R.selecting) {
        const overdue = notes.some(rOverdue), f = notes[0];
        const a = h(`<div class="xp-attn ${overdue ? 'overdue' : 'due'}"><span class="xp-ricon">${ic(overdue ? 'exclamation-triangle' : 'bell', 18, 'bell')}</span>
          <span class="xp-rtext"><div class="xp-rtitle">${esc(notes.length > 1 ? fmt(L.and_more, f.title, notes.length - 1) : f.title)}</div><div class="xp-rsub">${esc(relDue(rNext(f)))}</div></span>
          <button class="xp-recordbtn">${esc(L.record)}</button></div>`);
        a.querySelector('button').addEventListener('click', recordDue);
        list.appendChild(a);
      }
      if (!sorted.length) {
        const inact = R.filter === 'inactive', e = emptyBlock(inact ? L.empty_inactive_t : L.empty_active_t, inact ? L.empty_inactive_m : L.empty_active_m);
        e.classList.add('filtered'); list.appendChild(e);
      } else {
        const weekEnd = addDays(sod(new Date()), 7);
        [['week', L.g_week], ['later', L.g_later], ['paused', L.g_paused]].forEach(([k, t]) => {
          const items = sorted.filter(r => (!rRunning(r) ? 'paused' : rNext(r) < weekEnd ? 'week' : 'later') === k); if (!items.length) return;
          const sec = h(`<section class="xp-group"><div class="xp-dayhdr"><span class="xp-daytitle">${esc(t)}</span><span class="xp-daytotal">${esc(k === 'paused' ? plural(items.length, L.bill_one, L.bills) : money(items.reduce((s, r) => s + r.amount, 0)))}</span></div><div class="xp-card"></div></section>`);
          items.forEach(r => sec.lastElementChild.appendChild(recurringRow(r)));
          list.appendChild(sec);
        });
      }
      root.appendChild(wrap);
      if (R.selecting) {
        const dock = h('<div class="xp-dock"></div>');
        const bar = selectionBar(R.sel.size, L.recurring_expenses, () => rDelete([...R.sel]));
        if (R.selEnter) bar.classList.add('rise');
        dock.appendChild(bar); root.appendChild(dock);
      }
      R.scroll = scroll;
      scroll.addEventListener('scroll', () => { R.y = scroll.scrollTop; }, { passive: true });
      keepScroll(scroll, y);
      return root;
    }
  });

  function recurringRow(r) {
    const c = catOr(r.categoryId), run = rRunning(r);
    let sched, tint = '';
    if (rExpired(r)) sched = fmt(L.ended, fmtShort(r.endDate));
    else if (r.active === false) sched = L.paused;
    else { const n = dayDiff(new Date(), rNext(r)); sched = n <= 1 ? relDue(rNext(r)) : fmtShort(rNext(r)); tint = rOverdue(r) ? 'overdue' : rDue(r) ? 'due' : ''; }
    const selOn = R.sel.has(r.id);
    const row = h(`<div class="xp-row${R.selecting && selOn ? ' selected' : ''}" role="button">
      <span class="xp-ricon${run ? '' : ' muted'}">${ic(c.icon || 'tag', 18)}</span>
      <span class="xp-rtext"><div class="xp-rtitle${run ? '' : ' xp-muted'}">${esc(r.title || c.name)}</div>
      <div class="xp-rsub">${esc(freqName(r.frequency))} · <span class="xp-rtint ${tint}">${esc(sched)}</span></div></span>
      <span class="xp-ramt${run ? '' : ' xp-muted'}">${esc(money(r.amount))}</span>${R.selecting ? selMark(selOn, R.selEnter ? 'enter trail' : 'trail') : ''}</div>`);
    guardTap(row, () => {
      if (R.selecting) { selOn ? R.sel.delete(r.id) : R.sel.add(r.id); rRepaint(); return; }
      openRecurringForm(r.id);
    });
    onLongPress(row, () => {
      if (R.selecting) return;
      const items = [{ label: L.edit, icon: 'pencil', noCheckCol: true, onTap: () => openRecurringForm(r.id) }];
      if (!rExpired(r)) items.push({ label: r.active === false ? L.resume : L.pause, icon: r.active === false ? 'play-circle' : 'pause-circle', noCheckCol: true, onTap: () => toggleActive(r) });
      items.push({ label: L.del, icon: 'trash', noCheckCol: true, destructive: true, onTap: () => rDelete([r.id]) });
      contextMenu(row, items);
    });
    if (R.selecting) return row;
    return swipeRow(row, [{ label: L.del, icon: 'trash', onTap: () => rDelete([r.id]) }], { full: 'ask' });
  }
  function toggleActive(r) {
    const active = r.active === false;
    const patch = { active };
    // Resuming continues from today.
    if (active) patch.nextDate = nextFrom(r.frequency, rStart(r), new Date(), r.endDate).toISOString();
    Store.updateRecurring(r.id, patch);
  }

  // =====================================================================
  // Add / Edit recurring (cover). params {id} = edit
  // =====================================================================
  App.register('add-recurring', {
    title(params) { return params && params.id ? L.edit_recurring : L.add_recurring; },
    largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params, ctx) {
      const id = params && params.id;
      const ex = id ? st().recurring.find(x => x.id === id) : null;
      if (ctx && typeof ctx.setTitle === 'function') ctx.setTitle(ex ? L.edit_recurring : L.add_recurring);
      const start0 = ex ? rStart(ex) : sod(new Date());
      const s = { title: ex ? ex.title : '', amount: ex ? formatValue(ex.amount) : '', catId: ex ? ex.categoryId : (st().categories[0] && st().categories[0].id),
        freq: ex ? (ex.frequency || 'monthly') : 'monthly', start: ymd(start0), hasEnd: !!(ex && ex.endDate),
        end: ymd(ex && ex.endDate ? sod(ex.endDate) : addMonths(start0, 12)), active: ex ? ex.active !== false : true };
      if (s.end < s.start) s.end = s.start;
      const shell = formShell({ ctx, label: L.save, onSave: save, street: false, done: true }), { root, body } = shell; // a long form: only Save, no street

      // Expense Details
      body.appendChild(sectionHdr(L.details, 'walker'));
      const c1 = h('<div class="xp-fcard"></div>');
      const tRow = h(`<div class="xp-frow"><input type="text" placeholder="${esc(L.title)}" autocapitalize="words" enterkeyhint="next"></div>`);
      const ti = tRow.querySelector('input'); ti.value = s.title;
      const aRow = amountRow(s.amount, v => { s.amount = v; check(); paintPreview(); });
      const ai = aRow._input;
      const cRow = categoryRow(() => s.catId, v => { s.catId = v; check(); });
      c1.append(tRow, aRow, cRow);
      body.appendChild(c1);

      // Recurrence
      body.appendChild(sectionHdr(L.recurrence));
      const c2 = h('<div class="xp-fcard"></div>');
      const grid = h('<div class="xp-freq"></div>');
      const paintGrid = () => {
        grid.innerHTML = '';
        FREQS.forEach(([k, name]) => {
          const b = h(`<button class="${s.freq === k ? 'on' : ''}"><span>${esc(name)}</span></button>`);
          requestAnimationFrame(() => fitText(b.firstChild, 0.75));
          b.addEventListener('click', () => { s.freq = k; paintGrid(); paintPreview(); });
          grid.appendChild(b);
        });
      };
      paintGrid();
      const sRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.start_date)}</span></div>`);
      const eRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.end_date)}</span></div>`);
      const endPill = datePill(s.end, { min: s.start, onChange: v => { s.end = v; check(); paintPreview(); } });
      eRow.appendChild(endPill);
      sRow.appendChild(datePill(s.start, { onChange: v => {
        s.start = v; endPill._input.min = v;
        if (s.end < v) { s.end = v; endPill._set(v); }
        check(); paintPreview();
      } }));
      const hRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.set_end)}</span></div>`);
      hRow.appendChild(toggle(s.hasEnd, v => { s.hasEnd = v; eRow.hidden = !v; if (v) eRow.style.animation = 'xp-fade .25s ease-out'; check(); paintPreview(); }));
      eRow.hidden = !s.hasEnd;
      c2.append(grid, sRow, hRow, eRow);
      body.appendChild(c2);
      if (ex) body.appendChild(h(`<div class="xp-ffoot">${esc(L.schedule_footer)}</div>`));

      // Status
      body.appendChild(sectionHdr(L.status));
      const c3 = h(`<div class="xp-fcard"><div class="xp-frow"><span class="xp-lbl">${esc(L.active)}</span></div></div>`);
      c3.firstElementChild.appendChild(toggle(s.active, v => { s.active = v; paintPreview(); }));
      body.append(c3, h(`<div class="xp-ffoot">${esc(L.active_footer)}</div>`));

      if (ex) {
        const c4 = h('<div class="xp-fcard gap"></div>');
        if (ex.lastProcessed) c4.appendChild(h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.last_processed)}</span><span class="xp-val">${esc(fmtShort(ex.lastProcessed))}</span></div>`));
        const nd = ex.active === false ? L.paused : rExpired(ex) ? L.expired : fmtShort(rNext(ex));
        c4.appendChild(h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.next_due)}</span><span class="xp-val" style="${ex.active !== false && rOverdue(ex) ? 'color:var(--red)' : ''}">${esc(nd)}</span></div>`));
        body.appendChild(c4);
      }

      // Upcoming occurrences
      body.appendChild(sectionHdr(L.upcoming));
      const c5 = h('<div class="xp-fcard"></div>');
      const foot5 = h('<div class="xp-ffoot"></div>');
      body.append(c5, foot5);
      function pastCount() {
        // a new bill, or an edited one that has never run
        if (!s.active || (ex && (ex.lastProcessed || ex.active === false))) return 0;
        const today = sod(new Date()), start = fromYmd(s.start);
        const last = s.hasEnd ? new Date(Math.min(fromYmd(s.end), today)) : today;
        let n = 0; for (let i = 0; i < 1000; i++) { const d = occurrence(s.freq, start, i); if (!(d < today && d <= last)) break; n++; }
        return n;
      }
      function paintPreview() {
        c5.innerHTML = '';
        const start = fromYmd(s.start), end = s.hasEnd ? fromYmd(s.end) : null, today = sod(new Date());
        const dates = [];
        for (let i = 0; dates.length < 3 && i < 20000; i++) { const d = occurrence(s.freq, start, i); if (end && d > end) break; if (d >= today) dates.push(d); }
        const v = validAmt(s.amount);
        dates.forEach((d, i) => c5.appendChild(h(`<div class="xp-occ"><span class="n">${i + 1}</span><span>${esc(fmtShort(d))}</span>${sameDay(d, start) ? `<small>(${esc(L.start)})</small>` : ''}${v ? `<span class="amt">${esc(money(v))}</span>` : ''}</div>`)));
        c5.hidden = !dates.length;
        const n = pastCount(), since = fmtShort(start);
        const back = n === 0 ? '' : n === 1 ? fmt(L.backfill1, since) : fmt(L.backfillN, n, since);
        foot5.textContent = [dates.length > 2 ? L.then_every[s.freq] || '' : '', back].filter(Boolean).join(' ');
        foot5.hidden = !foot5.textContent;
      }

      if (ex) {
        const del = h(`<div class="xp-fcard gap"><div class="xp-frow destructive">${ic('trash', 18)}<span>${esc(L.rdel_button)}</span></div></div>`);
        del.firstElementChild.addEventListener('click', () => App.actionSheet({ title: L.rdel_title, message: L.rdel_msg, actions: [
          { label: L.del, style: 'destructive', onTap: () => { Store.deleteRecurring(ex.id); App.dismiss(); } },
          { label: L.cancel, style: 'cancel' }
        ] }));
        body.appendChild(del);
      }

      function check() {
        const ok = validAmt(s.amount) && s.title.trim() && cat(s.catId) && !(s.hasEnd && s.end < s.start);
        shell.set({ enabled: !!ok, amount: validAmt(s.amount) || 0 });
      }
      ti.addEventListener('input', () => { s.title = ti.value; check(); });
      ti.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ai.focus(); } });

      function save() {
        const v = validAmt(s.amount); if (!v) return;
        const start = fromYmd(s.start), end = s.hasEnd ? fromYmd(s.end < s.start ? s.start : s.end) : null;
        const base = { title: s.title.trim(), amount: v, categoryId: s.catId, frequency: s.freq,
          startDate: start.toISOString(), endDate: end ? end.toISOString() : null, active: s.active };
        // Past charges since the start date go to Expenses (backfill), then the next one is scheduled.
        const n = pastCount();
        for (let i = 0; i < n; i++) {
          const d = occurrence(s.freq, start, i); d.setHours(9, 0, 0, 0);
          Store.addExpense({ title: base.title, amount: v, categoryId: s.catId, date: d.toISOString(), note: '', source: 'manual' });
        }
        if (n) base.lastProcessed = new Date().toISOString();
        if (ex) {
          const scheduleChanged = ex.frequency !== s.freq || ymd(rStart(ex)) !== s.start;
          if (scheduleChanged || (s.active && ex.active === false)) base.nextDate = nextFrom(s.freq, start, new Date(), end).toISOString();
          Store.updateRecurring(ex.id, base);
        } else {
          base.nextDate = nextFrom(s.freq, start, new Date(), end).toISOString();
          Store.addRecurring(base);
        }
        App.dismiss();
      }
      check(); paintPreview();
      return root;
    }
  });
})();
