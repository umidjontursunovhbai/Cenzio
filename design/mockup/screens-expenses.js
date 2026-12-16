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
    no_results: 'No results for “%@”', no_results_body: 'Check the spelling or try a new search.',
    listening: 'Listening', preparing: 'Preparing expense…', loading_more: 'Loading more…',
    // recurring
    recurring: 'Recurring', active: 'Active', inactive: 'Inactive', g_week: 'This week', g_later: 'Later', g_paused: 'Paused',
    monthly_fmt: '%@ a month', active_count: '%d active', bills: '%d bills', bill_one: '1 bill', rdel_title: 'Delete recurring expense?',
    rdel_msg: 'Future charges stop. Expenses already recorded stay in your history.', rdel_many: 'Delete %d recurring expenses?',
    pause: 'Pause', resume: 'Resume', paused: 'Paused', ended: 'Ended %@', overdue1: 'Overdue by 1 day',
    overdue_n: 'Overdue by %d days', due_today: 'Due today', due_tomorrow: 'Due tomorrow', due_in: 'Due in %d days',
    no_recurring: 'No recurring expenses',
    setup_recurring: 'Set up expenses that repeat automatically, like rent, subscriptions or bills.',
    add_recurring: 'Add Recurring Expense', edit_recurring: 'Edit Recurring Expense',
    empty_active_t: 'Nothing active', empty_active_m: 'Resume a paused expense or add a new one.',
    empty_inactive_t: 'Nothing paused or ended', empty_inactive_m: 'Paused and ended recurring expenses show up here.',
    recurring_expenses: 'Recurring Expenses', upcoming_bills: 'Upcoming Bills', and_more: '%@ and %d more', record: 'Record',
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
    ['daily', 'Daily', 365 / 12], ['weekly', 'Weekly', 52 / 12], ['biweekly', 'Bi-weekly', 26 / 12],
    ['monthly', 'Monthly', 1], ['quarterly', 'Quarterly', 1 / 3], ['yearly', 'Yearly', 1 / 12]
  ];
  const freqName = f => (FREQS.find(x => x[0] === f) || FREQS[3])[1];
  const freqPerMonth = f => (FREQS.find(x => x[0] === f) || FREQS[3])[2];
  const QUICK = [['all', L.all], ['today', L.today], ['yesterday', L.yesterday], ['week', L.this_week], ['month', L.this_month]];

  // ---------- helpers ----------
  const fmt = (s, ...a) => { let i = 0; return s.replace(/%[@d]/g, () => a[i++]); };
  const plural = (n, one, many) => n === 1 ? one : fmt(many, n);
  const longAmt = v => String(Math.round(Math.abs(v || 0))).length > 9; // more than "999,999,999": 15 pt (minimumScaleFactor)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = html => { const t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
  // Icons missing from core's set, drawn in the same heroicons outline style.
  const EXTRA_ICONS = { 'squares-2x2': '<path d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z"/>', 'exclamation-triangle': '<path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>' };
  const ic = (name, size, fallback) => {
    let s = '';
    if (EXTRA_ICONS[name]) return `<svg class="hi" width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EXTRA_ICONS[name]}</svg>`;
    if (fallback && window.UI && UI.icons && UI.icons().indexOf(name) < 0) return ic(fallback, size);
    try { s = (window.UI && UI.icon) ? UI.icon(name, size || 22) : ''; } catch (e) { s = ''; }
    if ((!s || s.length < 20) && fallback) return ic(fallback, size);
    return s || '';
  };
  const st = () => Store.state;
  const money = v => Store.fmt(v);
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

  // Make a screen root at least as tall as the visible scroll area, so the bottom dock / save bar sits at the bottom.
  function fillHeight(root) {
    requestAnimationFrame(() => {
      const sc = root.closest('.scroller'); if (!sc) return;
      const cs = getComputedStyle(sc);
      const above = root.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - parseFloat(cs.paddingTop);
      const scale = sc.getBoundingClientRect().height / (sc.offsetHeight || 1) || 1;
      const pb = parseFloat(cs.paddingBottom) || 0;
      root.style.minHeight = Math.max(0, sc.clientHeight - parseFloat(cs.paddingTop) - pb - above / scale) + 'px';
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
    const host = phone || document.body;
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
      const b = h(`<button role="menuitem"><span class="ck">${it.checked ? ic('check', 18) : ''}</span><span class="lb">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${it.icon ? `<span class="ic">${ic(it.icon, 18)}</span>` : ''}</button>`);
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
    const host = phone || document.body;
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
    el.addEventListener('pointerdown', e => {
      x = e.clientX; y = e.clientY; el._lp = false;
      clearTimeout(t); t = setTimeout(() => { el._lp = true; fn(); }, 520);
    });
    el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8 || Math.abs(e.clientY - y) > 8) clearTimeout(t); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, () => clearTimeout(t)));
    el.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(t); el._lp = true; fn(); });
  }

  // Track sideways drags so the tap that ends a swipe does not open the row.
  function guardTap(el, fn) {
    let x = 0, y = 0;
    el.addEventListener('pointerdown', e => { x = e.clientX; y = e.clientY; el._moved = false; });
    el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 8) { el._moved = true; el.classList.add('xp-dragging'); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, () => el.classList.remove('xp-dragging')));
    el.addEventListener('click', e => {
      if (el._moved || el._lp) { el._moved = false; el._lp = false; return; }
      const sw = el.closest('.xp-swipe');
      if (sw && sw._isOpen && sw._isOpen()) { sw._close(); return; }
      fn(e);
    });
  }

  // Local trailing swipe actions (used for rows with two buttons or a confirm step).
  let openSwipe = null;
  function localSwipe(row, actions, opts) {
    opts = opts || {};
    const wrap = h('<div class="xp-swipe"></div>');
    const box = h('<div class="xp-swipe-actions"></div>');
    actions.forEach(a => {
      const b = h(`<button class="${a.cls || 'del'}">${a.icon ? ic(a.icon, 22) : ''}<span>${esc(a.label)}</span></button>`);
      b.addEventListener('click', e => { e.stopPropagation(); close(); a.onTap(); });
      box.appendChild(b);
    });
    wrap.append(box, row);
    let off = 0, start = 0, sx = 0, sy = 0, mode = null;
    const width = () => box.offsetWidth || actions.length * 84;
    let hideT = 0;
    box.style.visibility = 'hidden';
    const set = v => {
      off = v; row.style.transform = v ? `translateX(${v}px)` : '';
      clearTimeout(hideT);
      if (v) box.style.visibility = 'visible';
      else hideT = setTimeout(() => { if (!off) box.style.visibility = 'hidden'; }, reduceMotion() ? 0 : 360);
    };
    function close() { set(0); if (openSwipe === wrap) openSwipe = null; }
    // iOS closes an open row when its list scrolls
    requestAnimationFrame(() => {
      const sc = wrap.closest('.scroller');
      if (sc && !sc._xpSwipeClose) { sc._xpSwipeClose = true; sc.addEventListener('scroll', () => { if (openSwipe && openSwipe._isOpen()) openSwipe._close(); }, { passive: true }); }
    });
    wrap._isOpen = () => off !== 0; wrap._close = close;
    row.addEventListener('pointerdown', e => {
      if (opts.enabled && !opts.enabled()) return;
      if (openSwipe && openSwipe !== wrap) openSwipe._close();
      sx = e.clientX; sy = e.clientY; start = off; mode = 'pending';
    });
    row.addEventListener('pointermove', e => {
      if (!mode) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (mode === 'pending') {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { mode = 'drag'; wrap.classList.add('dragging'); try { row.setPointerCapture(e.pointerId); } catch (er) { /* */ } }
        else if (Math.abs(dy) > 8) { mode = null; return; } else return;
      }
      let v = start + dx;
      const max = opts.full ? wrap.offsetWidth : width() * 1.25;
      v = Math.min(0, Math.max(-max, v));
      set(v);
    });
    const end = () => {
      if (mode !== 'drag') { mode = null; return; }
      mode = null; wrap.classList.remove('dragging');
      if (opts.full && off < -wrap.offsetWidth * 0.55) { set(-width()); openSwipe = wrap; actions[0].onTap(); return; }
      if (off < -width() / 2) { set(-width()); openSwipe = wrap; } else close();
    };
    row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end);
    return wrap;
  }

  // Append a row to a card with the shared swipe-to-delete (UI.swipeRow), or the local fallback.
  function appendDeletable(card, row, onDelete, enabled) {
    if (window.UI && typeof UI.swipeRow === 'function') {
      card.appendChild(row);
      let r = null;
      try { r = UI.swipeRow(row, { onDelete, deleteLabel: `<i class="xp-swic">${ic('trash', 22)}</i>${esc(L.del)}` }); } catch (e) { r = null; }
      if (r instanceof HTMLElement && !r.isConnected) card.appendChild(r);
      return;
    }
    let wrap;
    const del = () => { wrap.classList.add('xp-row-out'); setTimeout(onDelete, reduceMotion() ? 0 : 300); };
    wrap = localSwipe(row, [{ label: L.del, icon: 'trash', cls: 'del', onTap: del }], { full: true, enabled });
    card.appendChild(wrap);
  }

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
      g += ln(0.5, -17.5, hx, hy, 2) + `<ellipse cx="${bx}" cy="${by}" rx="2.4" ry="1.6" transform="rotate(-23 ${bx} ${by})" fill="var(--window)" stroke="none"/>`;
      g += ln(0, -17.5, -Math.sin(sw) * 6, -11, 2);
    } else if (kind === 'shopper') {
      [[2.5, 'var(--window)'], [-2, 'var(--taxi)']].forEach(([bx, c]) => {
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
  let glowN = 0;
  function streetEl(kind) {
    const wins = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) wins.push(`<rect class="xp-st-win" x="${80 + c * 14}" y="${26 + r * 20}" width="9" height="12" rx="1.5"/>`);
    const gid = 'xpglow' + (++glowN);
    const el = h(`<div class="xp-streetbox" aria-hidden="true"><svg class="xp-street" viewBox="0 0 190 120">
      <defs><radialGradient id="${gid}"><stop offset="0" stop-color="var(--window)" stop-opacity=".45"/><stop offset=".7" stop-color="var(--window)" stop-opacity="0"/></radialGradient></defs>
      <rect class="xp-st-bld" x="70" y="14" width="56" height="96" rx="3"/>${wins.join('')}
      <line x1="6" y1="110.5" x2="184" y2="110.5" stroke="var(--separator)"/>
      <path d="M150 110 L150 52 Q150 46 156 46 L162 46" stroke="var(--fg)" stroke-width="2" fill="none"/>
      <circle cx="163" cy="48" r="22" fill="url(#${gid})"/><rect x="160" y="45" width="7" height="4" rx="1" fill="var(--window)"/></svg></div>`);
    const f = kind === 'cyclist' ? figure('cyclist', { paces: true, pace: 136 }) : figure('walker');
    f.style.left = (kind === 'cyclist' ? 22 + 136 : 34) + 'px'; f.style.top = '88px';
    el.appendChild(f);
    return el;
  }

  // =====================================================================
  // Save area (Round 7): "Living street", a night scene with depth; Save is a taxi-yellow pill on the road.
  // Rules: the bar is a bottom safe-area inset (data-kb-ride) that the shell keyboard lifts in the
  // same frame; .focused (keyboard up) switches each area with transform/opacity only, on the keyboard's
  // own curve (250 ms, .38,.7,.125,1), so nothing reflows while the keyboard moves. The scene height is a
  // CSS variable measured from the free space under the form, so there is no dead gap at 393x852 or 375x667.
  // =====================================================================
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const monthInfo = () => {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const lit = new Set(st().expenses.filter(e => { const d = new Date(e.date); return d.getMonth() === m && d.getFullYear() === y; }).map(e => new Date(e.date).getDate()));
    return { lit, y, m, today: now.getDate(), n: new Date(y, m + 1, 0).getDate(), offset: (new Date(y, m, 1).getDay() + 6) % 7,
      name: now.toLocaleString('en-US', { month: 'long' }), key: y * 12 + m + 1 };
  };
  const SV_CHECK = '<svg class="xp-sv-check" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  let svN = 0;

  // The Save pill. One object in both states: a three-part capsule (two caps + a middle that
  // scales) morphs from the full-width 52 pt pill to the compact 36 pt pill at the trailing edge, so the
  // corners never distort and no width is animated. The real <button> lies on top, transparent.
  function savePill(btn) {
    const el = h(`<div class="xp-pill"><span class="xp-pill-bg" aria-hidden="true"><i class="l"></i><i class="m"></i><i class="r"></i></span>
      <span class="xp-pill-lbl" aria-hidden="true"><span class="t"></span>${SV_CHECK}</span><span class="xp-pill-meas" aria-hidden="true"></span></div>`);
    el.appendChild(btn);
    const t = el.querySelector('.t'), meas = el.querySelector('.xp-pill-meas');
    return { el, w2: 78,
      label(s) { t.textContent = s; meas.textContent = s; },
      layout() {
        const W = el.offsetWidth; if (!W) return this.w2;
        const s = 36 / 52, w2 = Math.max(72, Math.ceil(meas.offsetWidth) + 36);
        el.style.setProperty('--pl-shift', (W - w2 / s).toFixed(2) + 'px');
        el.style.setProperty('--pl-sx', ((w2 / s - 50) / (W - 50)).toFixed(5));
        el.style.setProperty('--pl-lx', ((W - w2) / 2).toFixed(2) + 'px');
        el.style.setProperty('--pl-bx', (w2 / W).toFixed(5));
        return (this.w2 = w2);
      } };
  }
  const svAmount = () => h('<span class="xp-sv-amt empty" aria-hidden="true"></span>');
  const svSetAmount = (el, v) => { el.textContent = money(v || 0); el.classList.toggle('empty', !v); };

  // ---- A. Living street
  // Layers, back to front: sky (stars, shooting star, moon; dusk sky and low sun in light mode), far city in
  // two hazy rows with the Tashkent TV tower, a haze band, the near street (varied roofs, a lattice-facade
  // slab, a low dome, trees, three lamps, moon rim light), the taxi lane with the taxi driving right to left,
  // then the road (lane dashes, wet reflections, lamp pools) with the Save pill on it.
  function saveAreaA(c) {
    const { sv, btn, root } = c, mi = monthInfo(), rnd = seeded(mi.key * 31 + 7);
    const NW = 800, NH = 84, FW = 900, FH = 210, TX = 356, LAMPS = [252, 470, 690];
    const R = (a, b) => a + Math.round(rnd() * (b - a)), f1 = v => +v.toFixed(1);
    const gid = 'xpsv' + (++svN);

    // far city: back row plain and lightest, front row with window grids (one pattern, aligned per building)
    const fr = (cls, x, y, w, hh) => `<rect class="${cls}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}"/>`;
    const farBld = (cls, x, w, hh, rich) => {
      const top = FH - hh, k = rnd();
      let s = fr(cls, x, top, w, hh + 1);
      if (k < 0.3) { const w2 = Math.round(w * 0.62), h2 = R(8, 18); s += fr(cls, x + (w - w2) / 2, top - h2, w2, h2 + 1); if (rnd() < 0.5) { const w3 = Math.round(w2 * 0.5), h3 = R(5, 10); s += fr(cls, x + (w - w3) / 2, top - h2 - h3, w3, h3 + 1); } }
      else if (k < 0.48) s += `<path class="${cls}" d="M${x} ${top + 1} V${top} L${x + w} ${top - R(9, 20)} V${top + 1} Z"/>`;
      else if (k < 0.62) s += fr(cls, x + Math.round(w * 0.62), top - R(12, 22), 1.4, 23);
      else if (k < 0.76) s += fr(cls, x + 4, top - 4, Math.min(12, w - 8), 5);
      if (rich && w > 18 && hh > 30) {
        const X = Math.ceil((x + 4) / 6) * 6, Y = Math.ceil((top + 6) / 8) * 8, n = Math.floor((x + w - 4 - X + 4) / 6), m = Math.floor((FH - 10 - Y) / 8);
        if (n > 0 && m > 0) {
          s += `<rect fill="url(#${gid}${rich === 'b' ? 'fq' : 'fp'})" x="${X}" y="${Y}" width="${n * 6 - 4}" height="${m * 8 - 5}"/>`;
          for (let i = 0, lit = rich === 'b' ? 0 : rnd() < 0.6 ? R(1, 2) : 0; i < lit; i++) s += fr('xp-a-fw', X + 6 * R(0, n - 1), Y + 8 * R(0, m - 1), 2, 3);
        }
      }
      return s;
    };
    let far = '', x;
    for (x = -10; x < FW;) { const w = R(30, 58); far += farBld('xp-a-fb0', x, w, R(70, 150), 'b'); x += w + R(-4, 6); }
    // the TV tower: three splayed legs, a tapering shaft, the main pod above the legs, a small upper deck, the spire
    const ft = d => `<path class="xp-a-ft" d="${d}"/>`;
    const tower = ft(`M${TX - 18} ${FH} L${TX - 3} 124 L${TX - 1} 124 L${TX - 14.6} ${FH} Z`) + ft(`M${TX + 18} ${FH} L${TX + 3} 124 L${TX + 1} 124 L${TX + 14.6} ${FH} Z`)
      + fr('xp-a-ft', TX - .8, 124, 1.6, FH - 124) + ft(`M${TX - 3.2} 128 L${TX - 1.9} 50 H${TX + 1.9} L${TX + 3.2} 128 Z`)
      + `<rect class="xp-a-ft" x="${TX - 12}" y="103" width="24" height="11" rx="5"/><rect class="xp-a-ft" x="${TX - 8}" y="113" width="16" height="4.5" rx="2"/>`
      + `<rect class="xp-a-fw" x="${TX - 9.5}" y="107.2" width="19" height="1.6" rx=".8"/>`
      + `<rect class="xp-a-ft" x="${TX - 5.5}" y="49" width="11" height="5" rx="2.5"/>` + ft(`M${TX - 1} 52 L${TX - .35} 5 H${TX + .35} L${TX + 1} 52 Z`)
      + `<path class="xp-a-rim" d="M${TX + 1.9} 54 L${TX + 3.2} 103 M${TX + 11.5} 106 V111"/><circle class="xp-a-beacon" cx="${TX}" cy="5" r="1.5"/>`;
    far += tower;
    for (x = -6; x < FW;) {
      const w = R(26, 50), near = x + w > TX - 20 && x < TX + 20;
      if (x > 512 && x < 560) { // a low dome on the far street
        far += fr('xp-a-fb', x, FH - 26, 38, 27) + `<path class="xp-a-fb" d="M${x + 6} ${FH - 25} a13 13 0 0 1 26 0 Z"/>` + fr('xp-a-fb', x + 18.4, FH - 44, 1.2, 6);
        x += 40; continue;
      }
      far += farBld('xp-a-fb', x, w, near ? R(34, 54) : R(44, 118), true);
      x += w + (rnd() < 0.3 ? R(2, 12) : -2);
    }

    // near street: per-building window grids (lit = days with spending), varied roofs, moon rim light
    const STY = [[4, 5, 8, 10], [3, 6, 6, 10], [6, 4, 9, 9]];
    const nb = (x, y, w, hh, rx) => `<rect class="xp-a-nb" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(hh)}"${rx ? ` rx="${rx}"` : ''}/>`;
    const rim = (x, y, w, hh) => `<path class="xp-a-rim" d="M${f1(x)} ${f1(y + .5)} H${f1(x + w - .5)} V${f1(y + hh)}"/>`;
    const zone = (x, w) => x >= 212 && x + w <= 588 ? 'c' : 'f';
    const win = (z, x, y, w, hh, rx) => `<rect class="xp-a-w" data-z="${z}" data-t="${Math.floor(rnd() * 3)}" x="${f1(x)}" y="${f1(y)}" width="${w}" height="${hh}"${rx ? ` rx="${rx}"` : ''}/>`;
    const grid = (z, x, top, w, hh, st) => {
      const [ww, wh, px, py] = st, cols = Math.floor((w - 6 + px - ww) / px), rows = Math.floor((hh - 12 + py - wh) / py);
      if (cols < 1 || rows < 1) return '';
      const gx = x + (w - (cols * px - (px - ww))) / 2; let s = '';
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) s += win(z, gx + k * px, top + 6 + r * py, ww, wh);
      return s;
    };
    let near = '', grid1 = false, dome1 = false, lat = '';
    for (x = -6; x < NW;) {
      let kind = rnd() < 0.2 ? 'tall' : rnd() < 0.5 ? 'step' : 'block', w, hh, top, s = '';
      if (!grid1 && x >= 262) { kind = 'grid'; grid1 = true; } else if (!dome1 && x >= 432) { kind = 'dome'; dome1 = true; }
      if (kind === 'grid') { // modernist slab with a concrete lattice over the windows
        w = 56; hh = 78; top = NH - hh; const z = zone(x, w), gx = x + 3, gy = top + 4;
        s += nb(x, top, w, hh + 1) + nb(x - 2, top - 3, w + 4, 3);
        for (let r = 0; r < 8; r++) for (let k = 0; k < 7; k++) s += win(z, gx + k * 7.2 + 1.6, gy + r * 8.6 + 1.6, 4, 5.4);
        lat = `<pattern id="${gid}lt" patternUnits="userSpaceOnUse" x="${gx}" y="${gy}" width="7.2" height="8.6"><path class="xp-a-lat" d="M0 0 H7.2 M0 0 V8.6"/></pattern>`;
        s += `<rect fill="url(#${gid}lt)" x="${gx}" y="${gy}" width="${7 * 7.2 + .6}" height="${8 * 8.6 + .6}"/>` + rim(x - 2, top - 3, w + 4, hh + 3);
      } else if (kind === 'dome') { // low domed hall with arched windows
        w = 46; hh = 26; top = NH - hh; const z = zone(x, w);
        s += nb(x, top, w, hh + 1) + nb(x + 8, top - 3, 30, 4) + `<path class="xp-a-nb" d="M${x + 8} ${top - 2.5} a15 15 0 0 1 30 0 Z"/>` + nb(x + 22.4, top - 23, 1.2, 6);
        for (let k = 0; k < 4; k++) s += win(z, x + 7 + k * 9.5, top + 8, 4, 10, 2);
        s += `<path class="xp-a-rim" d="M${x + 25} ${top - 17.4} a15 15 0 0 1 13 14.9"/>` + rim(x, top, w, hh);
      } else if (kind === 'tall') {
        w = R(22, 30); hh = R(64, 80); top = NH - hh; const z = zone(x, w);
        s += nb(x, top, w, hh + 1) + nb(x + w / 2 - .6, top - 15, 1.2, 15) + nb(x + w / 2 - 3, top - 10, 6, 1) + grid(z, x, top, w, hh, STY[R(0, 2)]) + rim(x, top, w, hh);
      } else if (kind === 'step') {
        w = R(34, 48); hh = R(40, 66); top = NH - hh; const z = zone(x, w), w2 = Math.round(w * 0.6), h2 = R(9, 15), st = STY[R(0, 2)];
        s += nb(x, top, w, hh + 1) + nb(x + (w - w2) / 2, top - h2, w2, h2 + 1) + grid(z, x, top, w, hh, st) + grid(z, x + (w - w2) / 2, top - h2 - 2, w2, h2 + 8, st)
          + rim(x + (w - w2) / 2, top - h2, w2, h2) + rim(x, top, w, hh);
      } else {
        w = R(26, 44); hh = R(28, 56); top = NH - hh; const z = zone(x, w), k = rnd();
        s += nb(x, top, w, hh + 1);
        if (k < 0.34) s += nb(x + 5, top - 8, 10, 5, 1) + nb(x + 6, top - 3, 1, 3) + nb(x + 13, top - 3, 1, 3); // water tank on legs
        else if (k < 0.56) s += nb(x + w - 8, top - 11, 1.2, 11) + nb(x + w - 10.5, top - 8, 6, .9); // antenna
        else if (k < 0.74) s += nb(x + 4, top - 4, Math.min(12, w - 8), 5); // roof box
        s += grid(z, x, top, w, hh, STY[R(0, 2)]) + rim(x, top, w, hh);
      }
      near += s;
      x += w + (rnd() < 0.3 ? R(3, 9) : 0);
    }
    // trees along the pavement, kept clear of the lamps
    let trees = '';
    for (x = 10; x < NW; x += R(30, 58)) {
      if (LAMPS.some(l => Math.abs(l - 6 - x) < 16)) continue;
      const r1 = 4.5 + rnd() * 2.5, side = rnd() < 0.5 ? -1 : 1;
      trees += `<rect class="xp-a-tree" x="${x - .6}" y="${NH - 6}" width="1.2" height="6"/><circle class="xp-a-tree" cx="${x}" cy="${f1(NH - 6 - r1)}" r="${f1(r1)}"/>`
        + `<circle class="xp-a-tree" cx="${f1(x + side * r1 * .7)}" cy="${f1(NH - 4 - r1 * .6)}" r="${f1(r1 * .7)}"/>`;
    }
    let lamps = '', glows = '';
    LAMPS.forEach(lx => {
      glows += `<circle class="xp-a-lampglow" cx="${lx - 7.5}" cy="${NH - 36}" r="26" fill="url(#${gid})"/>`;
      lamps += `<path class="xp-a-lamppost" d="M${lx} ${NH} V${NH - 32} q0 -5 -5 -5 h-3"/><rect class="xp-a-lamphead" x="${lx - 11}" y="${NH - 38.6}" width="7" height="2.6" rx="1"/>`;
    });
    lamps = `<g class="xp-a-glows">${glows}</g>` + lamps;
    let stars = '';
    for (let i = 0; i < 14; i++) stars += `<i style="left:${(4 + rnd() * 92).toFixed(1)}%;top:${(6 + rnd() * 78).toFixed(1)}%;--d:${(3.4 + rnd() * 3).toFixed(1)}s;--dl:-${(rnd() * 6).toFixed(1)}s${rnd() < 0.35 ? ';--s:1px' : ''}"></i>`;
    // the taxi faces left (mirrored); wheels carry spokes so their turning reads
    const wheel = cx => `<g transform="translate(${cx} -3.3)"><circle class="xp-a-wheel" r="3.9"/><g class="xp-a-spin"><path class="xp-a-spoke" d="M-2.5 0 H2.5 M0 -2.5 V2.5"/></g><circle class="xp-a-hub" r="1"/></g>`;
    const scene = h(`<div class="xp-a-scene" aria-hidden="true"><div class="xp-a-sky"></div><div class="xp-a-stars">${stars}<b class="xp-a-shoot"></b></div><div class="xp-a-orb"></div>
      <div class="xp-a-far"><svg width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}" overflow="visible"><defs><pattern id="${gid}fp" patternUnits="userSpaceOnUse" width="6" height="8"><rect class="xp-a-fpw" width="2" height="3"/></pattern><pattern id="${gid}fq" patternUnits="userSpaceOnUse" width="6" height="8"><rect class="xp-a-fpw0" width="2" height="3"/></pattern></defs>${far}</svg></div>
      <div class="xp-a-haze"></div><div class="xp-a-street"></div>
      <div class="xp-a-near"><svg width="${NW}" height="${NH}" viewBox="0 0 ${NW} ${NH}" overflow="visible">
        <defs><radialGradient id="${gid}"><stop offset="0" stop-color="#FFC878" stop-opacity=".5"/><stop offset="1" stop-color="#FFC878" stop-opacity="0"/></radialGradient>${lat}</defs>${near}${trees}${lamps}</svg></div>
      <div class="xp-a-cab"><div class="xp-a-cabdrive"><div class="xp-a-cabidle"><svg class="xp-a-taxi" width="92" height="27.2" viewBox="0 -33 115 34" overflow="visible">
        <defs><linearGradient id="${gid}b" gradientUnits="userSpaceOnUse" x1="44" y1="0" x2="112" y2="0"><stop offset="0" stop-color="#FFDC96" stop-opacity=".5"/><stop offset="1" stop-color="#FFDC96" stop-opacity="0"/></linearGradient></defs>
        <g transform="matrix(-1 0 0 1 46 0)">
        <path class="xp-a-beam" d="M44 -9.5 L112 -17 L112 0 L44 -5 Z" fill="url(#${gid}b)"/>
        <g class="xp-a-puff"><circle cx="-3" cy="-5" r="2"/><circle cx="-3" cy="-5" r="2"/></g>
        <g class="xp-a-receipt"><rect x="18.5" y="-32.5" width="9" height="11" rx="1"/><path d="M20.5 -29.5 h5 M20.5 -27 h5 M20.5 -24.5 h3"/></g>
        <rect class="xp-a-body" x="0" y="-13" width="46" height="9" rx="3"/><path class="xp-a-body" d="M10 -13 L15 -20 L31 -20 L36 -13 Z"/>
        <path class="xp-a-glass" d="M13.4 -13.6 L16.5 -18.3 L22 -18.3 L22 -13.6 Z M24 -13.6 L24 -18.3 L29.5 -18.3 L32.6 -13.6 Z"/>
        <rect class="xp-a-sign" x="20" y="-23" width="6" height="3.2" rx="1"/><rect class="xp-a-head" x="44.4" y="-11.6" width="1.9" height="3.6" rx=".9"/>
        <rect class="xp-a-tail" x="-.2" y="-11.4" width="1.5" height="3" rx=".7"/>${wheel(10)}${wheel(36)}</g></svg></div></div></div></div>`);
    // road: lane dashes, lamp pools on the kerb and their wet streaks, faint window streaks
    let wet = '';
    LAMPS.forEach(lx => { const d = lx - 7.5 - NW / 2; wet += `<i class="xp-a-pool" style="--x:${d}px"></i><i class="xp-a-refl" style="--x:${d}px"></i>`; });
    [-150, -62, 34, 128].forEach(d => { wet += `<i class="xp-a-refl w" style="--x:${d + R(-10, 10)}px"></i>`; });
    // keyboard up: no scene, only a 52 pt save row in the keyboard's own material, joined to it
    const road = h(`<div class="xp-a-road"><div class="xp-a-asphalt" aria-hidden="true"><i class="xp-a-lane"></i>${wet}</div><i class="xp-a-kbrow" aria-hidden="true"></i></div>`);
    const pill = savePill(btn), amt = svAmount();
    // the pill's own life: warm light on the road under it (in step with the lamps) and a sheen sweep
    pill.el.insertAdjacentHTML('afterbegin', '<span class="xp-a-pglow" aria-hidden="true"></span>');
    pill.el.querySelector('.xp-pill-bg').insertAdjacentHTML('afterend', '<span class="xp-a-sheen" aria-hidden="true"><i></i></span>');
    road.append(pill.el, amt);
    sv.append(scene, road);
    // lit windows: as many as days with spending this month in the part of the street that is always in
    // view; the flanks (seen only in the slim street) get the same density
    const pick = (list, n) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
    const cen = [...scene.querySelectorAll('.xp-a-w[data-z="c"]')], fl = [...scene.querySelectorAll('.xp-a-w[data-z="f"]')];
    const nLit = clampN(mi.lit.size, 0, Math.max(0, cen.length - 6));
    pick(cen, nLit).forEach(w => w.classList.add('lit'));
    pick(fl, Math.round(nLit * fl.length / Math.max(1, cen.length))).forEach(w => w.classList.add('lit'));

    // ---- motion: the taxi loop (keyboard down), shooting stars, window swaps. Reduce Motion: none of it.
    const drive = scene.querySelector('.xp-a-cabdrive'), starsEl = scene.querySelector('.xp-a-stars'), shoot = scene.querySelector('.xp-a-shoot');
    const KB = 'cubic-bezier(.38,.7,.125,1)', SPEED = 60, PAUSE = 1500, CAB0 = 30;
    let loop = null, roadW = 0, shootT = 0;
    const live = () => !document.hidden && !reduceMotion() && !root.classList.contains('sv-done') && !root.closest('.page.covered');
    const curX = () => { const t = getComputedStyle(drive).transform; return t && t !== 'none' ? new DOMMatrix(t).m41 : 0; };
    const ends = () => [roadW - CAB0 + 34, -CAB0 - 84];
    // enter at the right edge (beam first), leave past the left edge, short pause, again; x is where to start
    const startLoop = x0 => {
      if (loop) loop.cancel();
      loop = null;
      if (reduceMotion() || !roadW || !drive.animate) return;
      const [a, b] = ends(), cross = (a - b) / SPEED * 1000;
      loop = drive.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)`, offset: cross / (cross + PAUSE) }, { transform: `translateX(${b}px)` }],
        { duration: cross + PAUSE, iterations: Infinity });
      loop.currentTime = clampN((a - x0) / (a - b), 0, 1) * cross;
    };
    const stopLoop = () => { const x = loop ? curX() : 0; if (loop) loop.cancel(); loop = null; return x; };
    const onRoad = x => CAB0 + x > -30 && CAB0 + x < roadW - 24;
    const fire = () => {
      shootT = setTimeout(fire, 4000 + Math.random() * 3000);
      if (!root.isConnected) { if (root._svSeen) clearTimeout(shootT); return; }
      if (!live() || root.classList.contains('focused') || !starsEl.offsetWidth || !shoot.animate) return;
      const W = starsEl.offsetWidth, H = starsEl.offsetHeight, a = -(16 + Math.random() * 22), L = 90 + Math.random() * 60;
      const p = `translate(${Math.round(W * (0.3 + Math.random() * 0.62))}px, ${Math.round(H * (0.04 + Math.random() * 0.4))}px) rotate(${a.toFixed(1)}deg)`;
      shoot.animate([{ transform: `${p} translateX(0) scaleX(.3)`, opacity: 0 }, { transform: `${p} translateX(${-L * 0.22}px) scaleX(1)`, opacity: 1, offset: 0.22 },
        { transform: `${p} translateX(${-L}px) scaleX(.5)`, opacity: 0 }], { duration: 820, easing: 'cubic-bezier(.3,.2,.6,1)' });
    };
    shootT = setTimeout(fire, 1800 + Math.random() * 2000);
    // idle life: every few seconds one lit window goes dark and another lights (the count stays);
    // the same tick parks the taxi loop while the sheet is covered
    const swap = setInterval(() => {
      if (!root.isConnected) { if (root._svSeen) { clearInterval(swap); stopLoop(); } return; }
      if (loop) { if (root.closest('.page.covered') || document.hidden) loop.pause(); else loop.play(); }
      if (!live() || root.classList.contains('focused')) return;
      const z = Math.random() < 0.65 ? cen : fl, on = z.filter(w => w.classList.contains('lit')), off = z.filter(w => !w.classList.contains('lit'));
      if (!on.length || !off.length) return;
      on[Math.floor(Math.random() * on.length)].classList.remove('lit');
      off[Math.floor(Math.random() * off.length)].classList.add('lit');
    }, 2600);
    return {
      rideH: 52, acc: 'kb-acc-on',
      label: s => pill.label(s),
      preview: v => svSetAmount(amt, v),
      layout(free, W) {
        const H = Math.round(clampN(free - 76, 92, 330));
        sv.style.setProperty('--sv-h', H + 'px');
        sv.style.setProperty('--far-k', clampN((H - 50) / 250, 0.42, 1.06).toFixed(3));
        sv.classList.toggle('tall', H >= 220);
        const w2 = pill.layout();
        pill.el.style.setProperty('--pl-w2h', (w2 / 2).toFixed(1) + 'px');
        if (W && W !== roadW) {
          const x = loop ? curX() : 0; roadW = W;
          if (!root.classList.contains('focused') && !root.classList.contains('sv-done')) startLoop(x);
        }
      },
      // keyboard up: the scene fades out and every loop holds; keyboard down: it all carries on from there
      onFocus(on) {
        if (root.classList.contains('sv-done')) return;
        if (on) { if (loop) loop.pause(); return; }
        if (loop) loop.play(); else startLoop(0);
      },
      success() {
        const off = cen.filter(w => !w.classList.contains('lit'));
        if (off.length) off[Math.floor(Math.random() * off.length)].classList.add('lit', 'glow');
        clearTimeout(shootT);
        if (root.classList.contains('focused')) { stopLoop(); return reduceMotion() ? 320 : 560; } // scene hidden: the check in Save is the moment
        const x = stopLoop();
        if (reduceMotion() || !drive.animate) { drive.animate && drive.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, delay: 100, fill: 'forwards' }); return 320; }
        // drive off to the left
        const end = -Math.round(sv.offsetWidth + 220);
        if (onRoad(x)) {
          drive.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${x + 3}px)`, offset: 0.14, easing: 'cubic-bezier(.55,0,.85,.36)' }, { transform: `translateX(${end}px)` }],
            { duration: 660, delay: 170, fill: 'forwards', easing: 'ease-out' });
        } else { // between passes: it sweeps through from the right so the moment is still seen
          drive.animate([{ transform: `translateX(${roadW - CAB0 + 34}px)` }, { transform: `translateX(${end}px)` }], { duration: 720, delay: 60, fill: 'forwards', easing: 'cubic-bezier(.3,.1,.5,1)' });
        }
        return 840;
      },
      destroy() { clearInterval(swap); clearTimeout(shootT); stopLoop(); }
    };
  }

  // Save success: each area plays its own moment and says how long the cover should wait before closing.
  function saveSuccess(root) { root.classList.add('sv-done'); return root._svSuccess ? root._svSuccess() : 0; }

  // Form shell: scrolling body + sticky save bar (bottom safe-area inset, data-kb-ride). The bar holds the
  // current save area; screens keep using `btn` (disabled, textContent), `preview(amount)` and `day(ymd)`.
  function formShell(saveLabel, onSave, extraTop) {
    const root = h(`<div class="xp-form sv-off"><div class="xp-form-body"></div><div class="xp-savebar" data-kb-ride><div class="xp-savebg"></div>${extraTop ? `<div class="xp-savetop">${extraTop}</div>` : ''}<div class="xp-sv"></div></div></div>`);
    const body = root.querySelector('.xp-form-body'), bar = root.querySelector('.xp-savebar'), sv = root.querySelector('.xp-sv'), top = root.querySelector('.xp-savetop');
    const btn = h(`<button class="xp-savebtn" disabled>${esc(saveLabel)}</button>`);
    btn.addEventListener('click', () => { if (!btn.disabled) onSave(); });
    const state = { amount: 0, day: new Date().getDate() };
    let area = null, raf = 0, focused = false, fT = 0;
    // free height under the form content: what the scene may fill
    const contentH = () => {
      let last = body.lastElementChild; while (last && !last.offsetHeight) last = last.previousElementSibling;
      return last ? last.offsetTop + last.offsetHeight - body.offsetTop + 16 : 0;
    };
    const free = () => (parseFloat(root.style.minHeight) || root.clientHeight) - contentH() - (top ? top.offsetHeight : 0);
    // Non-scrolling form, as on the iPhone: while the fields and the save area fit the screen the page
    // does not scroll or rubber-band (.xp-noscroll on the scroller; data-no-drag keeps the shell's mouse
    // drag-scroll off). Taller content (small phone with the keyboard up, large text) falls back to
    // scrolling the fields; the save bar stays sticky at the bottom.
    let fixedOn = null;
    const fit = () => {
      const sc = root.closest('.scroller'), minH = parseFloat(root.style.minHeight) || 0;
      if (!sc || !minH || !root.isConnected) return;
      const sp = root.querySelector('.kb-spacer'), spH = sp ? sp.offsetHeight : 0;
      const fits = focused
        ? contentH() + (top ? top.offsetHeight : 0) + (spH || 325) + (+bar.getAttribute('data-kb-ride-h') || bar.offsetHeight) <= minH + 1
        : root.offsetHeight - spH <= minH + 1;
      if (fits !== fixedOn) { fixedOn = fits; sc.classList.toggle('xp-noscroll', fits); root.toggleAttribute('data-no-drag', fits); }
      if (fits && sc.scrollTop) sc.scrollTop = 0;
    };
    const layout = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; if (area && root.isConnected) { root._svSeen = true; area.layout(free(), bar.offsetWidth); fit(); } }); };
    const sync = () => { root.classList.toggle('sv-off', btn.disabled); if (area) { area.label(btn.textContent); layout(); } };
    new MutationObserver(sync).observe(btn, { attributes: true, attributeFilter: ['disabled'], childList: true, characterData: true, subtree: true });
    const preview = v => { state.amount = v || 0; if (area) area.preview(state.amount); };
    const setAcc = on => { root.classList.remove('kb-acc-on'); if (on && area) root.classList.add(area.acc); };
    const build = () => {
      if (area && area.destroy) area.destroy();
      sv.innerHTML = ''; sv.className = 'xp-sv xp-a'; sv.removeAttribute('style'); root.dataset.sv = 'a';
      area = saveAreaA({ root, bar, sv, btn, state });
      bar.setAttribute('data-kb-ride-h', area.rideH);
      if (focused) setAcc(true);
      sync(); area.preview(state.amount); layout();
    };
    root._svSuccess = () => area.success();
    const ro = new ResizeObserver(layout);
    ro.observe(root);
    new MutationObserver(ms => { ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) ro.observe(n); })); layout(); }).observe(body, { childList: true });
    // keyboard up: .focused. The keyboard drops its own toolbar (and, for a joined strip, its rounded top)
    // while the save area rides on it, and keeps that until it is down.
    const apply = on => {
      root.classList.toggle('focused', on);
      clearTimeout(root._accT);
      if (on) setAcc(true); else root._accT = setTimeout(() => setAcc(false), 260);
      if (area.onFocus) area.onFocus(on);
    };
    // Reduce Motion: the shell fades the riding bar out and back in (200 ms) and moves it at 90 ms; the
    // area switches at the same moment with no movement, so the change reads as one cross-fade.
    const setFocused = on => { if (on === focused) return; focused = on; clearTimeout(fT); if (reduceMotion()) fT = setTimeout(() => apply(on), 90); else apply(on); requestAnimationFrame(fit); };
    // On a cover that holds still, a downward drag moves the cover with the finger and lets go like a
    // sheet: far or fast enough dismisses (App.dismiss, the same as Cancel), otherwise it springs back.
    // An upward or sideways drag does nothing. Keyboard up: no drag (the keyboard owns the gesture).
    root.addEventListener('pointerdown', e => {
      if (!fixedOn || focused || e.button > 0 || e.target.closest('input, textarea, select, [contenteditable]')) return;
      const pres = root.closest('.pres-cover');
      if (!pres) return;
      const x0 = e.clientX, y0 = e.clientY, k = pres.getBoundingClientRect().height / (pres.offsetHeight || 1) || 1, hist = [];
      let on = false, dy = 0;
      const end = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); };
      const move = ev => {
        if (ev.pointerId !== e.pointerId) return;
        const d = (ev.clientY - y0) / k, dx = (ev.clientX - x0) / k;
        if (!on) {
          if (Math.abs(d) < 7 && Math.abs(dx) < 7) return;
          if (d <= 0 || Math.abs(dx) > Math.abs(d)) { end(); return; }
          on = true; pres.style.transition = 'none'; root.classList.add('xp-dragging');
          try { window.getSelection().removeAllRanges(); root.setPointerCapture(e.pointerId); } catch (err) { /* */ }
        }
        dy = Math.max(0, d);
        pres.style.transform = `translateY(${dy.toFixed(1)}px)`;
        hist.push([performance.now(), dy]); if (hist.length > 6) hist.shift();
        ev.preventDefault();
      };
      const up = ev => {
        if (ev.pointerId !== e.pointerId) return;
        end();
        if (!on) return;
        root.classList.remove('xp-dragging');
        const eat = ce => { ce.stopPropagation(); ce.preventDefault(); };
        root.addEventListener('click', eat, true); setTimeout(() => root.removeEventListener('click', eat, true), 0);
        const a = hist[0] || [0, 0], b = hist[hist.length - 1] || a, v = (b[1] - a[1]) / Math.max(16, b[0] - a[0]);
        if (dy > 140 || (v > 0.5 && dy > 24)) { App.dismiss(); return; }
        pres.style.transition = `transform ${reduceMotion() ? 200 : 420}ms cubic-bezier(.32,.72,0,1)`;
        pres.style.transform = 'translateY(0px)';
      };
      window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
    });
    root.addEventListener('focusin', e => { if (e.target.matches('input[type=text],textarea')) setFocused(true); });
    root.addEventListener('focusout', () => setTimeout(() => { if (!root.contains(document.activeElement)) setFocused(false); }, 0));
    root.addEventListener('kb:show', () => setFocused(true));
    root.addEventListener('kb:hide', () => { if (!root.contains(document.activeElement)) setFocused(false); });
    build();
    // day(ymd): the date the expense will be saved on; C marks that day's window (this month only)
    const day = v => { const d = fromYmd(v), now = new Date(); const n = d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() ? d.getDate() : 0; state.day = n; if (area.day) area.day(n); };
    return { root, body, btn, preview, day };
  }
  // StreetSectionHeader: label, then the figure 8 pt after the text, feet 1 pt under the baseline.
  const sectionHdr = (title, kind) => { const el = h(`<div class="xp-shdr"><span>${esc(title)}</span></div>`); if (kind) el.appendChild(figure(kind)); return el; };

  // Category Menu row (CategoryMenuRow).
  function categoryRow(getId, setId) {
    const row = h(`<div class="xp-frow btn" role="button"><span class="xp-lbl">${L.category}</span><span class="xp-val"></span><span class="xp-updown">⌃<br>⌄</span></div>`);
    row.querySelector('.xp-updown').innerHTML = '<svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 5 L4.5 1.5 L8 5 M1 9 L4.5 12.5 L8 9"/></svg>';
    const paint = () => {
      const c = cat(getId());
      row.querySelector('.xp-val').innerHTML = c ? `<span style="color:var(--fg);display:grid">${ic(c.icon || 'tag', 18)}</span>${esc(c.name)}` : esc(L.select_category);
    };
    row.addEventListener('click', () => {
      const items = st().categories.map(c => ({ label: c.name, icon: c.icon || 'tag', checked: c.id === getId(), onTap: () => { setId(c.id); paint(); } }));
      if (!items.length) items.push({ label: L.no_categories, onTap: () => {} });
      items.push({ divider: true }, { label: L.create_category, icon: 'plus', noCheckCol: false, onTap: createCategory });
      openMenu(row, items);
    });
    paint();
    row._paint = paint;
    return row;
  }
  function createCategory() {
    // Category management belongs to the Settings worker; open it if registered, else explain.
    try { if (App.has && App.has('categories')) { App.present('categories', {}, { style: 'sheet' }); return; } } catch (e) { /* */ }
    App.toast(L.create_category);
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
  // Amount: first row of every expense form (Add, Edit, voice result, recurring). Currency label leading,
  // display-font value trailing; the value steps down to fit long numbers.
  // Title field grows with the text up to 3 lines, then scrolls.
  function growTA(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 3 * 22 + 2) + 'px'; ta.style.overflowY = ta.scrollHeight > 3 * 22 + 2 ? 'auto' : 'hidden'; }
  function amountRow(initial, onChange) {
    const row = h(`<label class="xp-frow xp-amtrow"><span class="xp-amtcur">${esc(sym())}</span><input class="xp-amt" type="text" placeholder="0" aria-label="${esc(L.amount)}" autocomplete="off" enterkeyhint="done"></label>`);
    const inp = row.querySelector('input'); inp.value = initial || '';
    // Decision 5: title comes first, so the amount is the last text field; Return closes the keyboard
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
    const fit = () => {
      // --d-amount (30 px); shrinks only this display amount, floor .72 (22 px)
      inp.style.fontSize = ''; let size = 30;
      while (inp.clientWidth && inp.scrollWidth > inp.clientWidth && size > 22) { size -= 2; inp.style.fontSize = size + 'px'; }
    };
    bindAmount(inp, v => { fit(); onChange(v); });
    requestAnimationFrame(fit);
    row._input = inp; row._fit = fit;
    return row;
  }
  function toggle(checked, onChange) {
    const t = h(`<input type="checkbox" class="xp-toggle" ${checked ? 'checked' : ''}>`);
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
  // Expenses tab
  // =====================================================================
  const XQ = { search: '', period: 'all', cats: [], start: new Date(), end: new Date() };
  const X = { selecting: false, sel: new Set(), undo: null, undoTimer: null, toast: null, limit: 40, dom: null, nav: null, justAdded: new Set() };
  const voice = { state: 'idle', t1: null, t2: null, items: null };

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
    ids.forEach(id => X.justAdded.add(id)); // restored rows play the insert
    ids.forEach(id => Store.restoreExpense(id));
    xPaintDock();
  }
  const voiceBusy = () => voice.state !== 'idle';
  const mounted = () => !!X.dom && (X.dom.building || X.dom.root.isConnected);

  function xPaint() {
    if (!mounted()) return;
    const empty = !st().expenses.length;
    if (empty !== X.dom.empty) { X.dom.ctx && X.dom.ctx.rerender(); return; }
    X.dom.results = empty ? [] : results();
    xPaintNav();
    if (empty) { xPaintDock(); return; }
    xPaintSub(); xPaintChips(); xPaintList(); xPaintDock(); titleFigure();
  }
  // capFigure(.shopper) on the "Expenses" large title, centered on the line. Paces 40 pt like the Today figure
  // (20 pt/s, rests 1.6 s right / 1.0 s left, faces its walk); rest spot 20 + 40 pt after the text so the walk
  // keeps 20 pt clear of the word. One element per session, re-attached after re-renders so the walk-in
  // (first leg, fading in) plays once; static under Reduce Motion, removed while selecting.
  function titleFigure() {
    requestAnimationFrame(() => {
      if (!X.dom || !X.dom.root.isConnected) return;
      const page = X.dom.root.closest('.page'), lt = page && page.querySelector('.large-title');
      if (!lt) return;
      const show = !X.selecting;
      const cur = lt.querySelector('.xp-fig');
      if (!show) { if (cur) cur.remove(); return; }
      if (cur) return;
      const fresh = !X.titleFig;
      if (fresh) X.titleFig = figure('shopper', { paces: true, pace: 40, walkIn: true });
      X.titleFig.classList.add('xp-titlefig');
      lt.appendChild(X.titleFig);
      // the ticker drops detached figures; put it back so it keeps pacing after a re-render or selection
      if (!fresh && !reduceMotion() && X.titleFig._fig) { FIGS.add(X.titleFig._fig); figKick(); }
    });
  }
  function xPaintSub() {
    const r = X.dom.results || results();
    const total = r.reduce((s, e) => s + e.amount, 0);
    X.dom.sub.innerHTML = X.selecting ? esc(fmt(L.selected, X.sel.size))
      : `${esc(periodTitle())} · ${esc(plural(r.length, L.item_one, L.items))} · <b>${esc(money(total))}</b>`;
  }
  function xPaintNav() {
    const box = X.nav; if (!box) return;
    box.innerHTML = '';
    if (X.selecting) {
      const r = X.dom ? (X.dom.results || results()) : [];
      const all = r.length && r.every(e => X.sel.has(e.id));
      const sa = navText(all ? L.deselect_all : L.select_all, () => {
        if (all) X.sel.clear(); else r.forEach(e => X.sel.add(e.id));
        xPaint();
      }, { medium: true });
      sa.disabled = !r.length;
      box.append(sa, navText(L.done, endSelection));
      return;
    }
    if (st().expenses.length) {
      const f = h(`<button class="xp-circle" aria-label="${L.filter}">${ic('funnel', 22)}${hasFilters() ? '<span class="xp-dot"></span>' : ''}</button>`);
      f.addEventListener('click', () => App.present('expense-filter', {}, { style: 'sheet', detents: ['medium', 'large'] }));
      box.appendChild(f);
    }
    const m = h(`<button class="xp-circle" aria-label="${L.more}">${ic('ellipsis-horizontal', 22)}</button>`);
    m.addEventListener('click', () => {
      const items = [];
      if (X.dom && (X.dom.results || []).length) items.push({ label: L.select, icon: 'check-circle', noCheckCol: true, onTap: () => { X.selecting = true; X.selEnter = true; X.sel.clear(); xPaint(); X.selEnter = false; } });
      const n = (st().deleted || []).length;
      items.push({ label: L.deleted_expenses, sub: n ? plural(n, L.item_one, L.items) : '', icon: 'trash', noCheckCol: true, onTap: () => App.push('deleted-expenses') });
      openMenu(m, items);
    });
    box.appendChild(m);
  }
  function endSelection() { X.selecting = false; X.sel.clear(); xPaint(); }

  function xPaintChips() {
    const box = X.dom.chips; box.innerHTML = '';
    box.classList.toggle('disabled', X.selecting);
    QUICK.forEach(([k, label]) => {
      const c = h(`<button class="xp-chip${XQ.period === k ? ' on' : ''}">${esc(label)}</button>`);
      c.addEventListener('click', () => { XQ.period = k; X.limit = 40; X.chipSmooth = true; xPaint(); X.dom.scrollTop(); });
      box.appendChild(c);
    });
    const cu = h(`<button class="xp-chip${XQ.period === 'custom' ? ' on' : ''}">${ic('calendar', 13)}<span>${esc(XQ.period === 'custom' ? rangeText(XQ.start, XQ.end) : L.custom_range)}</span></button>`);
    cu.addEventListener('click', () => App.present('expense-range', {}, { style: 'sheet' }));
    box.appendChild(cu);
    if (XQ.cats.length) {
      const names = st().categories.filter(c => XQ.cats.includes(c.id)).map(c => c.name);
      const cc = h(`<button class="xp-chip on"><span>${esc(names.length === 1 ? names[0] : fmt(L.cats_count, names.length))}</span>${ic('x-mark', 13)}</button>`);
      cc.addEventListener('click', () => {
        cc.classList.add('xp-chip-out');
        setTimeout(() => { XQ.cats = []; xPaint(); }, reduceMotion() ? 0 : 250);
      });
      box.appendChild(cc);
    }
    requestAnimationFrame(() => {
      const on = [...box.querySelectorAll('.xp-chip.on')].pop();
      if (!on || on === box.firstElementChild) { if (box.scrollLeft) box.scrollTo({ left: 0, behavior: X.chipSmooth && !reduceMotion() ? 'smooth' : 'auto' }); X.chipSmooth = false; return; }
      const l = on.offsetLeft, r = l + on.offsetWidth, view = box.clientWidth;
      let to = null;
      if (r > box.scrollLeft + view - 36) to = r - view + 40;
      else if (l < box.scrollLeft + 14) to = l - 20;
      if (to != null) box.scrollTo({ left: Math.max(0, to), behavior: X.chipSmooth && !reduceMotion() ? 'smooth' : 'auto' });
      X.chipSmooth = false;
    });
  }

  function expenseRow(e) {
    const c = catOr(e.categoryId), d = new Date(e.date);
    const timed = d.getHours() !== 0 || d.getMinutes() !== 0;
    const selMark = X.selecting ? `<span class="xp-selmark${X.sel.has(e.id) ? ' on' : ''}${X.selEnter ? ' enter' : ''}">${X.sel.has(e.id) ? ic('check', 13) : ''}</span>` : '';
    const inserted = X.justAdded.delete(e.id); // play the insert once
    const row = h(`<div class="xp-row${X.selecting && X.sel.has(e.id) ? ' selected' : ''}${inserted ? ' xp-row-in' : ''}" data-id="${esc(e.id)}" role="button">
      ${selMark}<span class="xp-ricon">${ic(c.icon || 'tag', 18)}</span>
      <span class="xp-rtext"><div class="xp-rtitle">${esc((e.title || '').trim() || L.untitled)}</div><div class="xp-rsub">${esc(c.name)}${timed ? ' · ' + esc(fmtTime(d)) : ''}</div></span>
      <span class="xp-ramt${longAmt(e.amount) ? ' long' : ''}">${esc(money(e.amount))}</span></div>`);
    guardTap(row, () => {
      if (voiceBusy()) return;
      if (X.selecting) { X.sel.has(e.id) ? X.sel.delete(e.id) : X.sel.add(e.id); xPaint(); return; }
      App.present('edit-expense', { id: e.id }, { style: 'cover' });
    });
    onLongPress(row, () => {
      if (X.selecting) return;
      contextMenu(row, [
        { label: L.edit, icon: 'pencil', noCheckCol: true, onTap: () => App.present('edit-expense', { id: e.id }, { style: 'cover' }) },
        { label: L.add_again, icon: 'plus', noCheckCol: true, onTap: () => { const n = Store.addExpense({ title: e.title, amount: e.amount, categoryId: e.categoryId, date: new Date().toISOString(), note: '', source: 'manual' }); if (n && n.id) X.justAdded.add(n.id); } },
        { divider: true },
        { label: L.del, icon: 'trash', noCheckCol: true, destructive: true, onTap: () => { const w = row.closest('.xp-swipe') || row; w.classList.add('xp-row-out'); setTimeout(() => archive([e.id]), reduceMotion() ? 0 : 300); } }
      ]);
    });
    return row;
  }

  function xPaintList() {
    const box = X.dom.list; box.innerHTML = '';
    const r = X.dom.results;
    if (!r.length) {
      const q = XQ.search.trim();
      if (q && !hasFilters()) {
        box.appendChild(h(`<div class="xp-empty"><span class="xp-sysicon">${ic('magnifying-glass', 48)}</span><h3>${esc(fmt(L.no_results, q))}</h3><p>${esc(L.no_results_body)}</p></div>`));
      } else {
        const e = h(`<div class="xp-empty"><h3>${esc(L.no_found)}</h3><p>${esc(q ? fmt(L.no_matches_in, q, periodTitle()) : fmt(L.nothing_in, periodTitle()))}</p><button class="xp-pillbtn">${esc(L.clear_filters)}</button></div>`);
        e.querySelector('button').addEventListener('click', () => { XQ.period = 'all'; XQ.cats = []; XQ.search = ''; X.dom.searchInput.value = ''; X.dom.searchBox.classList.remove('has-text'); xPaint(); });
        box.appendChild(e);
      }
      return;
    }
    const gs = groupsOf(r, X.limit);
    gs.forEach(g => {
      const sec = h(`<section class="xp-group"><div class="xp-dayhdr"><span class="xp-daytitle">${esc(dayTitle(g.day))}</span><span class="xp-daytotal">${esc(money(g.total))}</span></div><div class="xp-card"></div></section>`);
      const card = sec.querySelector('.xp-card');
      g.items.forEach(e => {
        const row = expenseRow(e);
        if (X.selecting) card.appendChild(row);
        else appendDeletable(card, row, () => archive([e.id]), () => !X.selecting && !voiceBusy());
      });
      box.appendChild(sec);
    });
    if (r.length > X.limit) {
      const more = h(`<div class="xp-loadmore"><span class="xp-spinner"></span>${esc(L.loading_more)}</div>`);
      box.appendChild(more);
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); X.limit += 60; xPaintList(); } });
      io.observe(more);
    }
  }

  function xPaintDock() {
    if (!mounted()) return;
    const dock = X.dom.dock; dock.innerHTML = '';
    if (X.selecting) {
      if (X.toast) { X.toast.remove(); X.toast = null; } // the selection bar replaces the toast; it rises again afterwards
      const sel = (X.dom.results || []).filter(e => X.sel.has(e.id));
      const total = sel.reduce((s, e) => s + e.amount, 0);
      const bar = h(`<div class="xp-glassbar"><div class="xp-gtext">${esc(fmt(L.selected, sel.length))}${sel.length ? `<small>${esc(money(total))}</small>` : ''}</div>
        <button class="xp-redpill" ${sel.length ? '' : 'disabled'}>${ic('trash', 18)}${esc(L.del)}</button></div>`);
      bar.querySelector('button').addEventListener('click', () => {
        const ids = sel.map(e => e.id);
        X.selecting = false; X.sel.clear(); archive(ids); xPaint();
      });
      dock.appendChild(bar);
      return;
    }
    // Undo toast (ExpenseListView.undoToast). The page re-renders on every store change, so the toast is one
    // element kept across renders (X.toast): a repaint or a new batch only updates its text (SwiftUI keeps the
    // same view while undoBatch changes). Enter/exit run as Web Animations, which survive the re-append:
    // .move(edge: .bottom) + .opacity on .snappy; Reduce Motion = opacity only.
    let t = X.toast;
    const rm = reduceMotion();
    const away = rm ? { opacity: 0 } : { opacity: 0, transform: 'translateY(180px)' };
    const here = rm ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0)' };
    if (X.undo) {
      if (!t || t._leaving) {
        if (t) t.remove();
        t = h(`<div class="xp-glassbar xp-undobar"><span class="xp-muted" style="display:grid">${ic('trash', 18)}</span><div class="xp-gtext"></div><button class="xp-textbtn xp-undo">${esc(L.undo)}</button></div>`);
        t.querySelector('button').addEventListener('click', undo);
        X.toast = t;
        // start once it is in the document (an animation made on a detached node never starts)
        t.style.opacity = '0';
        requestAnimationFrame(() => {
          t.style.opacity = '';
          if (t.animate && t.isConnected) t.animate([away, here], { duration: rm ? 200 : 450, easing: rm ? 'ease' : 'cubic-bezier(.32,.72,0,1)', fill: 'backwards' });
        });
      }
      t.querySelector('.xp-gtext').textContent = fmt(L.moved, X.undo.ids.length);
      dock.appendChild(t);
    } else if (t) {
      if (!t._leaving) {
        t._leaving = true;
        t.style.pointerEvents = 'none';
        const done = () => { t.remove(); if (X.toast === t) X.toast = null; };
        if (t.animate) t.animate([here, away], { duration: rm ? 200 : 300, easing: rm ? 'ease' : 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).finished.then(done, done);
        else done();
      }
      if (t.isConnected || X.toast === t) dock.appendChild(t);
    }
    const busy = voiceBusy();
    const entry = h(`<div class="xp-entry"><button class="xp-addbtn" ${busy ? 'disabled' : ''}>${ic('plus', 18)}<span>${esc(L.add_expense)}</span></button>
      <button class="xp-mic${voice.state === 'rec' ? ' rec' : ''}" ${voice.state === 'proc' ? 'disabled' : ''} aria-label="${voice.state === 'rec' ? 'Stop recording' : 'Add expense by voice'}">${voice.state === 'rec' ? '<span class="xp-stop"></span>' : voice.state === 'proc' ? '<span class="xp-spinner"></span>' : ic('microphone', 18)}</button></div>`);
    entry.querySelector('.xp-addbtn').addEventListener('click', () => App.present('add-expense', {}, { style: 'cover' }));
    entry.querySelector('.xp-mic').addEventListener('click', () => {
      if (voice.state === 'idle') voiceStart(); else if (voice.state === 'rec') voiceStop();
    });
    dock.appendChild(entry);
  }

  // Voice: record ~2s with a live waveform, prepare ~1s, then the review page.
  function xPaintVoice() {
    if (!mounted()) return;
    const a = X.dom.voice; a.innerHTML = '';
    clearInterval(voice.wave);
    X.dom.root.classList.toggle('xp-voicing', voice.state !== 'idle');
    if (voice.state === 'idle') return;
    const card = h(`<div class="xp-voicecard">${voice.state === 'rec' ? '<span class="xp-wave"><i></i><i></i><i></i><i></i><i></i></span>' : '<span class="xp-wave"><span class="xp-spinner"></span></span>'}
      <span class="xp-vt">${esc(voice.state === 'rec' ? L.listening : L.preparing)}</span>
      <button class="xp-vclose" aria-label="Cancel voice entry">${ic('x-mark', 13)}</button></div>`);
    card.querySelector('.xp-vclose').addEventListener('click', voiceCancel);
    a.appendChild(card);
    if (voice.state === 'rec') {
      const bars = [...card.querySelectorAll('.xp-wave i')];
      const level = () => bars.forEach((b, i) => { const mid = 1 - Math.abs(i - 2) * 0.22; b.style.transform = `scaleY(${(0.18 + Math.random() * 0.82 * mid).toFixed(2)})`; });
      level();
      if (!reduceMotion()) voice.wave = setInterval(() => { if (!card.isConnected) { clearInterval(voice.wave); return; } level(); }, 100);
    }
  }
  function voiceStart() { voice.state = 'rec'; xPaintVoice(); xPaintDock(); voice.t1 = setTimeout(voiceStop, 2300); }
  function voiceStop() {
    clearTimeout(voice.t1); if (voice.state !== 'rec') return;
    voice.state = 'proc'; xPaintVoice(); xPaintDock();
    voice.t2 = setTimeout(() => {
      voice.state = 'idle'; xPaintVoice(); xPaintDock();
      openVoiceResult(sampleVoiceItems());
    }, 1000);
  }
  function voiceCancel() { clearTimeout(voice.t1); clearTimeout(voice.t2); voice.state = 'idle'; xPaintVoice(); xPaintDock(); }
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

  App.register('expenses', {
    title: L.expenses, largeTitle: true, tab: 1, live: true,
    navRight() { X.nav = h('<div class="xp-navbtns"></div>'); xPaintNav(); return X.nav; },
    render(params, ctx) {
      const root = h('<div class="xp-screen"><div class="xp-voice-anchor"></div></div>');
      const empty = !st().expenses.length;
      X.dom = { root, ctx, empty, building: true, voice: root.querySelector('.xp-voice-anchor') };
      if (empty) {
        X.selecting = false;
        const em = h(`<div class="xp-empty xp-grow"><h2>${esc(L.empty_title)}</h2><p>${esc(L.empty_body)}</p></div>`);
        em.prepend(streetEl('walker'));
        root.appendChild(em);
      } else {
        const sub = h('<div class="xp-sub"></div>');
        const search = h(`<label class="xp-search${XQ.search ? ' has-text' : ''}">${ic('magnifying-glass', 18)}<input type="search" placeholder="${esc(L.search_expenses)}" enterkeyhint="search"><button class="xp-clear" aria-label="Clear">${ic('x-mark', 11)}</button></label>`);
        const input = search.querySelector('input'); input.value = XQ.search;
        input.addEventListener('input', () => {
          XQ.search = input.value; X.limit = 40; search.classList.toggle('has-text', !!input.value);
          X.dom.results = results(); xPaintSub(); xPaintList(); xPaintNav();
        });
        search.querySelector('.xp-clear').addEventListener('click', e => { e.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); });
        const chips = h('<div class="xp-chips"></div>');
        const list = h('<div class="xp-list xp-grow"></div>');
        root.append(sub, search, chips, list);
        Object.assign(X.dom, { sub, chips, list, searchInput: input, searchBox: search });
      }
      const dock = h('<div class="xp-dock"></div>');
      root.appendChild(dock);
      X.dom.dock = dock;
      X.dom.scrollTop = () => { const sc = root.closest('[data-scroll]') || root.parentElement; if (sc && sc.scrollTop > 120) sc.scrollTop = 0; };
      X.dom.results = empty ? [] : results();
      if (!empty) { xPaintSub(); xPaintChips(); xPaintList(); }
      xPaintDock(); xPaintVoice(); xPaintNav(); titleFigure();
      X.dom.building = false;
      fillHeight(root); return root;
    },
    onShow() { xPaint(); },
    onHide() { voiceCancel(); }
  });

  // ---------- Filter sheet ----------
  let fDraft = null, fReset = null;
  function fPaintReset() { if (fReset && fDraft) fReset.disabled = !(fDraft.period !== 'all' || fDraft.cats.length); }
  App.register('expense-filter', {
    title: L.filter, largeTitle: false,
    navLeft() { fReset = navText(L.reset, () => { fDraft.period = 'all'; fDraft.cats = []; fDraft.paint(); }, { medium: true }); fPaintReset(); return fReset; },
    navRight() { return navText(L.done, () => { XQ.period = fDraft.period; XQ.cats = fDraft.cats.slice(); X.limit = 40; App.dismiss(); xPaint(); }); },
    render() {
      fDraft = { period: XQ.period, cats: XQ.cats.slice() };
      const root = h('<div class="xp-form-body" style="padding-bottom:32px"></div>');
      const checkRow = (labelHtml, on, onTap) => {
        const r = h(`<div class="xp-frow btn${/xp-lbl/.test(labelHtml) ? ' ico' : ''}">${labelHtml}<span class="xp-check">${on ? ic('check', 18) : ''}</span></div>`);
        r.addEventListener('click', onTap); return r;
      };
      fDraft.paint = () => {
        root.innerHTML = '';
        root.appendChild(sectionHdr(L.time_period));
        const c1 = h('<div class="xp-fcard"></div>');
        QUICK.forEach(([k, label]) => c1.appendChild(checkRow(`<span>${esc(label)}</span>`, fDraft.period === k, () => { fDraft.period = k; fDraft.paint(); })));
        const cr = h(`<div class="xp-frow btn ico"><span style="display:grid;color:var(--accent)">${ic('calendar', 18)}</span><span class="xp-lbl">${esc(L.custom_date_range)}</span>${fDraft.period === 'custom' ? `<span class="xp-val">${esc(rangeText(XQ.start, XQ.end))}</span>` : ''}<span class="xp-muted" style="display:grid">${ic('chevron-right', 14)}</span></div>`);
        cr.addEventListener('click', () => { XQ.cats = fDraft.cats.slice(); App.dismiss(); setTimeout(() => App.present('expense-range', {}, { style: 'sheet' }), 380); });
        c1.appendChild(cr);
        root.appendChild(c1);
        root.appendChild(sectionHdr(L.category));
        const c2 = h('<div class="xp-fcard"></div>');
        const cats = st().categories.slice().sort((a, b) => a.name.localeCompare(b.name));
        if (!cats.length) c2.appendChild(h(`<div class="xp-frow xp-muted">${esc(L.no_categories)}</div>`));
        else {
          c2.appendChild(checkRow(`<span style="display:grid;color:var(--accent)">${ic('squares-2x2', 18)}</span><span class="xp-lbl">${esc(L.all_categories)}</span>`, !fDraft.cats.length, () => { fDraft.cats = []; fDraft.paint(); }));
          cats.forEach(c => c2.appendChild(checkRow(`<span style="display:grid;color:var(--accent)">${ic(c.icon || 'tag', 18)}</span><span class="xp-lbl">${esc(c.name)}</span>`, fDraft.cats.includes(c.id), () => {
            const i = fDraft.cats.indexOf(c.id); i < 0 ? fDraft.cats.push(c.id) : fDraft.cats.splice(i, 1); fDraft.paint();
          })));
        }
        root.appendChild(c2);
        root.appendChild(h(`<div class="xp-ffoot">${esc(L.filter_hint)}</div>`));
        fPaintReset();
      };
      fDraft.paint();
      fillHeight(root); return root;
    }
  });

  // ---------- Custom date range sheet (CalendarPickerView) ----------
  let rDraft = null, rDone = null;
  App.register('expense-range', {
    title: L.custom_date_range, largeTitle: false,
    navLeft() { return cancelNav(); },
    navRight() { rDone = navText(L.done, () => { XQ.start = rDraft.a; XQ.end = rDraft.b; XQ.period = 'custom'; X.limit = 40; App.dismiss(); xPaint(); }); return rDone; },
    render() {
      rDraft = { a: sod(XQ.start), b: sod(XQ.end), step: 'start', month: new Date(XQ.start.getFullYear(), XQ.start.getMonth(), 1) };
      const root = h('<div class="xp-cal"></div>');
      const paint = () => {
        const { a, b, step, month } = rDraft;
        const days = dayDiff(a, b) + 1;
        let html = `<div class="xp-cal-instr"><span style="display:grid;color:var(--accent)">${ic('calendar', 18)}</span>${esc(step === 'start' ? L.instr1 : L.instr2)}</div>
          <div class="xp-cal-cards"><button class="xp-cal-card${step === 'start' ? ' on' : ''}" data-s="start"><small><i></i>${esc(L.date_from)}</small><b>${esc(fmtShort(a))}</b></button>
          <span class="xp-muted" style="display:grid">${ic('arrow-right', 18)}</span>
          <button class="xp-cal-card${step === 'end' ? ' on' : ''}" data-s="end"><small><i></i>${esc(L.date_to)}</small><b>${esc(fmtShort(b))}</b></button></div>
          <div class="xp-cal-len"><span style="display:inline-flex;align-items:center;gap:6px">${ic('arrows-right-left', 13)}${Math.max(days, 1)} ${Math.max(days, 1) === 1 ? 'day' : 'days'}</span><button data-reset>${ic('arrow-path', 14)}${esc(L.reset)}</button></div>
          <div class="xp-cal-grid"><div class="xp-cal-nav"><button class="xp-circle" data-m="-1">${ic('chevron-left', 13)}</button>
          <span>${esc(month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</span>
          <button class="xp-circle" data-m="1">${ic('chevron-right', 13)}</button></div><div class="xp-cal-week">`;
        const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const first = weekStartsMonday() ? 1 : 0;
        for (let i = 0; i < 7; i++) html += `<span>${names[(i + first) % 7]}</span>`;
        html += '</div><div class="xp-cal-days">';
        const lead = (month.getDay() - first + 7) % 7;
        for (let i = 0; i < lead; i++) html += '<span></span>';
        const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        for (let d = 1; d <= n; d++) {
          const dt = new Date(month.getFullYear(), month.getMonth(), d);
          const sel = sameDay(dt, a) || sameDay(dt, b), inR = dt > a && dt < b;
          // one continuous band: caps on the start/end days, rounded at row ends
          const multi = !sameDay(a, b), col = (lead + d - 1) % 7;
          const band = inR ? ' range' : multi && sameDay(dt, a) ? ' rs' : multi && sameDay(dt, b) ? ' re' : '';
          html += `<button data-d="${ymd(dt)}" class="${sel ? 'sel' : ''}${band}${band && col === 0 ? ' c0' : ''}${band && col === 6 ? ' c6' : ''}${sameDay(dt, new Date()) ? ' today' : ''}"><span>${d}</span></button>`;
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
        if (rDone) rDone.disabled = rDraft.b < rDraft.a;
      };
      paint();
      fillHeight(root); return root;
    }
  });

  // =====================================================================
  // Add expense (cover)
  // =====================================================================
  App.register('add-expense', {
    title: L.add_expense, largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params) {
      params = params || {};
      const s = { title: '', amount: '', catId: params.categoryId || (st().categories[0] && st().categories[0].id) || null,
        chose: false, date: ymd(new Date()), sugg: { cats: [], price: null }, usedCat: false, usedPrice: false, saved: false };
      const shell = formShell(L.save, save);
      const { root, body, btn } = shell;
      body.appendChild(sectionHdr(L.details, 'cyclist'));
      const aRow = amountRow('', v => { s.amount = v; check(); });
      const amt = aRow._input;
      const card = h('<div class="xp-fcard"></div>');
      const tRow = h(`<div class="xp-frow col"><textarea rows="1" placeholder="${esc(L.title_ph)}" enterkeyhint="next"></textarea><div class="xp-sugwrap"></div></div>`);
      const ta = tRow.querySelector('textarea'), sugWrap = tRow.querySelector('.xp-sugwrap');
      const cRow = categoryRow(() => s.catId, id => { s.catId = id; s.chose = true; check(); });
      const dRow = h(`<div class="xp-frow"><span class="xp-lbl">${esc(L.date)}</span></div>`);
      dRow.appendChild(datePill(s.date, { max: ymd(new Date()), onChange: v => { s.date = v; shell.day(v); } }));
      card.append(tRow, aRow, cRow, dRow);
      body.appendChild(card);

      // While saving (window lights) the button keeps its enabled look; repeat taps are ignored.
      const check = () => { btn.disabled = !s.saved && !(s.title.trim() && validAmt(s.amount) && cat(s.catId)); shell.preview(validAmt(s.amount)); };
      const paintSugg = () => {
        const cats = s.usedCat ? [] : s.sugg.cats, price = s.usedPrice ? null : s.sugg.price;
        sugWrap.innerHTML = '';
        if (!s.sugg.cats.length || (!cats.length && price == null)) return;
        const bar = h(`<div class="xp-sugg"><span class="xp-spark">${ic('sparkles', 13)}</span></div>`);
        if (price != null) {
          const p = h(`<button class="xp-schip">${esc(money(price))}</button>`);
          p.addEventListener('click', () => { amt.value = formatValue(price); aRow._fit(); s.amount = amt.value; s.usedPrice = true; paintSugg(); check(); });
          bar.appendChild(p);
        }
        cats.forEach(x => {
          const b = h(`<button class="xp-schip"><span style="color:var(--fg-2);display:grid">${ic(x.c.icon || 'tag', 13)}</span>${esc(x.c.name)}</button>`);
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
        s.saved = true; check(); document.activeElement && document.activeElement.blur();
        // Stored once the cover is gone, so the new row's insert animation is seen (and plays once).
        setTimeout(() => Promise.resolve(App.dismiss()).then(() => { const e = Store.addExpense(draft); if (e && e.id) X.justAdded.add(e.id); }), saveSuccess(root));
      }
      check();
      // Keyboard follows the sheet: focus when the sheet is ~70% up (110 ms into its 500 ms slide on the
      // shell's .32,.72,0,1 curve), so the 250 ms keyboard rise reads as one motion with the presentation.
      setTimeout(() => { if (root.isConnected && !document.activeElement.matches('input,textarea')) ta.focus({ preventScroll: true }); }, reduceMotion() ? 120 : 110);
      fillHeight(root); return root;
    }
  });

  // =====================================================================
  // Edit expense (cover)
  // =====================================================================
  App.register('edit-expense', {
    title: L.edit_expense, largeTitle: false,
    navLeft() { return cancelNav(); },
    render(params) {
      const e = st().expenses.find(x => x.id === (params && params.id));
      if (!e) return h(`<div class="xp-empty"><h3>${esc(L.no_found)}</h3></div>`);
      const d0 = new Date(e.date);
      const s = { title: e.title, amount: formatValue(e.amount), catId: cat(e.categoryId) ? e.categoryId : null, date: ymd(d0), time: hm(d0) };
      const { root, body, btn, preview } = formShell(L.save, save);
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
      requestAnimationFrame(() => growTA(ta));
      body.appendChild(h('<div style="height:18px"></div>'));
      const delCard = h(`<div class="xp-fcard"><div class="xp-frow destructive">${ic('trash', 18)}<span>${esc(L.delete_expense)}</span></div></div>`);
      delCard.firstElementChild.addEventListener('click', () => {
        App.actionSheet({ actions: [
          { label: L.delete_expense, style: 'destructive', onTap: () => { App.dismiss(); setTimeout(() => archive([e.id]), 50); } },
          { label: L.cancel, style: 'cancel' }
        ] });
      });
      body.append(delCard, h(`<div class="xp-ffoot">${esc(L.delete_footer)}</div>`));

      function check() {
        const ok = s.title.trim() && validAmt(s.amount);
        btn.disabled = !ok; preview(validAmt(s.amount));
        err.hidden = !(s.amount && !validAmt(s.amount));
      }
      ta.addEventListener('input', () => { if (/\n/.test(ta.value)) ta.value = ta.value.replace(/\n+/g, ' '); growTA(ta); s.title = ta.value; check(); });
      ta.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aRow._input.focus(); } });
      function save() {
        const v = validAmt(s.amount); if (!v || !s.title.trim()) return;
        const [hh, mm] = (s.time || '00:00').split(':').map(Number);
        const d = fromYmd(s.date); d.setHours(hh, mm, 0, 0);
        Store.updateExpense(e.id, { title: s.title.trim(), amount: v, categoryId: s.catId || e.categoryId, date: d.toISOString() });
        App.dismiss();
      }
      check();
      fillHeight(root); return root;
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
      const totalRow = `<div class="xp-totalrow"><span>${esc(L.vr_total)}</span><b class="xp-vtotal"></b></div>`;
      const { root, body, btn, preview } = formShell('', saveAll, totalRow);
      body.appendChild(sectionHdr(L.vr_header, 'cyclist'));
      const list = h('<div></div>'); body.appendChild(list);
      body.appendChild(h(`<div class="xp-vnote">${esc(L.vr_note)}</div>`));
      const problem = r => (!r.title.trim() || !validAmt(r.amount)) ? L.vr_need_title : !cat(r.catId) ? L.vr_need_cat : null;
      const setTitle = () => {
        const t = rows.length === 1 ? L.vr_one : fmt(L.vr_many, rows.length);
        if (ctx && typeof ctx.setTitle === 'function') ctx.setTitle(t);
      };
      const refresh = () => {
        const total = rows.reduce((a, r) => a + (validAmt(r.amount) || 0), 0);
        root.querySelector('.xp-vtotal').textContent = money(total); preview(total);
        btn.textContent = fmt(L.vr_save_all, rows.length);
        btn.disabled = !saved && (!rows.length || rows.some(problem));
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
        refresh();
        setTimeout(() => Promise.resolve(App.dismiss()).then(() => {
          drafts.forEach(dr => { const e = Store.addExpense(dr); if (e && e.id) X.justAdded.add(e.id); });
        }), saveSuccess(root));
      }
      refresh();
      fillHeight(root); return root;
    }
  });

  // =====================================================================
  // Deleted expenses (pushed from the Expenses "More" menu)
  // =====================================================================
  let delSearch = '';
  App.register('deleted-expenses', {
    title: L.deleted_expenses, largeTitle: true, live: true,
    render() {
      const root = h('<div class="xp-screen"></div>');
      const search = h(`<label class="xp-search${delSearch ? ' has-text' : ''}">${ic('magnifying-glass', 18)}<input type="search" placeholder="${esc(L.search_deleted)}"><button class="xp-clear" aria-label="Clear">${ic('x-mark', 11)}</button></label>`);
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
          list.appendChild(q
            ? h(`<div class="xp-empty"><span class="xp-sysicon">${ic('magnifying-glass', 48)}</span><h3>${esc(fmt(L.no_results, delSearch.trim()))}</h3><p>${esc(L.no_results_body)}</p></div>`)
            : h(`<div class="xp-empty"><span class="xp-sysicon">${ic('archive-box', 48, 'trash')}</span><h3>${esc(L.no_deleted)}</h3><p>${esc(L.deleted_empty_body)}</p></div>`));
          return;
        }
        const card = h('<div class="xp-card" style="margin-top:var(--gap-heading)"></div>');
        items.forEach(x => {
          const c = catOr(x.categoryId), dl = daysLeft(x);
          const row = h(`<div class="xp-row"><span class="xp-ricon dim">${ic(c.icon || 'tag', 18)}</span>
            <span class="xp-rtext"><div class="xp-rtitle">${esc(x.title || L.untitled)}</div><div class="xp-rsub">${esc(c.name)} · ${esc(fmtShort(x.date))}</div></span>
            <span class="xp-ramt xp-muted${longAmt(x.amount) ? ' long' : ''}">${esc(money(x.amount))}<small class="${dl <= 7 ? 'red' : ''}">${esc(dl > 0 ? plural(dl, L.day_left, L.days_left) : L.expired)}</small></span></div>`);
          const restore = () => Store.restoreExpense(x.id);
          const purge = () => App.actionSheet({ title: L.forever_title, message: L.forever_msg, actions: [
            { label: L.delete_perm, style: 'destructive', onTap: () => Store.purgeDeleted(x.id) },
            { label: L.cancel, style: 'cancel' }
          ] });
          const wrap = localSwipe(row, [
            { label: L.restore, icon: 'arrow-uturn-left', cls: 'restore', onTap: restore },
            { label: L.delete_perm, icon: 'trash', cls: 'purge', onTap: purge }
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
      fillHeight(root); return root;
    },
    onHide() { /* keep search like .searchable keeps text while on screen */ }
  });

  // =====================================================================
  // Recurring tab
  // =====================================================================
  const R = { filter: 'all', selecting: false, sel: new Set(), nav: null, ctx: null };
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
        const e = Store.addExpense({ title: r.title, amount: r.amount, categoryId: r.categoryId, date: d.toISOString(), note: '', source: 'manual' });
        if (e && e.id) X.justAdded.add(e.id);
        i++; next = occurrence(r.frequency, start, i);
      }
      Store.updateRecurring(r.id, { nextDate: next.toISOString(), lastProcessed: new Date().toISOString() });
    });
  }
  const rDelete = ids => {
    App.actionSheet({ title: ids.length > 1 ? fmt(L.rdel_many, ids.length) : L.rdel_title, message: L.rdel_msg, actions: [
      { label: L.del, style: 'destructive', onTap: () => { ids.forEach(id => Store.deleteRecurring(id)); R.selecting = false; R.sel.clear(); rRepaint(); } },
      { label: L.cancel, style: 'cancel', onTap: () => { if (openSwipe) openSwipe._close(); } }
    ] });
  };
  const openRecurringForm = id => { R.editId = id || null; App.present('add-recurring', id ? { id } : {}, { style: 'cover' }); };
  function rRepaint() { if (R.ctx) R.ctx.rerender(); rPaintNav(); }
  function rPaintNav() {
    const box = R.nav; if (!box) return; box.innerHTML = '';
    if (R.selecting) { box.appendChild(navText(L.cancel, () => { R.selecting = false; R.sel.clear(); rRepaint(); })); return; }
    if (st().recurring.length) {
      const s = h(`<button class="xp-circle" aria-label="${L.select}">${ic('check-circle', 22, 'check')}</button>`);
      s.addEventListener('click', () => { R.selecting = true; R.selEnter = true; R.sel.clear(); rRepaint(); R.selEnter = false; });
      box.appendChild(s);
    }
    const p = h(`<button class="xp-circle filled" aria-label="${L.add_recurring}">${ic('plus', 22)}</button>`);
    p.addEventListener('click', () => openRecurringForm(null));
    box.appendChild(p);
  }

  App.register('recurring', {
    title: L.recurring, largeTitle: true, tab: 2, live: true,
    navRight() { R.nav = h('<div class="xp-navbtns"></div>'); rPaintNav(); return R.nav; },
    render(params, ctx) {
      R.ctx = ctx;
      const root = h('<div class="xp-screen"></div>');
      const all = st().recurring;
      if (!all.length) {
        R.selecting = false;
        const e = h(`<div class="xp-empty xp-grow"><h2>${esc(L.no_recurring)}</h2><p>${esc(L.setup_recurring)}</p>
          <button class="xp-addbtn" style="margin-top:24px">${ic('plus', 18)}${esc(L.add_recurring)}</button></div>`);
        e.querySelector('button').addEventListener('click', () => openRecurringForm(null));
        e.prepend(streetEl('cyclist'));
        root.append(e);
        setTimeout(rPaintNav, 0);
        fillHeight(root); return root;
      }
      const running = all.filter(rRunning);
      if (R.selecting) root.appendChild(h(`<div class="xp-sub">${esc(fmt(L.selected, R.sel.size))}</div>`));
      else if (running.length) {
        const monthly = running.reduce((s, r) => s + r.amount * freqPerMonth(r.frequency), 0);
        const parts = L.monthly_fmt.split('%@');
        root.appendChild(h(`<div class="xp-sub">${esc(parts[0])}<b>${esc(money(monthly))}</b>${esc(parts[1] || '')} · ${esc(fmt(L.active_count, running.length))}</div>`));
      }
      // chips
      const chips = h('<div class="xp-chips"></div>');
      [['all', L.all, all.length], ['active', L.active, running.length], ['inactive', L.inactive, all.length - running.length]].forEach(([k, label, n]) => {
        const c = h(`<button class="xp-chip${R.filter === k ? ' on' : ''}"><span>${esc(label)}</span><span class="xp-count">${n}</span></button>`);
        c.addEventListener('click', () => { R.filter = k; [...R.sel].forEach(id => { const r = all.find(x => x.id === id); if (r && !visible(r)) R.sel.delete(id); }); ctx.rerender(); });
        chips.appendChild(c);
      });
      root.appendChild(chips);
      function visible(r) { return R.filter === 'all' || (R.filter === 'active' ? rRunning(r) : !rRunning(r)); }
      const sorted = all.filter(visible).sort((a, b) => {
        const ra = rRunning(a), rb = rRunning(b);
        if (ra !== rb) return ra ? -1 : 1;
        if (ra && rNext(a) - rNext(b)) return rNext(a) - rNext(b);
        return a.title.localeCompare(b.title);
      });
      // attention row: due or overdue charges
      const notes = all.filter(r => rRunning(r) && rDue(r)).sort((a, b) => rNext(a) - rNext(b));
      if (notes.length && !R.selecting) {
        const overdue = notes.some(rOverdue), f = notes[0];
        const a = h(`<div class="xp-attn ${overdue ? 'overdue' : 'due'}"><span class="xp-ricon">${ic(overdue ? 'exclamation-triangle' : 'bell', 18, 'bell')}</span>
          <span class="xp-rtext"><div class="xp-rtitle">${esc(notes.length > 1 ? fmt(L.and_more, f.title, notes.length - 1) : f.title)}</div><div class="xp-rsub">${esc(relDue(rNext(f)))}</div></span>
          <button class="xp-recordbtn">${esc(L.record)}</button></div>`);
        a.querySelector('button').addEventListener('click', recordDue);
        root.appendChild(a);
      }
      const list = h('<div class="xp-list xp-grow"></div>');
      if (!sorted.length) {
        const inact = R.filter === 'inactive';
        list.appendChild(h(`<div class="xp-empty" style="padding-top:54px"><h3>${esc(inact ? L.empty_inactive_t : L.empty_active_t)}</h3><p>${esc(inact ? L.empty_inactive_m : L.empty_active_m)}</p></div>`));
      } else {
        const weekEnd = addDays(sod(new Date()), 7);
        const groups = [['week', L.g_week], ['later', L.g_later], ['paused', L.g_paused]].map(([k, t]) => ({ k, t,
          items: sorted.filter(r => (!rRunning(r) ? 'paused' : rNext(r) < weekEnd ? 'week' : 'later') === k) })).filter(g => g.items.length);
        groups.forEach(g => {
          const sec = h(`<section class="xp-group"><div class="xp-dayhdr"><span class="xp-daytitle">${esc(g.t)}</span><span class="xp-daytotal">${esc(g.k === 'paused' ? plural(g.items.length, L.bill_one, L.bills) : money(g.items.reduce((s, r) => s + r.amount, 0)))}</span></div><div class="xp-card"></div></section>`);
          const card = sec.querySelector('.xp-card');
          g.items.forEach(r => card.appendChild(recurringRow(r)));
          list.appendChild(sec);
        });
      }
      root.appendChild(list);
      const dock = h('<div class="xp-dock"></div>');
      if (R.selecting) {
        const bar = h(`<div class="xp-glassbar"><div class="xp-gtext">${esc(fmt(L.selected, R.sel.size))}<small>${esc(L.recurring_expenses)}</small></div>
          <button class="xp-redpill" ${R.sel.size ? '' : 'disabled'}>${ic('trash', 18)}${esc(L.del)}</button></div>`);
        bar.querySelector('button').addEventListener('click', () => rDelete([...R.sel]));
        dock.appendChild(bar);
      }
      root.appendChild(dock);
      setTimeout(rPaintNav, 0);
      fillHeight(root); return root;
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
      ${R.selecting ? `<span class="xp-selmark${selOn ? ' on' : ''}${R.selEnter ? ' enter' : ''}">${selOn ? ic('check', 13) : ''}</span>` : ''}
      <span class="xp-ricon${run ? '' : ' muted'}">${ic(c.icon || 'tag', 18)}</span>
      <span class="xp-rtext"><div class="xp-rtitle${run ? '' : ' xp-muted'}">${esc(r.title || c.name)}</div>
      <div class="xp-rsub xp-rsubrow"><span class="xp-rfreq">${esc(freqName(r.frequency))} ·</span><span class="xp-rtint ${tint}">${esc(sched)}</span></div></span>
      <span class="xp-ramt${run ? '' : ' xp-muted'}${longAmt(r.amount) ? ' long' : ''}">${esc(money(r.amount))}</span></div>`);
    guardTap(row, () => {
      if (R.selecting) { selOn ? R.sel.delete(r.id) : R.sel.add(r.id); rRepaint(); return; }
      openRecurringForm(r.id);
    });
    onLongPress(row, () => {
      if (R.selecting) return;
      const items = [{ label: L.edit, icon: 'pencil', noCheckCol: true, onTap: () => openRecurringForm(r.id) }];
      if (!rExpired(r)) items.push({ label: r.active === false ? L.resume : L.pause, icon: r.active === false ? 'arrow-path' : 'clock', noCheckCol: true, onTap: () => toggleActive(r) });
      items.push({ divider: true }, { label: L.del, icon: 'trash', noCheckCol: true, destructive: true, onTap: () => rDelete([r.id]) });
      contextMenu(row, items);
    });
    if (R.selecting) return row;
    return localSwipe(row, [{ label: L.del, icon: 'trash', cls: 'del', onTap: () => rDelete([r.id]) }], { full: true });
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
      const { root, body, btn, preview } = formShell(L.save, save);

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
          const b = h(`<button class="${s.freq === k ? 'on' : ''}">${esc(name)}</button>`);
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
        const c4 = h('<div class="xp-fcard" style="margin-top:var(--gap-group)"></div>');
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
        if (!s.active || ex) return 0; // editing never backfills; due charges are recorded from the list

        if (ex && (ex.lastProcessed || ex.active === false)) return 0;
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
        if (!dates.length) c5.appendChild(h('<div class="xp-occ xp-muted">—</div>'));
        const n = pastCount(), since = fmtShort(start);
        const back = n === 0 ? '' : n === 1 ? fmt(L.backfill1, since) : fmt(L.backfillN, n, since);
        foot5.textContent = [dates.length > 2 ? L.then_every[s.freq] || '' : '', back].filter(Boolean).join(' ');
        foot5.hidden = !foot5.textContent;
      }

      if (ex) {
        const del = h(`<div class="xp-fcard" style="margin-top:var(--gap-group)"><div class="xp-frow destructive">${ic('trash', 18)}<span>${esc(L.rdel_button)}</span></div></div>`);
        del.firstElementChild.addEventListener('click', () => App.actionSheet({ title: L.rdel_title, message: L.rdel_msg, actions: [
          { label: L.del, style: 'destructive', onTap: () => { Store.deleteRecurring(ex.id); App.dismiss(); } },
          { label: L.cancel, style: 'cancel' }
        ] }));
        body.appendChild(del);
      }

      function check() {
        const ok = validAmt(s.amount) && s.title.trim() && cat(s.catId) && !(s.hasEnd && s.end < s.start);
        btn.disabled = !ok; preview(validAmt(s.amount));
      }
      ti.addEventListener('input', () => { s.title = ti.value; check(); });
      ti.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ai.focus(); } });

      function save() {
        const v = validAmt(s.amount); if (!v) return;
        const start = fromYmd(s.start), end = s.hasEnd ? fromYmd(s.end < s.start ? s.start : s.end) : null;
        const base = { title: s.title.trim(), amount: v, categoryId: s.catId, frequency: s.freq,
          startDate: start.toISOString(), endDate: end ? end.toISOString() : null, active: s.active };
        if (ex) {
          const scheduleChanged = ex.frequency !== s.freq || ymd(rStart(ex)) !== s.start;
          if (scheduleChanged || (s.active && ex.active === false)) base.nextDate = nextFrom(s.freq, start, new Date(), end).toISOString();
          Store.updateRecurring(ex.id, base);
        } else {
          // Past charges since the start date are added to expenses (backfill), then the next one is scheduled.
          const n = pastCount(); const added = [];
          for (let i = 0; i < n; i++) {
            const d = occurrence(s.freq, start, i); d.setHours(9, 0, 0, 0);
            const e = Store.addExpense({ title: base.title, amount: v, categoryId: s.catId, date: d.toISOString(), note: '', source: 'manual' });
            if (e && e.id) added.push(e.id);
          }
          added.forEach(x => X.justAdded.add(x));
          base.nextDate = nextFrom(s.freq, start, new Date(), end).toISOString();
          if (n) base.lastProcessed = new Date().toISOString();
          Store.addRecurring(base);
        }
        App.dismiss();
      }
      check(); paintPreview();
      fillHeight(root); return root;
    }
  });
})();
