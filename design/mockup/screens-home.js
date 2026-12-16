/* Cenzio mockup: Dashboard tab and screens reachable from it (home worker).
   Mirrors SmartSpend/Views/DashboardView.swift, BudgetSettingsView.swift, CategoryBudgetDetailView.swift,
   BudgetGoalsInfoView.swift, InfoPage.swift, InfoPopup.swift, MonthlySalaryView.swift, SupportChatView.swift,
   AnalyticsView.swift, GamificationView.swift, SpendingGoalsView.swift.
   Screen ids: dashboard, budget-settings, category-budget, budget-info, monthly-salary, add-spending-goal,
   insights, analytics, achievements, spending-goals, info-popup. */
(function () {
  'use strict';

  // ---------- strings (English, Localizable.xcstrings) ----------
  const L = {
    dash_year_day_format: '%@ · day %d',
    month_spending: 'Spent this month',
    dash_over_plan: 'Over your plan by',
    dash_left_until_month_end: 'Left until month end',
    dash_of_income_days_format: 'of %@ income · %d days left',
    dash_vs_last_month_format: '%@ vs last month', dash_spending_vs_format: 'Spending %1$@ vs %2$@', dash_spending_over_x_format: 'Spending over %1$@× %2$@',
    dash_legend_spent: 'Spent', dash_legend_bills: 'Bills', dash_legend_free: 'Free',
    set_income_for_budget: 'Set monthly income to see your plan',
    dash_set_income_hint: 'See how much is safe to spend each day',
    dash_safe_per_day: 'Safe per day', dash_daily_average: 'Daily average', dash_forecast: 'Month-end forecast',
    dash_spending_pace: 'Spending pace', dash_day_format: 'Day %d', dash_so_far: 'So far',
    dashboard_last_month: 'Last month', dash_delta_less_format: '%@ less', dash_delta_more_format: '%@ more',
    dash_key_month_total: 'This month, total', dash_key_daily: 'Daily', dash_today_short: 'today',
    dash_where_it_goes: 'Where it goes', dash_budgets: 'Budgets', other_categories: 'Other categories',
    dash_budget_over_format: '%@ over', dash_budget_of_format: 'of %@',
    dash_spotlight: 'Top spending', dash_top_places: 'Top places', dash_largest: 'Largest', dash_times_format: '%d times', dash_time_one: '%d time',
    dash_week_title: 'Your week', dash_week_days_format: '%@s',
    dash_week_peak_format: '**%@** cost you the most', dash_week_peak_caption_format: '%@ on average, %@ above a usual day',
    dash_week_light_format: '**%@** are your lightest day', dash_week_light_caption_format: '%@ on average',
    dash_week_weekend_more_format: 'Weekends cost **%@** more than weekdays',
    dash_week_weekend_less_format: 'Weekends cost **%@** less than weekdays',
    dash_week_weekend_caption_format: '%@ a day at weekends, %@ on weekdays', dash_week_times_format: '%@×',
    dash_week_day_category_format: 'On **%@**, most goes to **%@**', dash_week_day_category_caption_format: "%@ of that day's spending",
    dash_week_category_day_format: '**%@** spending peaks on **%@**', dash_week_category_day_caption_format: '%@ of it happens that day',
    dash_week_kicker_peak: 'Peak day', dash_week_kicker_light: 'Light day', dash_week_kicker_weekend: 'Weekends',
    dash_week_kicker_peak_category: 'Where it goes', dash_week_kicker_category_day: 'Category rhythm',
    dash_last_six_months: 'Last 6 months', dash_month_less_lead_format: '%@ is heading for **%@** less than average.',
    dash_month_more_lead_format: '%@ is heading for **%@** more than average.', dash_key_forecast: 'Forecast to month end',
    dash_key_average_format: 'Average %@',
    upcoming_bills: 'Upcoming bills', view_all: 'View all', due_today: 'Due today', due_tomorrow: 'Due tomorrow',
    due_in_days_format: 'Due in %d days', add_expense: 'Add Expense',
    budget_goals: 'Budget goals', budget_month_days_left: '%1$@ · %2$d days left', budget_row_left: '%@ left', budget_row_over: '%@ over', budget_left_in_budgets: 'Left in budgets', budget_over_budgets: 'Over budgets', budget_status_ahead: 'Ahead of pace',
    budget_total_used_percent: 'You spent %d%% of your total budget', budget_days_left: '%d days left', budget_day_left: '1 day left', budget_label_budget: 'Budget', budget_label_spent: 'Spent',
    budget_label_limit: 'Limit', budget_daily_allowance: 'You can spend about %@ a day until the month ends.',
    budget_daily_allowance_days: 'About %1$@ a day for the next %2$d days.',
    budget_no_limits_title: 'No limits yet', budget_no_limits_message: 'Switch on a category below and enter a monthly limit to start tracking.',
    budget_category_section: 'Category budgets', budget_active_count: '%d of %d set', budget_no_limit_section: 'No limit yet',
    budget_row_left_label: 'left', budget_row_over_label: 'over', budget_row_spent_of: '%@ of %@',
    budget_row_spent_this_month: '%@ this month', budget_row_nothing_spent: 'Nothing spent this month', budget_set_limit: 'Set limit',
    budget_goals_section: 'Spending goals', budget_no_goals_title: 'No spending goals',
    budget_no_goals_message: 'Create a target for a category and track progress over time.', budget_add_goal: 'Add goal',
    budget_suggest_title: 'Suggest from history', budget_reset_row_title: 'Reset category budgets',
    budget_reset_title: 'Reset all category budgets?', budget_reset_message: 'Your spending goals will stay in place.',
    budget_status_on_track: 'On track', near_limit: 'Near limit', over_budget: 'Over budget', budget_status_no_limit: 'No limit',
    budget_this_month: 'This month', budget_detail_no_limit: 'No limit yet. Set one to track this category.',
    budget_monthly_limit: 'Monthly limit', budget_no_limit_value: 'Not set', edit: 'Edit',
    budget_suggest_average: 'Avg (3 mo) %@', budget_suggest_last_month: 'Last month %@', budget_remove_limit: 'Remove limit',
    budget_last_six_months: 'Last 6 months', budget_average_short: '6-mo avg %@', budget_limit_short: 'limit %@',
    budget_expense_count: '%d expenses', budget_show_all: 'Show all (%d)', budget_show_less: 'Show less',
    budget_info_title: 'How budget goals work',
    budget_info_why_body: 'A monthly limit turns "I spend too much on food" into a number you can watch. You see trouble in the middle of the month, while there is still time to adjust, instead of after the money is gone.',
    budget_info_states_title: 'What the colors mean',
    budget_info_state_on_track: 'Spent less than 80% of the limit, and not ahead of the month.', budget_info_state_ahead: 'Spending faster than the month is passing: more of the limit is used than of the month.',
    budget_info_state_near: "Spent 80% of the limit or more. An early warning while there's still room to adjust.",
    budget_info_state_over: 'Spent more than the limit. The amount over is shown in red.',
    example_header: 'Example', budget_info_example: 'Example: %@ has a %@ limit, so the warning starts at %@.',
    budget_info_calc_title: "How it's calculated",
    budget_info_calc_month: 'Only expenses dated in the current calendar month count, from the 1st to the last day. Each month starts fresh, and nothing carries over.',
    budget_info_calc_category: 'Each category is measured on its own: what you spent in that category this month, divided by its monthly limit.',
    budget_info_calc_active: 'Only categories that are switched on with a limit above 0 are tracked. The totals at the top add up just those categories.',
    budget_info_alerts_title: "Where you'll see alerts",
    budget_info_alerts_body: "On the Dashboard a category turns red once it goes over its limit. Tap it to see its budget here. Alerts stay inside the app; Cenzio doesn't send notifications for budgets.",
    budget_info_more_title: 'Good to know',
    budget_info_more_goals: 'Spending goals are separate: they add up every expense ever recorded in their category, not just this month, and compare it with your target.',
    budget_info_more_suggest: 'Suggest from history sets each limit to your average monthly spending in that category over the last 3 months, plus 5%.',
    monthly_salary_title: 'Monthly income', budget_info_short: 'How it works', cancel: 'Cancel', save: 'Save', done: 'Done', reset: 'Reset', got_it: 'Got it',
    achievements_title: 'Achievements', level_format: 'Level %d', progress_to_level_format: 'Progress to Level %d',
    total_xp: 'Total XP', current_level: 'Current Level', expense_streak: 'Expense Streak', current_streak: 'Current Streak',
    best_streak: 'Best Streak', last_tracked: 'Last tracked', all: 'All', all_categories: 'All Categories',
    timeframe_week: 'Week', timeframe_month: 'Month', timeframe_year: 'Year', smartspend: 'Cenzio',
    tap_to_return_today: 'Tap to return to current', daily_avg: 'Daily Average', spendable_today: 'Spendable Today',
    categories: 'Categories', spending_trends: 'Spending Trends', category_breakdown: 'Category Breakdown', monthly_history: 'Last 12 Months'
  };
  function t(key) {
    const args = Array.prototype.slice.call(arguments, 1);
    let i = 0;
    return (L[key] || key).replace(/%%/g, '\u0000').replace(/%(?:(\d+)\$)?([@d])/g, function (_, pos) {
      const v = pos ? args[+pos - 1] : args[i++];
      return v == null ? '' : String(v);
    }).replace(/\u0000/g, '%');
  }
  /** `**%@**` parts become <b>, the rest stays secondary (leadText). */
  function lead(key, args) {
    let i = 0;
    const raw = (L[key] || key);
    return raw.split(/(\*\*%@\*\*|%@)/).map(function (part) {
      if (part === '**%@**') return '<b>' + esc(args[i++]) + '</b>';
      if (part === '%@') return esc(args[i++]);
      return esc(part);
    }).join('');
  }
  function plainLead(key, args) { return t.apply(null, [key].concat(args)).replace(/\*\*/g, ''); }

  // ---------- tiny DOM helpers ----------
  function h(html) { const tpl = document.createElement('template'); tpl.innerHTML = html.trim(); return tpl.content.firstElementChild; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // Heroicons (outline 24) that the contract's UI.icon list does not promise.
  const LOCAL_ICONS = {
    'chevron-down': 'm19.5 8.25-7.5 7.5-7.5-7.5',
    'arrow-up-right': 'm4.5 19.5 15-15m0 0H8.25m11.25 0v11.25',
    'arrow-down-right': 'm4.5 4.5 15 15m0 0V8.25m0 11.25H8.25',
    'arrow-trending-up': 'M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941',
    'arrow-trending-down': 'M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.51-5.511-3.181',
    'exclamation-circle': 'M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z',
    'exclamation-triangle': 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    'arrow-down-circle': 'm9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    'arrow-up-circle': 'm15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    backspace: 'M12 9.75 14.25 12m0 0 2.25 2.25M14.25 12l2.25-2.25M14.25 12 12 14.25m-2.58 4.92-6.374-6.375a1.125 1.125 0 0 1 0-1.59L9.42 4.83c.21-.211.497-.33.795-.33H19.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25h-9.284c-.298 0-.585-.119-.795-.33Z',
    'chevron-up-down': 'M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9',
    wallet: 'M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3'
  };
  function icon(name, size) {
    size = size || 22;
    if (LOCAL_ICONS[name]) return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + LOCAL_ICONS[name] + '"/></svg>';
    try { return window.UI && UI.icon ? (UI.icon(name, size) || '') : ''; } catch (e) { return ''; }
  }
  function $(root, sel) { return root.querySelector(sel); }
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  // Reduce Motion: one source, the shell (OS setting or ?reduce=1); .phone.reduce-motion is set with it
  function reduced() { return window.App && App.reduceMotion ? !!App.reduceMotion() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function hasScreen(id) {
    const A = window.App || {};
    if (typeof A.has === 'function') { try { return !!A.has(id); } catch (e) { /* ignore */ } }
    const reg = A.screens || A._screens || A.registry || A._registry;
    if (reg) return reg instanceof Map ? reg.has(id) : !!reg[id];
    return true;
  }
  function navBtn(label, onTap, bold) {
    const b = h('<button class="hm-navbtn' + (bold ? ' bold' : '') + '">' + esc(label) + '</button>');
    b.addEventListener('click', onTap);
    return b;
  }

  // ---------- animation loop (figures, pay scene) ----------
  // Runs at 30 fps like Swift's TimelineView(minimumInterval: 1/30) and parks (no rAF at all) while the
  // dashboard is off screen: another tab, a pushed page on top, or the document hidden. kick() resumes it.
  const anims = new Set();
  const FRAME_MS = 1000 / 30;
  let raf = 0, lastTick = 0;
  function parked(el) { return document.hidden || !!el.closest('.tab-stack:not(.active), .page.covered'); }
  function loop(ts) {
    raf = 0;
    let live = 0;
    const due = ts - lastTick >= FRAME_MS - 2;
    if (due) lastTick = ts;
    anims.forEach(function (a) {
      if (a.el.isConnected) a.seen = true;
      else if (a.seen || ts - a.born > 4000) { anims.delete(a); return; }
      if (a.seen && parked(a.el)) return;
      live++;
      if (due) a.fn(ts);
    });
    if (live) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && anims.size) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', kick);
  function animate(el, fn) {
    anims.add({ el: el, fn: fn, born: performance.now(), seen: false });
    kick();
  }
  /** Writes SVG markup by changing attributes on the existing nodes (no subtree rebuild) when the shape
      is the same as last frame; skips the frame when nothing changed. */
  const svgScratch = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  function sameShape(a, b) {
    if (a.childElementCount !== b.childElementCount) return false;
    for (let i = 0; i < a.children.length; i++) if (a.children[i].tagName !== b.children[i].tagName || !sameShape(a.children[i], b.children[i])) return false;
    return true;
  }
  function syncAttrs(a, b) {
    for (let i = 0; i < b.attributes.length; i++) { const at = b.attributes[i]; if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); }
    for (let i = a.attributes.length - 1; i >= 0; i--) { const n = a.attributes[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    if (!b.childElementCount && a.textContent !== b.textContent) a.textContent = b.textContent;
    for (let i = 0; i < b.children.length; i++) syncAttrs(a.children[i], b.children[i]);
  }
  function patchSvg(svg, markup) {
    if (svg._hmMarkup === markup) return;
    svg._hmMarkup = markup;
    svgScratch.innerHTML = markup;
    if (!sameShape(svg, svgScratch)) { svg.innerHTML = markup; return; }
    for (let i = 0; i < svgScratch.children.length; i++) syncAttrs(svg.children[i], svgScratch.children[i]);
  }

  // ---------- data helpers ----------
  const S = function () { return window.Store.state; };
  function settings() { return S().settings || {}; }
  function currency() { return settings().currency || 'UZS'; }
  function sod(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function dim(d) { return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
  function sum(list) { return list.reduce(function (a, e) { return a + (+e.amount || 0); }, 0); }
  function expenses() {
    return (S().expenses || []).map(function (e) { return Object.assign({}, e, { d: new Date(e.date), amount: +e.amount || 0 }); });
  }
  function cat(id) {
    let c = null;
    try { c = window.Store.cat(id); } catch (e) { /* ignore */ }
    return c || { id: id, name: 'Other', icon: 'tag', color: 'var(--fg-2)', budget: 0 };
  }
  function categories() { return S().categories || []; }
  function monthName(d, style) { const s = d.toLocaleString('en-US', { month: style || 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); }
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function symbolFor(c) {
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: c }).formatToParts(0).find(function (p) { return p.type === 'currency'; }).value; } catch (e) { return c + ' '; }
  }
  /** Numbers come from data.js so every screen formats alike: Store.fmt (full), Store.fmtCompact (charts,
      legends, chips), Store.pct (change badges). */
  function full(n) { return Store.fmt(n, currency()); }
  const money = full;
  function compact(n) { return Store.fmtCompact(n, { currency: currency() }); }
  function compactNumber(n) { return Store.fmtCompact(n, { currency: currency(), unit: false }); }
  function numberOnly(n) { const s = full(n); return currency() === 'UZS' ? s.replace(/ so'm$/, '') : s; }
  function pct(share) { return Math.round(share * 100) + '%'; }
  /** Amount as HTML with a smaller "so'm" unit; short = compact (15.5M). */
  function moneyHTML(n, short) {
    if (currency() !== 'UZS') return esc(short ? compact(n) : full(n));
    return esc(short ? compactNumber(n) : numberOnly(n)) + '<span class="hm-unit">so\'m</span>';
  }
  /** Display amount with the small unit; suffix ("left", "over") joins the unit: "667,000 so'm left". */
  function amountHTML(n, suffix) {
    if (currency() !== 'UZS') return esc(full(n)) + (suffix ? '<span class="hm-unit">' + esc(suffix) + '</span>' : '');
    return esc(numberOnly(n)) + '<span class="hm-unit">so\'m' + (suffix ? ' ' + esc(suffix) : '') + '</span>';
  }

  // ---------- shrink-to-fit (SwiftUI lineLimit(1) + minimumScaleFactor) ----------
  // fit(box, sel, min): every `sel` element inside box (or box itself) shrinks by one shared factor
  // until all fit on one line; below `min` they switch to their data-short text (compact amounts).
  const fitRO = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { fitNow(e.target); }); }) : null;
  function fit(box, sel, min, custom) {
    box._hmFit = { sel: sel, min: min || 0.7, w: 0, custom: custom };
    if (fitRO) fitRO.observe(box); else setTimeout(function () { refit(box); }, 0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { refit(box); });
    return box;
  }
  function refit(box) { if (box && box._hmFit) { box._hmFit.w = 0; fitNow(box); } }
  function fitNow(box) {
    const cfg = box._hmFit;
    if (!cfg || !box.isConnected) return;
    const w = box.clientWidth;
    if (!w || cfg.w === w) return;
    cfg.w = w;
    if (cfg.custom) { cfg.custom(box); return; }
    const els = cfg.sel ? $$(box, cfg.sel) : [box];
    function scale() {
      let k = 1;
      els.forEach(function (el) { if (el.scrollWidth > el.clientWidth + 0.5) k = Math.min(k, el.clientWidth / el.scrollWidth); });
      return k;
    }
    els.forEach(function (el) {
      if (el.dataset.full == null) el.dataset.full = el.innerHTML;
      el.innerHTML = el.dataset.full;
      el.style.fontSize = '';
    });
    let k = scale();
    if (k < cfg.min && els.some(function (el) { return el.dataset.short != null; })) {
      els.forEach(function (el) { if (el.dataset.short != null) el.innerHTML = el.dataset.short; });
      k = scale();
    }
    if (k < 1) {
      k = Math.max(k * 0.98, cfg.min);
      els.forEach(function (el) { el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * k).toFixed(2) + 'px'; });
    }
  }

  // Salary per month (MonthlySalaryView). Stored in settings.salaries {"2026-12": amount}; settings.salary is this month.
  function salaryFor(y, m) {
    const s = settings(), map = s.salaries || {}, k = y + '-' + (m + 1), now = new Date();
    if (Object.prototype.hasOwnProperty.call(map, k)) return +map[k] || 0;
    return (y === now.getFullYear() && m === now.getMonth()) ? (+s.salary || +s.monthlySalary || 0) : 0;
  }
  function setSalary(y, m, v) {
    const map = Object.assign({}, settings().salaries || {});
    map[y + '-' + (m + 1)] = v;
    const now = new Date();
    if (y === now.getFullYear() && m === now.getMonth()) Store.setSetting('salary', v);
    Store.setSetting('salaries', map);
  }

  // Recurring
  function stepDate(d, f) {
    const x = new Date(d);
    if (f === 'daily') x.setDate(x.getDate() + 1);
    else if (f === 'weekly') x.setDate(x.getDate() + 7);
    else if (f === 'yearly') x.setFullYear(x.getFullYear() + 1);
    else x.setMonth(x.getMonth() + 1);
    return x;
  }
  function upcomingRecurringThisMonth() {
    const now = new Date(), today = sod(now), end = addMonths(now, 1);
    let total = 0;
    (S().recurring || []).forEach(function (r) {
      if (r.active === false || !r.nextDate) return;
      let d = new Date(r.nextDate), n = 0;
      while (d < end && n++ < 400) { if (d >= today) total += +r.amount || 0; d = stepDate(d, r.frequency); }
    });
    return total;
  }
  function upcomingBills() {
    const today = sod(new Date()), limit = addDays(today, 7);
    return (S().recurring || []).filter(function (r) {
      if (r.active === false || !r.nextDate) return false;
      const d = new Date(r.nextDate);
      return d >= today && d <= addDays(limit, 1) && sod(d) <= limit;
    }).sort(function (a, b) { return new Date(a.nextDate) - new Date(b.nextDate); });
  }
  function dueText(date) {
    const days = Math.round((sod(date) - sod(new Date())) / 864e5);
    if (days === 0) return t('due_today');
    if (days === 1) return t('due_tomorrow');
    return t('due_in_days_format', days);
  }
  function spendable(monthTotal) {
    const now = new Date(), income = salaryFor(now.getFullYear(), now.getMonth());
    const upcoming = upcomingRecurringThisMonth();
    const after = income - monthTotal - upcoming;
    const daysRemaining = Math.max(dim(now) - now.getDate() + 1, 1);
    return { income: income, upcoming: upcoming, after: after, daysRemaining: daysRemaining, perDay: Math.max(after, 0) / daysRemaining };
  }

  /** DashboardOverview */
  function overview() {
    const now = new Date(), today = sod(now), ms = monthStart(now), days = dim(now), elapsed = now.getDate();
    const past = expenses().filter(function (e) { return e.d <= now; });
    const daily = new Map(), counts = new Map();
    past.forEach(function (e) { const k = sod(e.d).getTime(); daily.set(k, (daily.get(k) || 0) + e.amount); counts.set(k, (counts.get(k) || 0) + 1); });
    function running(start, n) {
      let tot = 0; const out = [];
      for (let i = 0; i < n; i++) { tot += daily.get(addDays(start, i).getTime()) || 0; out.push({ day: i + 1, amount: tot }); }
      return out;
    }
    const cur = past.filter(function (e) { return e.d >= ms; });
    const monthTotal = sum(cur);
    const monthCum = running(ms, elapsed);
    const ps = addMonths(ms, -1), prevAll = running(ps, dim(ps));
    const prevCum = prevAll.length && prevAll[prevAll.length - 1].amount > 0 ? prevAll : [];
    const prevToDate = prevCum.length ? prevCum[Math.min(elapsed, prevCum.length) - 1].amount : 0;
    const calendarDays = [];
    for (let i = 0; i < days; i++) { const d = addDays(ms, i); calendarDays.push({ day: i + 1, amount: daily.get(d.getTime()) || 0, isFuture: d > today }); }

    // weekday window: 12 weeks
    const windowStart = addDays(today, -(12 * 7 - 1));
    let first = null;
    daily.forEach(function (_, k) { if (k >= windowStart.getTime() && k <= today.getTime() && (first === null || k < first)) first = k; });
    const wTot = {}, wOcc = {}, wCat = {}, catDays = {};
    let sample = 0;
    if (first !== null) {
      for (let d = new Date(first); d <= today; d = addDays(d, 1)) {
        const wd = d.getDay() + 1;
        wTot[wd] = (wTot[wd] || 0) + (daily.get(d.getTime()) || 0);
        wOcc[wd] = (wOcc[wd] || 0) + 1;
        sample++;
      }
      past.forEach(function (e) {
        const d = sod(e.d);
        if (d.getTime() < first || d > today) return;
        const wd = d.getDay() + 1;
        wCat[wd] = wCat[wd] || {};
        wCat[wd][e.categoryId] = (wCat[wd][e.categoryId] || 0) + e.amount;
        catDays[e.categoryId] = catDays[e.categoryId] || new Set();
        catDays[e.categoryId].add(d.getTime());
      });
    }
    const weekStartMon = (settings().weekStart || 'monday') === 'monday';
    const weekdayAverages = [];
    for (let o = 0; o < 7; o++) {
      const wd = ((weekStartMon ? 1 : 0) + o) % 7 + 1;
      weekdayAverages.push({ weekday: wd, average: wOcc[wd] ? (wTot[wd] || 0) / wOcc[wd] : 0 });
    }

    const newest = cur.slice().sort(function (a, b) { return b.d - a.d; });
    const groups = {}, order = [];
    newest.forEach(function (e) {
      const disp = String(e.title || '').trim(), key = disp.toLowerCase();
      if (!key) return;
      if (groups[key]) { groups[key].amount += e.amount; groups[key].count++; }
      else { groups[key] = { title: disp, categoryId: e.categoryId, amount: e.amount, count: 1 }; order.push(key); }
    });
    const topTitles = order.map(function (k) { return groups[k]; }).sort(function (a, b) { return b.amount - a.amount || a.title.localeCompare(b.title); }).slice(0, 5);
    const largest = newest.slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
    const catTotals = {};
    cur.forEach(function (e) { catTotals[e.categoryId] = (catTotals[e.categoryId] || 0) + e.amount; });
    const sortedCategories = Object.keys(catTotals).map(function (id) { return { categoryId: id, amount: catTotals[id] }; }).sort(function (a, b) { return b.amount - a.amount; });

    const hist = {};
    past.forEach(function (e) { const k = monthStart(e.d).getTime(); hist[k] = (hist[k] || 0) + e.amount; });
    const previousMonthsWithExpenses = Object.keys(hist).filter(function (k) { return +k < ms.getTime() && hist[k] > 0; });
    const monthlyHistory = [];
    for (let o = 5; o >= 0; o--) { const m = addMonths(ms, -o); monthlyHistory.push({ month: m, amount: hist[m.getTime()] || 0 }); }

    const dailyAverage = elapsed > 0 ? monthTotal / elapsed : 0;
    return {
      now: now, monthStart: ms, daysInMonth: days, daysElapsed: elapsed, monthExpenses: cur, monthTotal: monthTotal,
      monthCumulative: monthCum, previousMonthCumulative: prevCum, previousMonthToDateTotal: prevToDate, calendarDays: calendarDays,
      weekdayAverages: weekdayAverages, weekdayCategoryTotals: wCat, categoryExpenseDays: catDays, weekdaySampleDays: sample,
      topTitles: topTitles, largest: largest, sortedCategories: sortedCategories, previousMonthsWithExpenses: previousMonthsWithExpenses,
      monthlyHistory: monthlyHistory, dailyAverage: dailyAverage, projectedMonthTotal: dailyAverage * days
    };
  }

  /** The one "vs last month" figure for every screen: this month so far against the same days of last
      month (Dashboard chip and Insights use this). null when there is nothing to compare. */
  function monthChange(ov) {
    ov = ov || overview();
    if (!(ov.monthTotal > 0) || !(ov.previousMonthToDateTotal > 0)) return null;
    return { ch: (ov.monthTotal - ov.previousMonthToDateTotal) / ov.previousMonthToDateTotal, prevName: monthName(addMonths(ov.monthStart, -1), 'short') };
  }
  /** "Spending +28% vs Nov": red when spending is up, green when down; "over 5x" above +500%. */
  function changeChip(mc) {
    const p = Math.round(Math.abs(mc.ch) * 100), up = mc.ch > 0 && p > 0, down = mc.ch < 0 && p > 0;
    const txt = mc.ch > 5 ? t('dash_spending_over_x_format', '5', mc.prevName) : t('dash_spending_vs_format', Store.pct(mc.ch * 100), mc.prevName);
    return '<span class="hm-chg' + (up ? ' up' : down ? ' down' : '') + '">' + (up || down ? icon(up ? 'arrow-trending-up' : 'arrow-trending-down', 12) : '') + '<span>' + esc(txt) + '</span></span>';
  }
  /** The one peak weekday (12-week window of DashboardOverview): "Your week" and Insights agree. */
  function peakWeekday(ov) {
    const nonZero = (ov || overview()).weekdayAverages.filter(function (w) { return w.average > 0; });
    return nonZero.length ? nonZero.reduce(function (a, b) { return b.average > a.average ? b : a; }) : null;
  }

  /** DashboardOverview.weeklyInsights */
  function weeklyInsights(ov) {
    const out = [];
    const avg = {};
    ov.weekdayAverages.forEach(function (w) { avg[w.weekday] = w.average; });
    const A = function (wd) { return avg[wd] || 0; };
    const name = function (wd) { return t('dash_week_days_format', WEEKDAYS[wd - 1]); };
    const nonZero = ov.weekdayAverages.filter(function (w) { return w.average > 0; });
    const peak = peakWeekday(ov);
    if (peak) {
      const others = [1, 2, 3, 4, 5, 6, 7].filter(function (d) { return d !== peak.weekday; }).map(A);
      const above = peak.average - others.reduce(function (a, b) { return a + b; }, 0) / others.length;
      if (above > 0) out.push({ kicker: 'dash_week_kicker_peak', key: 'dash_week_peak_format', args: [name(peak.weekday)], caption: t('dash_week_peak_caption_format', compact(peak.average), compact(above)) });
      const lights = ov.weekdayAverages.filter(function (w) { return w.average > 0 && w.weekday !== peak.weekday && w.average < peak.average; });
      if (lights.length) {
        const light = lights.reduce(function (a, b) { return b.average < a.average ? b : a; });
        out.push({ kicker: 'dash_week_kicker_light', key: 'dash_week_light_format', args: [name(light.weekday)], caption: t('dash_week_light_caption_format', compact(light.average)) });
      }
    }
    const weekend = (A(7) + A(1)) / 2, work = [2, 3, 4, 5, 6].map(A).reduce(function (a, b) { return a + b; }, 0) / 5;
    if (weekend > 0 && work > 0) {
      const r = weekend / work;
      if (r < 0.9 || r > 1.1) {
        const more = r > 1, times = (more ? r : work / weekend).toFixed(1);
        out.push({ kicker: 'dash_week_kicker_weekend', key: more ? 'dash_week_weekend_more_format' : 'dash_week_weekend_less_format', args: [t('dash_week_times_format', times)], caption: t('dash_week_weekend_caption_format', compact(weekend), compact(work)) });
      }
    }
    let peakPair = null;
    if (peak && ov.weekdayCategoryTotals[peak.weekday]) {
      const totals = ov.weekdayCategoryTotals[peak.weekday];
      const ids = Object.keys(totals).filter(function (k) { return totals[k] > 0; });
      if (ids.length) {
        const top = ids.reduce(function (a, b) { return totals[b] > totals[a] ? b : a; });
        const dayTotal = ids.reduce(function (s, k) { return s + totals[k]; }, 0);
        const share = dayTotal > 0 ? totals[top] / dayTotal : 0;
        if (share >= 0.25) {
          peakPair = { c: top, w: peak.weekday };
          out.push({ kicker: 'dash_week_kicker_peak_category', key: 'dash_week_day_category_format', args: [name(peak.weekday), cat(top).name], caption: t('dash_week_day_category_caption_format', pct(share)) });
        }
      }
    }
    let best = null;
    Object.keys(ov.categoryExpenseDays).forEach(function (cid) {
      if (ov.categoryExpenseDays[cid].size < 4) return;
      const by = [1, 2, 3, 4, 5, 6, 7].map(function (wd) { return [wd, (ov.weekdayCategoryTotals[wd] || {})[cid] || 0]; });
      const total = by.reduce(function (s, x) { return s + x[1]; }, 0);
      if (total <= 0) return;
      const top = by.reduce(function (a, b) { return b[1] > a[1] ? b : a; });
      const share = top[1] / total;
      if (!best || share > best.share) best = { c: cid, w: top[0], share: share };
    });
    if (best && best.share >= 0.3 && !(peakPair && peakPair.c === best.c && peakPair.w === best.w)) {
      out.push({ kicker: 'dash_week_kicker_category_day', key: 'dash_week_category_day_format', args: [cat(best.c).name, name(best.w)], caption: t('dash_week_category_day_caption_format', pct(best.share)) });
    }
    return out;
  }

  // ---------- Street figures (StreetCast) ----------
  function line(a, b, c, d, w) { return '<line x1="' + a.toFixed(2) + '" y1="' + b.toFixed(2) + '" x2="' + c.toFixed(2) + '" y2="' + d.toFixed(2) + '" stroke-width="' + w + '"/>'; }
  /** A person, feet at (x, y). o: {walk, ph, dir, alpha, bags, reach, scale} */
  function person(x, y, o) {
    const sw = o.walk ? Math.sin(o.ph || 0) * 0.5 : 0, s = o.scale || 1;
    let g = '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + ((o.dir < 0 ? -1 : 1) * s) + ' ' + s + ')" opacity="' + (o.alpha == null ? 1 : Math.max(0, o.alpha)).toFixed(2) + '" stroke="currentColor" fill="currentColor" stroke-linecap="round">';
    [sw, -sw].forEach(function (a) { g += line(0, -10, Math.sin(a) * 10, -10 + Math.cos(a) * 10, 2.6); });
    g += line(0, -11, 0, -18.5, 4.6);
    g += '<circle cx="0.6" cy="-22.4" r="3" stroke="none"/>';
    if (o.bags) {
      [[2.5, 'var(--window)'], [-2, 'var(--taxi)']].forEach(function (b) {
        g += line(0, -17.5, b[0], -11, 2);
        g += '<rect x="' + (b[0] - 3) + '" y="-11" width="6" height="7" fill="' + b[1] + '" stroke="none"/>';
      });
    } else if (o.reach != null) {
      g += line(0, -17.5, 4 + o.reach * 3, -15 + o.reach * 1.5, 2);
      g += line(0, -17.5, -Math.sin(sw) * 6, -11, 2);
    } else {
      [-sw, sw].forEach(function (a) { g += line(0, -17.5, Math.sin(a) * 6, -11, 2); });
    }
    return g + '</g>';
  }
  /** StreetLoopView: a figure that paces along the lane between a heading and its action. */
  function streetLoop(lane, kind) {
    const s = 22 / 27;
    lane.innerHTML = '<svg aria-hidden="true"></svg>';
    const svg = lane.firstChild;
    const start = performance.now();
    animate(lane, function (ts) {
      const w = lane.clientWidth / s;
      if (w <= 0) return;
      const span = Math.max(w - 18, 0);
      if (reduced()) { svg.setAttribute('viewBox', '0 -27 ' + w + ' 27'); svg.innerHTML = person(9, 0, { scale: 1, bags: kind === 'shopper' }); return; }
      const speed = 13, walkT = span / speed, rest = 1.2, cycle = 2 * (walkT + rest);
      const tt = ((ts - start) / 1000) % cycle;
      let p, dir = 1, walking = true;
      if (tt < walkT) p = tt / walkT;
      else if (tt < walkT + rest) { p = 1; walking = false; }
      else if (tt < 2 * walkT + rest) { p = 1 - (tt - walkT - rest) / walkT; dir = -1; }
      else { p = 0; walking = false; dir = -1; }
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const x = 9 + span * e;
      svg.setAttribute('viewBox', '0 -27 ' + w.toFixed(1) + ' 27');
      patchSvg(svg, person(x, 0, { walk: walking, ph: x / 3.2, dir: dir, bags: kind === 'shopper' }));
    });
  }
  /** PayScene: a somsa stand beside the hero amount. Returns {el}. Bill lands at BILL_LANDS seconds. */
  // Ported 1:1 from PayScene in DashboardView.swift (same geometry, timing and colors), drawn as vector SVG.
  const WALK_START = 0.4, WALK_LEN = 2.6, WALK_END = WALK_START + WALK_LEN, BILL_LANDS = WALK_END + 0.55, SCENE_LEN = WALK_END + 1.3;
  const HOLD_END = 1.2, HOLD_START = 0.5, FOOT_REACH = 2.5, WALK_EASE = 0.2;
  function clamp01(v) { return Math.min(Math.max(v, 0), 1); }
  function walkCurve(w) {
    const a = WALK_EASE;
    if (w < a) return w * w / (2 * a * (1 - a));
    if (w < 1 - a) return (w - a / 2) / (1 - a);
    return 1 - (1 - w) * (1 - w) / (2 * a * (1 - a));
  }
  function walkSpeed(w) {
    const a = WALK_EASE;
    if (w <= 0 || w >= 1) return 0;
    if (w < a) return w / a;
    if (w < 1 - a) return 1;
    return (1 - w) / a;
  }
  function pingPong(e) {
    const period = 2 * SCENE_LEN + HOLD_END + HOLD_START, u = e % period;
    if (u < SCENE_LEN) return { t: u, back: false };
    if (u < SCENE_LEN + HOLD_END) return { t: SCENE_LEN, back: false };
    if (u < 2 * SCENE_LEN + HOLD_END) return { t: 2 * SCENE_LEN + HOLD_END - u, back: true };
    return { t: 0, back: false };
  }
  function facingAt(t, back) {
    const c = clamp01(back ? (t - WALK_END) / 0.15 : (t - 0.15) / 0.2);
    return -1 + 2 * c * c * (3 - 2 * c);
  }
  function wave(idle, period, phase) { return 0.5 * (1 - Math.cos(2 * Math.PI * (idle / period + (phase || 0)))); }
  function f2(v) { return (+v).toFixed(2); }
  function pRect(x, y, w, hh, r, fill, op) { return '<rect x="' + f2(x) + '" y="' + f2(y) + '" width="' + f2(w) + '" height="' + f2(hh) + '"' + (r ? ' rx="' + r + '"' : '') + ' fill="' + fill + '"' + (op != null && op < 1 ? ' fill-opacity="' + f2(Math.max(op, 0)) + '"' : '') + '/>'; }
  function pLine(a, b, c, d, w) { return '<line x1="' + f2(a) + '" y1="' + f2(b) + '" x2="' + f2(c) + '" y2="' + f2(d) + '" stroke="var(--hm-pay-ink)" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function paySvg(t, idle, fadesIn, facing) {
    const flip = facing < 0 ? Math.min(facing, -0.15) : Math.max(facing, 0.15);
    const mid = 44.5, ink = 'var(--hm-pay-ink)', warm = 'var(--window)';
    const ramp = Math.min(idle / 0.6, 1);
    const buyerBob = 0.6 * wave(idle, 2.4) * ramp, sellerBob = 0.6 * wave(idle, 2.4, 0.35) * ramp;
    const bagSwing = Math.sin(2 * Math.PI * idle / 1.6) * ramp, serve = wave(idle, 1.8) * ramp;
    let g = '';
    // stand: striped awning, poles, seller behind the counter
    g += pRect(64, 4, 30, 4, 1, 'var(--hm-pay-roof)');
    for (let x = 64; x < 94; x += 6) g += pRect(x, 7.5, 3, 1, 0, 'var(--hm-pay-gap)');
    g += pRect(66, 8, 1.6, 8, 0, 'var(--hm-pay-pole)') + pRect(90.4, 8, 1.6, 8, 0, 'var(--hm-pay-pole)');
    g += '<circle cx="80" cy="' + f2(11 - sellerBob) + '" r="2.6" fill="' + ink + '"/>';
    g += pRect(77, 14 - sellerBob, 6, 4 + sellerBob, 0, ink);
    g += pRect(63, 17, 32, 12, 1.5, 'var(--hm-pay-counter)');
    g += pRect(70, 20, 18, 2, 1, warm, 0.85);
    g += pLine(77.6, 14.8 - sellerBob, 74.6, 17 - 2.6 * serve, 1.6);
    // steam: warm dots rising from the strip
    if (ramp > 0) {
      [71.5, 75, 85.5].forEach(function (x, i) {
        const p = (idle / 2 + i / 3) % 1, fade = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8, drift = Math.sin(p * Math.PI * 2 + i) * 0.6;
        g += '<circle cx="' + f2(x + drift) + '" cy="' + f2(19 - 6 * p) + '" r=".9" fill="' + warm + '" fill-opacity="' + f2(0.8 * fade * ramp) + '"/>';
      });
    }
    const w = clamp01((t - WALK_START) / WALK_LEN), we = walkCurve(w);
    // bill: in the buyer's hand, slides to the seller, gone once it lands
    const b = clamp01((t - WALK_END) / 0.7);
    if (b < 1) {
      const slide = b < 0.75 ? 17 * (b / 0.75) : 17 + (b - 0.75) / 0.25;
      const alpha = (b < 0.75 ? 1 : 1 - (b - 0.75) / 0.25) * (fadesIn ? we : 1);
      const m = mid - 34 * (1 - we) + flip * (49 + 3 - mid) + slide;
      g += pRect(m - 3, 13, 6, 3.6, 0.6, warm, alpha);
    }
    // bag: on the counter, handed to the buyer, then swings a little
    const gp = clamp01((t - WALK_END - 0.7) / 0.6), ge = 1 - Math.pow(1 - gp, 4);
    g += pRect(68 - 20 * ge + bagSwing * ge, 15 + 2 * ge - buyerBob * ge, 5, 6, 1, warm);
    // buyer: walks in 34 pt, steps follow the distance walked
    const phase = 34 * we / FOOT_REACH, stride = walkSpeed(w), heading = facing < 0 ? -1 : 1;
    const walkBob = 0.7 * Math.abs(Math.cos(phase)) * stride, up = buyerBob + walkBob;
    const reach = FOOT_REACH * Math.sin(phase);
    const lift1 = 1.2 * Math.max(0, Math.cos(phase) * heading) * stride, lift2 = 1.2 * Math.max(0, -Math.cos(phase) * heading) * stride;
    const foot1 = 41 + (mid + reach - 41) * stride, foot2 = 48 + (mid - reach - 48) * stride;
    g += '<g transform="translate(' + f2(-34 * (1 - we) + mid) + ' 0) scale(' + f2(flip) + ' 1) translate(' + (-mid) + ' 0)"' + (fadesIn && we < 0.25 ? ' opacity="' + f2(we / 0.25) + '"' : '') + '>' +
      '<circle cx="44" cy="' + f2(10 - up) + '" r="2.6" fill="' + ink + '"/>' +
      '<path d="M42 ' + f2(13 - up) + 'L46.5 ' + f2(13 - up) + 'L47.5 ' + f2(21 - walkBob) + 'L41 ' + f2(21 - walkBob) + 'Z" fill="' + ink + '"/>' +
      pLine(43, 21 - walkBob, foot1, 29 - lift1, 1.8) + pLine(46, 21 - walkBob, foot2, 29 - lift2, 1.8) +
      pLine(46, 14 - up, 50, 15 - up, 1.6) + '</g>';
    return g;
  }
  function payScene() {
    const el = h('<div class="hm-pay" aria-hidden="true"><svg width="96" height="30" viewBox="0 0 96 30" shape-rendering="geometricPrecision"></svg></div>');
    const svg = el.firstChild;
    let start = performance.now();
    el._replay = function () { start = performance.now(); kick(); };
    animate(el, function (ts) {
      if (reduced()) { patchSvg(svg, paySvg(SCENE_LEN, 0, false, 1)); return; }
      const e = Math.max((ts - start) / 1000, 0), pp = pingPong(e), first = e < SCENE_LEN;
      patchSvg(svg, paySvg(pp.t, Math.max(e - SCENE_LEN, 0), first, first ? 1 : facingAt(pp.t, pp.back)));
    });
    return el;
  }

  // ---------- shared pieces ----------
  function sectionHeader(title, opts) {
    opts = opts || {};
    const el = h('<div class="hm-sh"><div class="hm-sh-title" role="heading" aria-level="2">' + esc(title) + '</div>' +
      (opts.figure ? '<div class="hm-sh-lane"></div>' : '<div class="hm-sh-spacer"></div>') +
      (opts.action ? '<button class="hm-plain hm-sh-action hm-press">' + esc(opts.action) + '</button>' : '') + '</div>');
    if (opts.figure) streetLoop($(el, '.hm-sh-lane'), opts.figure);
    if (opts.action) $(el, '.hm-sh-action').addEventListener('click', opts.onAction);
    return el;
  }
  function rowIcon(name) { return '<span class="hm-row-icon">' + icon(name, 17) + '</span>'; }
  function segmented(options, value, onChange) {
    const el = h('<div class="hm-seg" role="tablist"><span class="hm-seg-thumb"></span></div>');
    const thumb = el.firstChild;
    options.forEach(function (o, i) {
      const b = h('<button role="tab">' + esc(o.label) + '</button>');
      if (o.value === value) b.classList.add('on');
      b.addEventListener('click', function () {
        if (b.classList.contains('on')) return;
        $$(el, 'button').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        thumb.style.transform = 'translateX(' + (i * 100) + '%)';
        onChange(o.value);
      });
      el.appendChild(b);
    });
    const idx = Math.max(0, options.findIndex(function (o) { return o.value === value; }));
    thumb.style.width = 'calc((100% - 4px) / ' + options.length + ')';
    thumb.style.transform = 'translateX(' + (idx * 100) + '%)';
    return el;
  }
  /** Monotone cubic path (Swift Charts .monotone). */
  function monotone(pts) {
    const n = pts.length;
    if (!n) return '';
    if (n === 1) return 'M' + pts[0][0] + ',' + pts[0][1];
    const dx = [], dy = [], m = [], tg = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; dy[i] = pts[i + 1][1] - pts[i][1]; m[i] = dy[i] / (dx[i] || 1); }
    tg[0] = m[0]; tg[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) tg[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { tg[i] = 0; tg[i + 1] = 0; continue; }
      const a = tg[i] / m[i], b = tg[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); tg[i] = k * a * m[i]; tg[i + 1] = k * b * m[i]; }
    }
    let d = 'M' + pts[0][0].toFixed(2) + ',' + pts[0][1].toFixed(2);
    for (let i = 0; i < n - 1; i++) {
      const h3 = dx[i] / 3;
      d += 'C' + (pts[i][0] + h3).toFixed(2) + ',' + (pts[i][1] + tg[i] * h3).toFixed(2) + ' ' + (pts[i + 1][0] - h3).toFixed(2) + ',' + (pts[i + 1][1] - tg[i + 1] * h3).toFixed(2) + ' ' + pts[i + 1][0].toFixed(2) + ',' + pts[i + 1][1].toFixed(2);
    }
    return d;
  }
  function whenVisible(el, cb) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    const io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.intersectionRatio >= 0.4; })) { io.disconnect(); cb(); }
    }, { threshold: [0, 0.4, 1] });
    io.observe(el);
  }

  /** The real Dashboard hides its navigation bar (.toolbar(.hidden)); content starts under the status bar
      and fades out beneath it. Core has no option for this, so the page chrome is adjusted here. */
  function hideNavBar(ctx) {
    const pg = ctx && ctx.page;
    if (!pg || !pg.nav || !pg.scroller) return;
    pg.nav.style.display = 'none';
    const top = (pg.stack && pg.stack.host && pg.stack.host.navTop) || 0;
    pg.scroller.style.paddingTop = top + 'px';
    if (!pg.el.querySelector('.hm-topfade')) {
      // iOS-style status bar backdrop: blurred material that fades in once content scrolls under it
      const f = document.createElement('div');
      f.className = 'hm-topfade';
      f.style.height = (top + 10) + 'px';
      pg.el.appendChild(f);
      const sc = pg.scroller;
      const sync = function () { f.style.opacity = Math.min(Math.max(sc.scrollTop / 28, 0), 1).toFixed(3); };
      sc.addEventListener('scroll', sync, { passive: true });
      sync();
    }
  }

  // =====================================================================
  // Dashboard (tab 0)
  // =====================================================================
  const dashState = { spotlight: 'places', insight: 0, rendered: false, tw: {}, lastAmount: null, replay: null };
  /** Rolls only the digits that changed (SwiftUI .contentTransition(.numericText)): the old glyph leaves,
      the new one enters, 25 ms stagger from the right. dir 1 = value went down (digits move down). */
  function rollDigits(el, from, to, dir) {
    clearTimeout(el._rollT);
    if (reduced() || from === to) { el.textContent = to; return; }
    const n = to.length, m = from.length;
    let html = '';
    for (let i = 0; i < n; i++) {
      const ch = to[i], j = m - (n - i), old = j >= 0 ? from[j] : '';
      if (ch === old) { html += esc(ch); continue; }
      html += '<span class="hm-dg" style="--d:' + ((n - 1 - i) * 25) + 'ms;--dir:' + dir + '">' + (old ? '<i class="o">' + esc(old) + '</i>' : '') + '<i class="n">' + esc(ch) + '</i></span>';
    }
    el.innerHTML = html;
    el._rollT = setTimeout(function () { el.textContent = to; }, 420 + n * 25);
  }
  let voice = { state: 'idle', timer: 0 };

  function renderDashboard(params, ctx) {
    const ov = overview();
    const snap = spendable(ov.monthTotal);
    const income = snap.income;
    const hasSpending = ov.monthTotal > 0;
    const root = h('<div class="hm-screen hm-dash"></div>');
    ctx = ctx || {};
    hideNavBar(ctx);
    // Entrances play on the first render only; a Store change re-renders in place (see settle below).
    const fresh = !dashState.rendered;
    dashState.rendered = true;
    dashState.settled = !fresh;
    const after = [];

    // month header
    const now = ov.now;
    root.appendChild(h('<div class="hm-month"><div class="hm-month-title" role="heading" aria-level="1">' + esc(monthName(now)) + '</div><div class="hm-month-sub">' + esc(t('dash_year_day_format', now.getFullYear(), now.getDate())) + '</div></div>'));

    // hero
    const isOver = income > 0 && snap.after < 0;
    const amount = income > 0 ? Math.abs(snap.after) : ov.monthTotal;
    const hero = h('<div class="hm-hero' + (isOver ? ' over' : '') + '"></div>');
    let top = '<div class="hm-hero-top"><div class="hm-hero-title">' + esc(income <= 0 ? t('month_spending') : isOver ? t('dash_over_plan') : t('dash_left_until_month_end')) + '</div>';
    const mc = monthChange(ov);
    if (mc && income <= 0) top += changeChip(mc);
    hero.appendChild(h(top + '</div>'));
    const row = h('<div class="hm-hero-row" aria-label="' + esc(full(amount)) + '"><div class="hm-hero-amount"><span class="hm-hero-num"></span>' + (currency() === 'UZS' ? '<span class="hm-hero-unit">so\'m</span>' : '') + '</div></div>');
    const num = $(row, '.hm-hero-num');
    const pay = payScene();
    row.appendChild(pay);
    hero.appendChild(row);
    // tick: the amount before today's last expense, ticking to the real value when the bill lands
    const todays = ov.monthExpenses.filter(function (e) { return sod(e.d).getTime() === sod(now).getTime(); }).sort(function (a, b) { return b.d - a.d; });
    let tick = 0;
    if (todays.length) {
      const last = todays[0];
      tick = income <= 0 ? -Math.min(last.amount, ov.monthTotal) : snap.after < 0 ? -Math.min(last.amount, Math.abs(snap.after)) : last.amount;
    }
    // The scale is fitted to the wider of the start and end values so the ticking number never grows
    // into the scene; the scene always keeps the trailing edge (Swift: minimumScaleFactor .45).
    const startVal = Math.max(amount + tick, 0);
    const prevAmount = dashState.lastAmount;
    const widest = [numberOnly(amount), numberOnly(startVal), prevAmount != null ? numberOnly(prevAmount) : ''].sort(function (a, b) { return b.length - a.length; })[0];
    fit($(row, '.hm-hero-amount'), null, 0.45, function (amountEl) {
      const cur = num.innerHTML;
      num.textContent = widest;
      amountEl.style.fontSize = '';
      const k = amountEl.scrollWidth > amountEl.clientWidth + 0.5 ? Math.max(amountEl.clientWidth / amountEl.scrollWidth * 0.98, 0.45) : 1;
      if (k < 1) amountEl.style.fontSize = (60 * k).toFixed(2) + 'px';
      num.innerHTML = cur;
    });
    // the hero number never counts through values: only changed digits roll
    const heroDir = function (from, to) { return to < from ? 1 : -1; };
    let playedAt = performance.now();
    function playTick() {
      if (tick === 0 || reduced()) { num.textContent = numberOnly(amount); return; }
      num.textContent = numberOnly(startVal);
      clearTimeout(num._tickT);
      num._tickT = setTimeout(function () { if (num.isConnected) rollDigits(num, numberOnly(startVal), numberOnly(amount), heroDir(startVal, amount)); }, BILL_LANDS * 1000);
    }
    if (fresh) playTick();
    else if (prevAmount != null && prevAmount !== amount) {
      num.textContent = numberOnly(prevAmount);
      after.push(function () { rollDigits(num, numberOnly(prevAmount), numberOnly(amount), heroDir(prevAmount, amount)); });
    } else num.textContent = numberOnly(amount);
    dashState.lastAmount = amount;
    // Swift runs playPayScene() on every appear: scene and tick replay when the tab comes back
    dashState.replay = function () {
      if (!num.isConnected || performance.now() - playedAt < 1500) return;
      playedAt = performance.now();
      pay._replay();
      playTick();
    };

    if (income > 0) {
      hero.appendChild(h('<div class="hm-hero-income">' + esc(t('dash_of_income_days_format', money(income), snap.daysRemaining)) + '</div>'));
      const spent = Math.min(ov.monthTotal, income);
      const bills = Math.min(Math.max(snap.upcoming, 0), Math.max(income - spent, 0));
      const free = Math.max(snap.after, 0);
      let bar = '<div class="hm-meter"><div class="hm-meter-bar">';
      if (spent > 0) bar += '<i class="hm-meter-spent' + (ov.monthTotal > income ? ' over' : '') + '" data-tw="m-spent" style="width:max(' + (spent / income * 100).toFixed(2) + '%,4px)"></i>';
      if (bills > 0) bar += '<i class="hm-dashed" data-tw="m-bills" style="width:max(' + (bills / income * 100).toFixed(2) + '%,4px)"></i>';
      bar += '</div><div class="hm-meter-legend"><span><i class="hm-sw spent' + (ov.monthTotal > income ? ' over' : '') + '"></i>' + esc(t('dash_legend_spent')) + ' <span>' + esc(compact(ov.monthTotal)) + '</span></span>';
      if (snap.upcoming > 0) bar += '<span><i class="hm-sw hm-dashed"></i>' + esc(t('dash_legend_bills')) + ' <span>' + esc(compact(snap.upcoming)) + '</span></span>';
      bar += '<span><i class="hm-sw free"></i>' + esc(t('dash_legend_free')) + ' <span>' + esc(compact(free)) + '</span></span>' + (mc ? changeChip(mc) : '') + '</div></div>';
      hero.appendChild(h(bar));
    } else {
      const btn = h('<button class="hm-plain hm-group hm-setincome hm-press">' + rowIcon('wallet') + '<span><b>' + esc(t('set_income_for_budget')) + '</b><small>' + esc(t('dash_set_income_hint')) + '</small></span><span class="hm-chev">' + icon('chevron-right', 13) + '</span></button>');
      btn.addEventListener('click', function () { App.present('monthly-salary', {}, { style: 'sheet' }); });
      hero.appendChild(btn);
    }
    root.appendChild(hero);

    // metric trio
    const forecastOver = income > 0 && ov.projectedMonthTotal > income;
    // values shrink together to fit (min .72), then switch to compact amounts (15.5M so'm)
    function trioVal(n, show, cls) {
      return '<b class="' + (cls || '') + '"' + (show ? ' data-short="' + esc(moneyHTML(n, true)) + '"' : '') + '>' + (show ? moneyHTML(n) : '—') + '</b>';
    }
    let trio = '<div class="hm-trio">';
    if (income > 0) trio += '<div class="hm-trio-item"><small>' + esc(t('dash_safe_per_day')) + '</small>' + trioVal(snap.perDay, true, snap.after <= 0 ? 'hm-red' : '') + '</div>';
    trio += '<div class="hm-trio-item"><small>' + esc(t('dash_daily_average')) + '</small>' + trioVal(ov.dailyAverage, hasSpending) + '</div>';
    trio += '<div class="hm-trio-item"><small>' + esc(t('dash_forecast')) + '</small>' + trioVal(ov.projectedMonthTotal, hasSpending, forecastOver ? 'hm-red' : '') + '</div></div>';
    const trioEl = h(trio);
    root.appendChild(trioEl);
    fit(trioEl, '.hm-trio-item b', 0.72);
    $$(trioEl, '.hm-trio-item small').forEach(function (s) { fit(s, null, 0.86); });

    const sections = h('<div class="hm-sections"></div>');
    const bills = upcomingBills();
    if (bills.length) sections.appendChild(billsSection(bills));
    if (hasSpending) sections.appendChild(paceSection(ov));
    if (ov.weekdaySampleDays >= 14) {
      const ins = weeklyInsights(ov);
      if (ins.length >= 2) sections.appendChild(weekSection(ins));
    }
    if (hasSpending) { sections.appendChild(categorySection(ov, ctx)); sections.appendChild(spotlightSection(ov)); }
    if (ov.previousMonthsWithExpenses.length) sections.appendChild(historySection(ov, hasSpending));
    root.appendChild(sections);

    root.appendChild(entryBar(root));
    fillScroller(root);
    if (!fresh) root.classList.add('hm-settled');
    // After core inserts the page (same task): a re-render finishes every entrance at once, then changed
    // bars and meters tween from their old width to the new one. Each render records widths for the next.
    Promise.resolve().then(function () {
      if (!fresh && root.getAnimations) root.getAnimations({ subtree: true }).forEach(function (a) { try { a.finish(); } catch (e) { /* infinite */ } });
      const next = {};
      $$(root, '[data-tw]').forEach(function (el) {
        const key = el.dataset.tw, to = el.style.width, from = dashState.tw[key];
        next[key] = to;
        if (fresh || from == null || from === to || reduced()) return;
        el.style.transition = 'none';
        el.style.width = from;
        void el.offsetWidth;
        el.style.transition = 'width 350ms cubic-bezier(.25,1,.5,1)';
        el.style.width = to;
      });
      dashState.tw = next;
      after.forEach(function (fn) { fn(); });
    });
    return root;
  }
  /** min-height = the scroller's visible content box, so a short page still ends at the bottom edge
      (keeps the Add pill above the tab bar on an empty month). */
  function fillScroller(root) {
    (function fill(n) {
      const sc = root.closest('.scroller');
      if (!sc || !sc.clientHeight) { if (n < 60) requestAnimationFrame(function () { fill(n + 1); }); return; }
      const cs = getComputedStyle(sc);
      root.style.minHeight = Math.max(sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), 0) + 'px';
    })(0);
  }

  function billsSection(bills) {
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('upcoming_bills'), { action: t('view_all'), onAction: function () { App.tab(2); } }));
    const g = h('<div class="hm-group"></div>');
    bills.slice(0, 3).forEach(function (b, i) {
      if (i) g.appendChild(h('<div class="hm-divider"></div>'));
      g.appendChild(h('<div class="hm-rrow">' + rowIcon(cat(b.categoryId).icon) + '<div class="hm-rrow-main"><b>' + esc(b.title) + '</b><small>' + esc(dueText(new Date(b.nextDate))) + '</small></div><div class="hm-rrow-amt">' + esc(money(+b.amount || 0)) + '</div></div>'));
    });
    wrap.appendChild(g);
    return wrap;
  }

  function paceSection(ov) {
    const days = Math.max(ov.daysInMonth, 1);
    const cur = ov.monthCumulative;
    const prev = ov.previousMonthCumulative.filter(function (p) { return p.day <= days; });
    const hasPrev = prev.length > 0;
    const maxY = Math.max(cur.length ? cur[cur.length - 1].amount : 0, prev.reduce(function (m, p) { return Math.max(m, p.amount); }, 0), 1) * 1.15;
    const dailyMax = Math.max(ov.calendarDays.reduce(function (m, d) { return Math.max(m, d.amount); }, 0), 1);
    const barScale = maxY * 0.38 / dailyMax;
    const todayPoint = cur[cur.length - 1];

    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_spending_pace')));
    const g = h('<div class="hm-group"></div>');
    const head = h('<div class="hm-pace-head' + (hasPrev ? '' : ' one') + '"><small class="lbl"></small>' + (hasPrev ? '<small>' + esc(t('dashboard_last_month')) + '</small>' : '') +
      '<span class="hm-delta" hidden></span><div class="hm-pace-now"></div>' + (hasPrev ? '<div class="hm-pace-last"></div>' : '') + '</div>');
    g.appendChild(head);

    const W = 333, H = 140, plotH = 122;
    const x = function (d) { return (d - 0.5) / days * W; };
    const y = function (v) { return plotH - v / maxY * plotH; };
    const bw = Math.max(W / days * 0.62, 2);
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(t('dash_spending_pace')) + '">';
    ov.calendarDays.forEach(function (d, i) {
      const isToday = todayPoint && d.day === todayPoint.day;
      if (d.isFuture) {
        svg += '<rect class="hm-pace-stub" x="' + (x(d.day) - bw / 2).toFixed(2) + '" y="' + (plotH - 0.015 * plotH).toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + (0.015 * plotH).toFixed(2) + '" rx="1"/>';
      } else if (d.amount > 0) {
        // today is a small building with one lit window, so it keeps a minimum height for the window
        const bh = Math.max(d.amount * barScale / maxY * plotH, isToday ? 10 : 1.5);
        svg += '<g class="hm-bar-day" style="animation-delay:' + (i * 0.012).toFixed(3) + 's"><rect class="hm-pace-bar' + (isToday ? ' today' : '') + '" x="' + (x(d.day) - bw / 2).toFixed(2) + '" y="' + (plotH - bh).toFixed(2) + '" width="' + bw.toFixed(2) + '" height="' + bh.toFixed(2) + '" rx="1.2"/>' +
          (isToday ? '<rect x="' + (x(d.day) - 1.6).toFixed(2) + '" y="' + (plotH - bh + 3).toFixed(2) + '" width="3.2" height="4" rx=".5" fill="var(--window)"/>' : '') + '</g>';
      }
    });
    const curPts = cur.map(function (p) { return [x(p.day), y(p.amount)]; });
    const prevPts = prev.map(function (p) { return [x(p.day), y(p.amount)]; });
    if (curPts.length) {
      const area = monotone(curPts) + 'L' + curPts[curPts.length - 1][0].toFixed(2) + ',' + plotH + 'L' + curPts[0][0].toFixed(2) + ',' + plotH + 'Z';
      svg += '<defs><linearGradient id="hmPaceFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".16"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>';
      svg += '<path class="hm-fade" d="' + area + '" fill="url(#hmPaceFill)"/>';
    }
    if (prevPts.length) svg += '<path class="hm-fade hm-pace-prev" d="' + monotone(prevPts) + '" fill="none" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>';
    if (curPts.length) svg += '<path class="hm-draw hm-pace-line" pathLength="1" d="' + monotone(curPts) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    svg += '<line class="hm-pace-base" x1="0" x2="' + W + '" y1="' + plotH + '" y2="' + plotH + '" vector-effect="non-scaling-stroke"/>';
    svg += '<line class="hm-sel" x1="0" x2="0" y1="0" y2="' + plotH + '" stroke="var(--fg-2)" stroke-opacity=".5" vector-effect="non-scaling-stroke" visibility="hidden"/>';
    svg += '</svg>';
    const chart = h('<div class="hm-pace-chart" style="position:relative"></div>');
    chart.appendChild(h(svg));
    // today dot, label and axis labels drawn as HTML so they do not stretch
    const pctX = function (d) { return ((d - 0.5) / days * 100).toFixed(3) + '%'; };
    const overlay = h('<div class="hm-pace-overlay"></div>');
    if (todayPoint) {
      const ty = y(todayPoint.amount) / H * 140;
      // near the top of the plot the label goes to the left of the dot, so it never reaches the header
      const lblPos = ty < 30 ? 'right:18px;top:50%;transform:translateY(-50%)' : 'bottom:20px;left:50%;transform:translateX(-50%)';
      overlay.appendChild(h('<div class="hm-today" style="position:absolute;left:' + pctX(todayPoint.day) + ';top:' + ty.toFixed(1) + 'px;transform:translate(-50%,-50%)"><div class="hm-pop" style="width:16px;height:16px;border-radius:50%;background:color-mix(in srgb, var(--accent) 14%, transparent);display:grid;place-items:center"><i style="display:block;width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 1.5px var(--card)"></i></div><span class="hm-fade" style="position:absolute;' + lblPos + ';font:var(--t-micro);color:var(--fg);white-space:nowrap">' + esc(t('dash_today_short')) + '</span></div>'));
    }
    const firstLabel = '1 ' + monthName(ov.monthStart, 'short');
    // first and last labels align to the plot edges so they never hang outside the card padding
    [[1, firstLabel, 'left:0'], [15, '15', 'left:' + pctX(15) + ';transform:translateX(-50%)'], [days, String(days), 'right:0']].forEach(function (a) {
      overlay.appendChild(h('<span class="hm-axis" style="position:absolute;top:127px;' + a[2] + '">' + esc(a[1]) + '</span>'));
    });
    chart.appendChild(overlay);
    g.appendChild(chart);
    let keys = '<div class="hm-keys"><span class="hm-key"><i style="width:14px;height:2px;border-radius:2px;background:var(--accent)"></i>' + esc(t('dash_key_month_total')) + '</span>';
    if (hasPrev) keys += '<span class="hm-key"><i class="hm-key-prev"></i>' + esc(t('dashboard_last_month')) + '</span>';
    keys += '<span class="hm-key"><i class="hm-key-bar"></i>' + esc(t('dash_key_daily')) + '</span></div>';
    g.appendChild(h(keys));
    wrap.appendChild(g);

    // header values + scrub (chartXSelection)
    const lbl = $(head, '.lbl'), nowEl = $(head, '.hm-pace-now'), lastEl = $(head, '.hm-pace-last'), delta = $(head, '.hm-delta');
    const sel = $(chart, '.hm-sel'), todayEl = $(chart, '.hm-today');
    function update(day) {
      let soFar = ov.monthTotal, lastAt = ov.previousMonthToDateTotal;
      if (day) {
        const c = cur.find(function (p) { return p.day === day; }); if (c) soFar = c.amount;
        const p = prev.find(function (q) { return q.day === day; }); if (p) lastAt = p.amount;
      }
      lbl.textContent = day ? t('dash_day_format', day) : t('dash_so_far');
      nowEl.innerHTML = moneyHTML(soFar, true);
      if (lastEl) lastEl.innerHTML = moneyHTML(lastAt, true);
      if (hasPrev && !day) {
        const diff = soFar - lastAt, less = diff <= 0;
        delta.hidden = false;
        delta.className = 'hm-delta ' + (less ? 'less' : 'more');
        delta.textContent = t(less ? 'dash_delta_less_format' : 'dash_delta_more_format', compact(Math.abs(diff)));
      } else delta.hidden = true;
      if (day) { sel.setAttribute('x1', x(day)); sel.setAttribute('x2', x(day)); sel.setAttribute('visibility', 'visible'); }
      else sel.setAttribute('visibility', 'hidden');
      if (todayEl) todayEl.style.visibility = day ? 'hidden' : '';
    }
    update(null);
    let dragging = false;
    function dayAt(ev) {
      const r = chart.getBoundingClientRect();
      const px = (ev.clientX - r.left - 10) / (r.width - 20);
      return Math.min(Math.max(Math.round(px * days + 0.5), 1), days);
    }
    chart.addEventListener('pointerdown', function (ev) { dragging = true; try { chart.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } update(dayAt(ev)); });
    chart.addEventListener('pointermove', function (ev) { if (dragging) update(dayAt(ev)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { chart.addEventListener(n, function () { if (dragging) { dragging = false; update(null); } }); });
    return wrap;
  }

  function weekSection(insights) {
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_week_title')));
    const card = h('<div class="hm-group hm-week" role="group" aria-roledescription="carousel"></div>');
    insights.forEach(function (ins, i) {
      card.appendChild(h('<div class="hm-week-item"><div class="hm-week-head">' + lead(ins.key, ins.args) + '</div><div class="hm-week-cap">' + esc(ins.caption) + '</div></div>'));
    });
    const dots = h('<div class="hm-week-dots" aria-hidden="true">' + insights.map(function () { return '<i></i>'; }).join('') + '</div>');
    card.appendChild(dots);
    wrap.appendChild(card);
    const items = $$(card, '.hm-week-item'), dotEls = $$(dots, 'i');
    let index = dashState.insight % insights.length;
    items[index].classList.add('on');
    dotEls[index].classList.add('on');
    card.setAttribute('aria-label', items[index].textContent);

    function show(next, forward) {
      next = ((next % insights.length) + insights.length) % insights.length;
      if (next === index) return;
      const old = items[index], neu = items[next];
      const rm = reduced();
      neu.classList.add('anim-off', 'on');
      neu.style.opacity = '0';
      neu.style.transform = rm ? '' : 'translateX(' + (forward ? 48 : -48) + 'px)';
      void neu.offsetWidth;
      neu.classList.remove('anim-off');
      neu.style.opacity = '1';
      neu.style.transform = '';
      old.style.opacity = '0';
      old.style.transform = rm ? '' : 'translateX(' + (forward ? -48 : 48) + 'px)';
      setTimeout(function () { if (index !== items.indexOf(old)) { old.classList.remove('on'); old.style.opacity = ''; old.style.transform = ''; } }, 360);
      dotEls[index].classList.remove('on'); dotEls[next].classList.add('on');
      index = next;
      dashState.insight = next;
      card.setAttribute('aria-label', neu.textContent);
    }
    let timer = 0, visible = false;
    function restart() {
      clearInterval(timer);
      if (reduced()) return;
      timer = setInterval(function () {
        if (!card.isConnected) { clearInterval(timer); return; }
        if (visible && !parked(card)) show(index + 1, true);
      }, 5000);
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (es) { visible = es[0].intersectionRatio >= 0.4; }, { threshold: [0, 0.4, 1] });
      io.observe(card);
    } else visible = true;
    restart();
    let sx = null, sy = 0;
    card.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    card.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(index + (dx < 0 ? 1 : -1), dx < 0); restart(); }
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { show(index + 1, true); restart(); }
    });
    return wrap;
  }

  function categorySection(ov, ctx) {
    const budgets = {};
    categories().forEach(function (c) { if (+c.budget > 0) budgets[c.id] = +c.budget; });
    let rows = ov.sortedCategories.slice(0, 5);
    const shown = new Set(rows.map(function (r) { return r.categoryId; }));
    rows = rows.concat(ov.sortedCategories.slice(5).filter(function (it) { return !shown.has(it.categoryId) && budgets[it.categoryId] && it.amount >= budgets[it.categoryId] * 0.8; }));
    const topAmount = ov.sortedCategories.length ? ov.sortedCategories[0].amount : 1;
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_where_it_goes'), { figure: 'shopper', action: t('dash_budgets'), onAction: function () { (ctx.push || App.push)('budget-settings', {}); } }));
    const g = h('<div class="hm-group"></div>');
    rows.forEach(function (it, i) {
      if (i) g.appendChild(h('<div class="hm-divider"></div>'));
      const c = cat(it.categoryId), limit = budgets[it.categoryId];
      const progress = limit ? it.amount / limit : (topAmount > 0 ? it.amount / topAmount : 0);
      const over = !!limit && it.amount > limit;
      const caption = limit ? (over ? t('dash_budget_over_format', money(it.amount - limit)) : t('dash_budget_of_format', money(limit))) : '';
      const b = h('<button class="hm-plain hm-rrow hm-press" aria-label="' + esc([c.name, full(it.amount), caption].filter(Boolean).join(', ')) + '">' + rowIcon(c.icon) +
        '<div class="hm-cat-main"><b>' + esc(c.name) + '</b><div class="hm-track"><i class="' + (over ? 'over' : '') + '" data-tw="c-' + esc(it.categoryId) + '" style="width:max(' + (Math.min(progress, 1) * 100).toFixed(2) + '%,4px);animation-delay:' + (i * 0.05) + 's"></i></div></div>' +
        '<div class="hm-rrow-amt' + (over ? ' hm-red' : '') + '">' + esc(money(it.amount)) + (caption ? '<small class="' + (over ? 'hm-red' : '') + '">' + esc(caption) + '</small>' : '') + '</div></button>');
      b.addEventListener('click', function () { (ctx.push || App.push)('category-budget', { id: it.categoryId }); });
      g.appendChild(b);
    });
    if (ov.sortedCategories.length > rows.length) {
      const rest = ov.sortedCategories.slice(rows.length).reduce(function (s, x) { return s + x.amount; }, 0);
      g.appendChild(h('<div class="hm-divider"></div>'));
      g.appendChild(h('<div class="hm-other"><span>' + esc(t('other_categories')) + '</span><span class="hm-num">' + esc(money(rest)) + '</span></div>'));
    }
    wrap.appendChild(g);
    return wrap;
  }

  function spotlightSection(ov) {
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_spotlight')));
    const g = h('<div class="hm-group"></div>');
    const segWrap = h('<div class="hm-seg-wrap"></div>');
    const list = h('<div></div>');
    function fill() {
      list.innerHTML = '';
      list.className = 'hm-swap';
      const items = dashState.spotlight === 'places' ? ov.topTitles : ov.largest;
      items.forEach(function (it, i) {
        if (i) list.appendChild(h('<div class="hm-divider"></div>'));
        const c = cat(it.categoryId);
        const sub = dashState.spotlight === 'places' ? t(it.count === 1 ? 'dash_time_one' : 'dash_times_format', it.count) : c.name + ' · ' + it.d.toLocaleString('en-US', { month: 'short', day: 'numeric' });
        list.appendChild(h('<div class="hm-rrow" aria-label="' + esc((i + 1) + '. ' + it.title + ', ' + sub + ', ' + full(it.amount)) + '">' + rowIcon(c.icon) + '<div class="hm-rrow-main"><b>' + esc(it.title) + '</b><small>' + esc(sub) + '</small></div><div class="hm-rrow-amt">' + esc(money(it.amount)) + '</div></div>'));
      });
    }
    segWrap.appendChild(segmented([{ label: t('dash_top_places'), value: 'places' }, { label: t('dash_largest'), value: 'largest' }], dashState.spotlight, function (v) {
      const before = g.offsetHeight;
      dashState.spotlight = v;
      fill();
      if (!reduced()) {
        const after = g.offsetHeight;
        g.animate([{ height: before + 'px' }, { height: after + 'px' }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)' });
      }
    }));
    g.appendChild(segWrap);
    g.appendChild(list);
    fill();
    wrap.appendChild(g);
    return wrap;
  }

  function historySection(ov, hasSpending) {
    // start at the first month with data (no empty leading rows)
    const first = ov.monthlyHistory.findIndex(function (m) { return m.amount > 0; });
    const hist = ov.monthlyHistory.slice(first < 0 ? ov.monthlyHistory.length - 1 : Math.min(first, ov.monthlyHistory.length - 1));
    const prevNZ = hist.slice(0, -1).map(function (m) { return m.amount; }).filter(function (a) { return a > 0; });
    const average = prevNZ.length ? prevNZ.reduce(function (a, b) { return a + b; }, 0) / prevNZ.length : 0;
    const forecast = Math.max(ov.projectedMonthTotal, hist[hist.length - 1].amount);
    const scale = Math.max(Math.max.apply(null, hist.map(function (m) { return m.amount; })), forecast, average, 1);
    const curName = monthName(hist[hist.length - 1].month);
    const leadKey = forecast - average <= 0 ? 'dash_month_less_lead_format' : 'dash_month_more_lead_format';
    const hasLead = average > 0 && hasSpending;

    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_last_six_months')));
    const g = h('<div class="hm-group" aria-label="' + esc((hasLead ? plainLead(leadKey, [curName, compact(Math.abs(forecast - average))]) + '. ' : '') + hist.map(function (m) { return monthName(m.month) + ': ' + full(m.amount); }).join('. ')) + '"></div>');
    if (hasLead) g.appendChild(h('<div class="hm-lead">' + lead(leadKey, [curName, compact(Math.abs(forecast - average))]) + '</div>'));
    const rows = h('<div class="hm-hist"></div>');
    hist.forEach(function (m, i) {
      const isNow = i === hist.length - 1;
      const showF = isNow && forecast > 0 && compactNumber(forecast) !== compactNumber(m.amount);
      const fill = '<div class="hm-hist-fill" style="right:0;transition-delay:' + (0.1 + i * 0.06).toFixed(2) + 's">' +
        (isNow ? '<i class="hm-dashed" style="width:' + (forecast / scale * 100).toFixed(2) + '%;opacity:.45;background:repeating-linear-gradient(135deg, var(--accent) 0 2px, transparent 2px 5px)"></i>' : '') +
        '<i data-tw="h-' + m.month.getTime() + '" style="width:' + (m.amount > 0 ? 'max(' + (m.amount / scale * 100).toFixed(2) + '%,3px)' : '0') + ';background:' + (isNow ? 'var(--accent)' : 'color-mix(in srgb, var(--fg) 24%, transparent)') + '"></i></div>';
      rows.appendChild(h('<div class="hm-hist-row' + (isNow ? ' now' : '') + '"><span class="hm-hist-name">' + esc(monthName(m.month, 'short')) + '</span><div class="hm-hist-track">' + fill + '</div><div class="hm-hist-amt"><b>' + esc(compact(m.amount)) + '</b>' + (showF ? '<small>→ ' + esc(compact(forecast)) + '</small>' : '') + '</div></div>'));
    });
    if (average > 0) rows.appendChild(h('<i class="hm-avg-line" style="left:calc(16px + 76px + (100% - 32px - 166px) * ' + (average / scale).toFixed(4) + ')"></i>'));
    g.appendChild(rows);
    let keys = '<div class="hm-keys" style="gap:12px"><span class="hm-key"><i style="width:12px;height:8px;border-radius:2px;background:var(--accent)"></i>' + esc(t('dash_legend_spent')) + '</span>' +
      '<span class="hm-key"><i class="hm-dashed" style="width:12px;height:8px;opacity:.6;background:repeating-linear-gradient(135deg, var(--accent) 0 2px, transparent 2px 4px)"></i>' + esc(t('dash_key_forecast')) + '</span>';
    if (average > 0) keys += '<span class="hm-key"><i style="width:0;height:10px;border-left:1.5px dashed var(--fg-2)"></i>' + esc(t('dash_key_average_format', compact(average))) + '</span>';
    g.appendChild(h(keys + '</div>'));
    wrap.appendChild(g);
    if (reduced() || dashState.settled) rows.classList.add('on');
    else whenVisible(rows, function () { rows.classList.add('on'); });
    return wrap;
  }

  // ---------- entry bar + inline voice ----------
  function entryBar(root) {
    const bar = h('<div class="hm-entry"><button class="hm-plain hm-add hm-press">' + icon('plus', 16) + '<span>' + esc(t('add_expense')) + '</span></button><button class="hm-plain hm-mic" aria-label="Voice expense">' + icon('microphone', 18) + '</button></div>');
    const add = $(bar, '.hm-add'), mic = $(bar, '.hm-mic');
    add.addEventListener('click', function () { App.present('add-expense', {}, { style: 'cover' }); });
    function setMic(state) {
      voice.state = state;
      add.disabled = state !== 'idle';
      bar.classList.toggle('voice-on', state !== 'idle');
      mic.classList.toggle('rec', state === 'rec');
      mic.innerHTML = state === 'rec' ? '<i class="hm-stop-sq"></i>' : state === 'proc' ? icon('x-mark', 18) : icon('microphone', 18);
      mic.setAttribute('aria-label', state === 'rec' ? 'Stop' : state === 'proc' ? 'Cancel' : 'Voice expense');
    }
    let card = null, waveTimer = 0, procTimer = 0;
    function closeCard() {
      clearInterval(waveTimer); clearTimeout(procTimer);
      const month = $(root, '.hm-month');
      if (month) month.classList.remove('covered');
      if (card) { const c = card; card = null; c.classList.add('out'); setTimeout(function () { c.remove(); }, 200); }
    }
    function cancel() { closeCard(); setMic('idle'); }
    function showCard(state) {
      const month = $(root, '.hm-month');
      if (month) month.classList.add('covered');
      if (!card) { card = h('<div class="hm-voice" role="status"></div>'); root.appendChild(card); }
      card.innerHTML = '<div class="hm-wave' + (state === 'rec' ? '' : ' idle') + '"><i></i><i></i><i></i><i></i><i></i></div><div class="hm-voice-title">' + (state === 'rec' ? 'Listening' : 'Preparing expense…') + '</div>' +
        (state === 'rec' ? '<button class="hm-plain hm-vbtn stop" aria-label="Stop"><span class="hm-vstop"><i></i></span></button>' : '') +
        '<button class="hm-plain hm-vbtn x" aria-label="Cancel">' + icon('x-mark', 15) + '</button>';
      const st = $(card, '.stop');
      if (st) st.addEventListener('click', stop);
      $(card, '.x').addEventListener('click', cancel);
      clearInterval(waveTimer);
      if (state === 'rec' && !reduced()) {
        const bars = $$(card, '.hm-wave i'), wts = [0.45, 0.75, 1, 0.75, 0.45];
        waveTimer = setInterval(function () {
          if (!bars[0].isConnected) { clearInterval(waveTimer); return; }
          const lvl = Math.random();
          bars.forEach(function (b, i) { b.style.transform = 'scaleY(' + ((5 + wts[i] * (5 + lvl * 17)) / 27).toFixed(3) + ')'; });
        }, 100);
      }
    }
    function start() { setMic('rec'); showCard('rec'); }
    function stop() {
      setMic('proc'); showCard('proc');
      procTimer = setTimeout(function () {
        closeCard(); setMic('idle');
        // "for bus i spend 2500 today" (the app's own UI-test phrase)
        const draft = { title: 'Bus', amount: 2500, date: new Date(), categoryId: (categories().find(function (c) { return /transport|taxi|bus/i.test(c.name); }) || categories()[0] || {}).id };
        if (hasScreen('voice-result')) App.present('voice-result', { items: [draft] }, { style: 'cover' });
        else App.present('add-expense', {}, { style: 'cover' });
      }, 1400);
    }
    mic.addEventListener('click', function () {
      if (voice.state === 'idle') start(); else if (voice.state === 'rec') stop(); else cancel();
    });
    setMic('idle');
    return bar;
  }

  // =====================================================================
  // Budget Goals (BudgetSettingsView)
  // =====================================================================
  const GOALS_KEY = 'cenzio-mockup-goals';
  function goals() { const v = (Store.state.settings || {}).spendingGoals; return Array.isArray(v) ? v.map(function (g) { return Object.assign({}, g, { targetAmount: g.targetAmount || g.target || 0 }); }) : []; }
  /** Goals carry both `target` (settings worker / Swift name) and `targetAmount`. */
  function saveGoals(list) { Store.setSetting('spendingGoals', list.map(function (g) { const v = +g.targetAmount || +g.target || 0; return Object.assign({}, g, { target: v, targetAmount: v }); })); }
  function goalProgress(g) {
    const spent = sum(expenses().filter(function (e) { return e.categoryId === g.categoryId; }));
    return { current: spent, progress: g.targetAmount > 0 ? Math.min(spent / g.targetAmount, 1) : 0, done: spent >= g.targetAmount };
  }
  function monthSpendBy() {
    const ms = monthStart(new Date()), out = {};
    expenses().forEach(function (e) { if (e.d >= ms) out[e.categoryId] = (out[e.categoryId] || 0) + e.amount; });
    return out;
  }
  /** The one budget status used on every screen. Pace-aware: a limit used faster than the month is
      passing is "Ahead of pace" even below 80% (e.g. 60% used on day 13 of 31). */
  const AHEAD_MARGIN = 0.1;
  function status(spent, limit, frac) {
    if (!(limit > 0)) return 'none';
    if (frac == null) frac = monthPace().frac;
    if (spent > limit) return 'over';
    if (spent >= limit * 0.8) return 'near';
    if (spent / limit > frac + AHEAD_MARGIN) return 'ahead';
    return 'on-track';
  }
  // bar = fill for bars and dots (bright system colors); text = accessible text color (light: #248A3D/#C93400/#D70015)
  const STATUS = {
    'on-track': { title: 'budget_status_on_track', bar: 'var(--accent)', text: 'var(--status-green)', pill: 'ok', rank: 3 },
    ahead: { title: 'budget_status_ahead', bar: 'var(--accent)', text: 'var(--status-orange)', pill: 'warn', rank: 2 },
    near: { title: 'near_limit', bar: 'var(--accent)', text: 'var(--status-orange)', pill: 'warn', rank: 1 },
    over: { title: 'over_budget', bar: 'var(--red)', text: 'var(--status-red)', pill: 'bad', rank: 0 },
    none: { title: 'budget_status_no_limit', bar: 'var(--fg-3)', text: 'var(--fg-2)', pill: 'plain', rank: 4 }
  };
  function pill(st) { return '<span class="pill ' + STATUS[st].pill + '">' + esc(t(STATUS[st].title)) + '</span>'; }
  function monthPace() {
    const now = new Date(), total = dim(now), today = now.getDate();
    const ms = monthStart(now), me = addMonths(now, 1);
    return { daysLeft: Math.max(1, total - today + 1), frac: Math.min(Math.max((now - ms) / (me - ms), 0), 1) };
  }
  function paceBar(progress, tint, frac) {
    return '<div class="hm-pacebar"><div class="hm-pacebar-track"><i class="hm-pacebar-fill" style="width:' + (progress > 0 ? 'max(8px,' + (Math.min(Math.max(progress, 0), 1) * 100).toFixed(2) + '%)' : '0') + ';background:' + tint + '"></i><i class="hm-pacebar-today" style="left:calc(' + (frac * 100).toFixed(2) + '% - 1px);top:-4px;bottom:-4px"></i></div></div>';
  }
  function split(spent, limit, label) {
    return '<div class="hm-split"><div><small>' + esc(t('budget_label_spent')) + '</small><b>' + esc(money(spent)) + '</b></div><div><small>' + esc(label) + '</small><b>' + esc(money(limit)) + '</b></div></div>';
  }
  /** Category tile: neutral fill + fg glyph, like the dashboard rows (category colors never carry status). */
  function catIcon(c, size) {
    return '<span class="hm-cat-icon">' + icon(c.icon, 18) + '</span>';
  }
  /** Section heading: the dashboard's NightSectionHeader (Big Shoulders 600, 21, sentence case). */
  function h3(title, detail) { return '<div class="hm-h3"><h3>' + esc(title) + '</h3>' + (detail ? '<small>' + esc(detail) + '</small>' : '') + '</div>'; }
  function emptyState(ic, title, message, actionTitle, onAction) {
    const el = h('<div class="card"><div class="empty-state"><div class="title">' + esc(title) + '</div><div class="text">' + esc(message) + '</div>' + (actionTitle ? '<button class="btn-compact">' + icon('plus', 16) + '<span>' + esc(actionTitle) + '</span></button>' : '') + '</div></div>');
    if (actionTitle) $(el, 'button').addEventListener('click', onAction);
    return el;
  }

  function renderBudgetSettings(params, ctx) {
    const by = monthSpendBy();
    const cats = categories();
    const active = cats.filter(function (c) { return +c.budget > 0; });
    const totalBudget = active.reduce(function (s, c) { return s + +c.budget; }, 0);
    const spentActive = active.reduce(function (s, c) { return s + (by[c.id] || 0); }, 0);
    const root = h('<div class="hm-screen"><div class="hm-page"></div></div>');
    const page = root.firstChild;
    const pace = monthPace();
    const daysLeft = pace.daysLeft === 1 ? t('budget_day_left') : t('budget_days_left', pace.daysLeft);

    // overview: the amount says which base it uses ("left in budgets", not the income)
    const st = status(spentActive, totalBudget, pace.frac);
    let ovh = '<div class="hm-card hm-pad20">';
    if (totalBudget > 0) {
      const remaining = totalBudget - spentActive, progress = spentActive / totalBudget;
      ovh += '<div class="hm-ov-top"><span class="hm-ov-label">' + esc(t(remaining < 0 ? 'budget_over_budgets' : 'budget_left_in_budgets')) + '</span>' + pill(st) + '</div>' +
        '<div class="hm-big' + (remaining < 0 ? ' hm-red' : '') + '">' + amountHTML(Math.abs(remaining)) + '</div>' +
        '<div class="hm-ov-sub">' + esc(t('budget_total_used_percent', Math.round(progress * 100))) + ' · ' + esc(daysLeft) + '</div>';
      ovh += paceBar(progress, STATUS[st].bar, pace.frac);
      ovh += split(spentActive, totalBudget, t('budget_label_budget'));
      if (remaining > 0) ovh += '<div class="hm-foot">' + esc(t('budget_daily_allowance', money(remaining / pace.daysLeft))) + '</div>';
    } else {
      ovh += '<b class="hm-stat">' + esc(t('budget_no_limits_title')) + '</b><div class="hm-foot">' + esc(t('budget_no_limits_message')) + '</div>';
    }
    page.appendChild(h(ovh + '</div>'));

    // categories: most urgent first (over > near > ahead > on track), name on its own line
    const catSec = h('<div class="hm-stack10">' + h3(t('budget_category_section'), cats.length ? t('budget_active_count', active.length, cats.length) : '') + '</div>');
    if (!cats.length) catSec.appendChild(emptyState('tag', 'No categories yet', 'Create a category or import expenses before setting category budgets.'));
    const limited = cats.filter(function (c) { return +c.budget > 0; }).map(function (c) {
      const spent = by[c.id] || 0, limit = +c.budget;
      return { c: c, spent: spent, limit: limit, st: status(spent, limit, pace.frac) };
    }).sort(function (x, y) { return STATUS[x.st].rank - STATUS[y.st].rank || (y.spent / y.limit) - (x.spent / x.limit); });
    const unlimited = cats.filter(function (c) { return !(+c.budget > 0); });
    function group(list) {
      const g = h('<div class="hm-card"></div>');
      list.forEach(function (it, i) {
        if (i) g.appendChild(h('<div class="hm-divider"></div>'));
        const c = it.c || it, spent = it.c ? it.spent : (by[c.id] || 0), limit = it.c ? it.limit : 0;
        let inner;
        if (limit > 0) {
          const s = it.st, remaining = limit - spent, isOver = remaining < 0, prog = spent / limit;
          inner = '<div class="hm-bline-main"><div class="hm-bline-top"><b>' + esc(c.name) + '</b><span class="hm-bline-left' + (isOver ? ' hm-red' : '') + '">' + esc(t(isOver ? 'budget_row_over' : 'budget_row_left', money(Math.abs(remaining)))) + '</span></div>' +
            '<div class="hm-bar6"><i style="width:' + (prog > 0 ? 'max(6px,' + (Math.min(prog, 1) * 100).toFixed(2) + '%)' : '0') + ';background:' + STATUS[s].bar + '"></i></div>' +
            '<div class="hm-bline-bot"><span>' + esc(t('budget_row_spent_of', numberOnly(spent), money(limit))) + '</span><span class="hm-bline-pct' + (isOver ? ' hm-red' : '') + '">' + Math.round(prog * 100) + '%</span></div></div>';
        } else {
          inner = '<div class="hm-bline-main" style="flex-direction:row;align-items:center;gap:12px"><div style="flex:1;min-width:0"><b class="hm-bline-name">' + esc(c.name) + '</b><small style="display:block;font:var(--t-foot);color:var(--fg-2);margin-top:2px">' + esc(spent > 0 ? t('budget_row_spent_this_month', money(spent)) : t('budget_row_nothing_spent')) + '</small></div><span class="hm-setlimit">' + esc(t('budget_set_limit')) + '</span></div>';
        }
        const b = h('<button class="hm-plain hm-bline hm-press' + (limit > 0 ? '' : ' unl') + '">' + catIcon(c) + inner + '<span class="hm-tert">' + icon('chevron-right', 13) + '</span></button>');
        b.addEventListener('click', function () { ctx.push ? ctx.push('category-budget', { id: c.id }) : App.push('category-budget', { id: c.id }); });
        g.appendChild(b);
      });
      return g;
    }
    if (limited.length) catSec.appendChild(group(limited));
    if (unlimited.length) {
      if (limited.length) { const hd = h(h3(t('budget_no_limit_section'))); hd.style.marginTop = '8px'; catSec.appendChild(hd); }
      catSec.appendChild(group(unlimited));
    }
    page.appendChild(catSec);

    // spending goals (the header + only when there is a list; the empty state has its own button)
    const list = goals();
    const goalSec = h('<div class="hm-stack10" style="gap:12px"><div style="display:flex;align-items:center;gap:12px"><div style="flex:1">' + h3(t('budget_goals_section'), list.length ? String(list.length) : '') + '</div>' +
      (list.length ? '<button class="hm-plain hm-circle-btn hm-press" aria-label="' + esc(t('budget_add_goal')) + '">' + icon('plus', 20) + '</button>' : '') + '</div></div>');
    const openAdd = function () { App.present('add-spending-goal', {}, { style: 'sheet' }); };
    if (list.length) $(goalSec, '.hm-circle-btn').addEventListener('click', openAdd);
    if (!list.length) goalSec.appendChild(emptyState('flag', t('budget_no_goals_title'), t('budget_no_goals_message'), t('budget_add_goal'), openAdd));
    else {
      const g = h('<div class="hm-card r18"></div>');
      list.forEach(function (goal, i) {
        if (i) g.appendChild(h('<div class="hm-divider"></div>'));
        const c = cat(goal.categoryId), p = goalProgress(goal);
        // title gets the whole first line; amounts and % go on the second line
        const row = h('<div class="hm-goal">' + catIcon(c, 19) + '<div class="hm-goal-main"><b class="hm-goal-title">' + esc(goal.title) + '</b>' +
          '<div class="hm-bar6" style="height:4px"><i style="width:' + (p.progress * 100).toFixed(2) + '%;background:var(--accent)"></i></div>' +
          '<div class="hm-goal-bot"><span>' + esc(c.name + ' · ' + t('budget_row_spent_of', compact(p.current), compact(goal.targetAmount))) + '</span><span' + (p.done ? ' class="hm-green"' : '') + '>' + Math.floor(p.progress * 100) + '%</span></div></div>' +
          '<button class="hm-plain hm-goal-del" aria-label="Delete">' + icon('trash', 17) + '</button></div>');
        $(row, '.hm-goal-del').addEventListener('click', function () {
          saveGoals(goals().filter(function (x) { return x.id !== goal.id; }));
          row.classList.add('hm-goal-row-out');
          setTimeout(function () { ctx.rerender && ctx.rerender(); }, 300);
        });
        g.appendChild(row);
      });
      goalSec.appendChild(g);
    }
    page.appendChild(goalSec);
    return root;
  }

  function budgetSettingsNavRight(params, ctx) {
    const wrap = h('<div style="display:flex;gap:4px"></div>');
    const info = UI.navButton({ icon: 'information-circle', round: true, title: t('budget_info_title'), onTap: function () { (ctx && ctx.push ? ctx.push : App.push)('budget-info', {}); } });
    const more = UI.navButton({ icon: 'ellipsis-horizontal', round: true, title: 'More' });
    more.addEventListener('click', function () {
      App.actionSheet({ title: '', actions: [
        { label: t('budget_suggest_title'), style: 'default', onTap: suggestBudgets },
        { label: t('budget_reset_row_title'), style: 'destructive', onTap: function () {
          App.alert({ title: t('budget_reset_title'), message: t('budget_reset_message'), actions: [
            { label: t('cancel'), style: 'cancel' },
            { label: t('reset'), style: 'destructive', onTap: function () { categories().forEach(function (c) { if (+c.budget > 0) Store.updateCategory(c.id, { budget: 0 }); }); } }
          ] });
        } },
        { label: t('cancel'), style: 'cancel' }
      ] });
    });
    wrap.appendChild(info); wrap.appendChild(more);
    return wrap;
  }
  function suggestBudgets() {
    const now = new Date(), ms = monthStart(now), from = addMonths(ms, -3);
    let recent = expenses().filter(function (e) { return e.d >= from && e.d < ms; });
    let months;
    if (recent.length) {
      const first = recent.reduce(function (m, e) { return e.d < m ? e.d : m; }, recent[0].d);
      months = Math.max(1, (ms.getFullYear() - first.getFullYear()) * 12 + ms.getMonth() - first.getMonth());
    } else {
      recent = expenses().filter(function (e) { return e.d >= ms; });
      months = Math.max(1, now.getDate()) / dim(now);
    }
    categories().forEach(function (c) {
      const list = recent.filter(function (e) { return e.categoryId === c.id; });
      if (!list.length) return;
      Store.updateCategory(c.id, { budget: Math.round(sum(list) / months * 1.05) });
    });
  }

  // =====================================================================
  // Category budget detail (CategoryBudgetDetailView)
  // =====================================================================
  const detailState = {};
  function renderCategoryBudget(params, ctx) {
    const id = params && params.id;
    const c = cat(id);
    const ds = detailState[id] = detailState[id] || { editing: false, all: false, draft: '' };
    const limit = +c.budget || 0;
    const ms = monthStart(new Date());
    const list = expenses().filter(function (e) { return e.categoryId === id && e.d >= ms; }).sort(function (a, b) { return b.d - a.d; });
    const spent = sum(list);
    const totals = [];
    for (let o = 5; o >= 0; o--) {
      const m = addMonths(ms, -o), n = addMonths(m, 1);
      totals.push({ month: m, total: sum(expenses().filter(function (e) { return e.categoryId === id && e.d >= m && e.d < n; })) });
    }
    const root = h('<div class="hm-screen"><div class="hm-page"></div></div>');
    const page = root.firstChild;
    const pace = monthPace();

    // hero: month name as the card title; the Limit cell opens the inline editor (no separate limit card)
    const st = status(spent, limit, pace.frac), remaining = limit - spent;
    const unit = currency() === 'UZS' ? 'so\'m' : currency();
    let hero = '<div class="hm-card hm-pad20"><div style="display:flex;align-items:center;gap:12px">' + catIcon(c) + '<b style="font:var(--t-body-sb);flex:1">' + esc(monthName(new Date())) + '</b>' + (st !== 'none' ? pill(st) : '') + '</div>';
    if (limit > 0) {
      hero += '<div class="hm-big' + (remaining < 0 ? ' hm-red' : '') + '">' + amountHTML(Math.abs(remaining), remaining < 0 ? 'over' : 'left') + '</div>';
      hero += paceBar(spent / limit, STATUS[st].bar, pace.frac);
      hero += '<div class="hm-split"><div><small>' + esc(t('budget_label_spent')) + '</small><b>' + esc(money(spent)) + '</b></div>' +
        '<button class="hm-plain hm-press hm-limit-cell edit"' + (ds.editing ? ' aria-expanded="true"' : '') + '><small>' + esc(t('budget_label_limit')) + ' <span class="hm-edit-tag">' + esc(t('edit')) + '</span></small><b>' + esc(money(limit)) + '</b></button></div>';
      if (remaining > 0) hero += '<div class="hm-foot">' + esc(t('budget_daily_allowance_days', money(remaining / pace.daysLeft), pace.daysLeft)) + '</div>';
    } else {
      hero += '<div class="hm-big">' + amountHTML(spent) + '</div><div class="hm-foot">' + esc(t('budget_detail_no_limit')) + '</div>' +
        '<button class="hm-plain hm-cap-btn primary hm-press edit"' + (ds.editing ? ' style="display:none"' : '') + '>' + esc(t('budget_set_limit')) + '</button>';
    }

    // inline limit editor
    const past = totals.slice(0, -1).map(function (x) { return x.total; });
    const last3 = past.slice(-3).filter(function (x) { return x > 0; });
    const average = last3.length ? Math.round(last3.reduce(function (a, b) { return a + b; }, 0) / last3.length) : 0;
    const lastMonth = past[past.length - 1] || 0;
    hero += '<div class="hm-editor-clip' + (ds.editing ? ' open' : '') + '"><div><div class="hm-editor" style="padding:0">' +
      '<label class="hm-input-wrap"><input inputmode="decimal" placeholder="0" aria-label="' + esc(t('budget_monthly_limit')) + '"><span>' + esc(unit) + '</span></label>' +
      ((average > 0 || lastMonth > 0) ? '<div class="hm-chips">' + (average > 0 ? '<button class="hm-plain hm-sug hm-press" data-v="' + average + '">' + esc(t('budget_suggest_average', compact(average))) + '</button>' : '') + (lastMonth > 0 ? '<button class="hm-plain hm-sug hm-press" data-v="' + lastMonth + '">' + esc(t('budget_suggest_last_month', compact(lastMonth))) + '</button>' : '') + '</div>' : '') +
      '<div class="hm-two"><button class="hm-plain hm-cap-btn hm-press cancel">' + esc(t('cancel')) + '</button><button class="hm-plain hm-cap-btn primary hm-press save">' + esc(t('save')) + '</button></div>' +
      (limit > 0 ? '<button class="hm-plain hm-destr remove">' + esc(t('budget_remove_limit')) + '</button>' : '') +
      '</div></div></div>';
    const card = h(hero + '</div>');
    page.appendChild(card);
    const input = $(card, 'input'), saveB = $(card, '.save'), clip = $(card, '.hm-editor-clip'), editB = $(card, '.edit');
    function fmtInput(v) { const digits = String(v).replace(/[^\d]/g, ''); return digits ? (+digits).toLocaleString('en-US') : ''; }
    function parsed() { return +String(input.value).replace(/[^\d.]/g, '') || 0; }
    function syncSave() { saveB.disabled = parsed() <= 0; }
    input.value = ds.draft;
    syncSave();
    input.addEventListener('input', function () { input.value = fmtInput(input.value); ds.draft = input.value; syncSave(); });
    $$(card, '.hm-sug').forEach(function (b) { b.addEventListener('click', function () { input.value = fmtInput(b.dataset.v); ds.draft = input.value; syncSave(); }); });
    function open() {
      ds.editing = true; ds.draft = limit > 0 ? fmtInput(limit) : ''; input.value = ds.draft; syncSave();
      if (limit > 0) editB.setAttribute('aria-expanded', 'true'); else editB.style.display = 'none';
      clip.classList.add('open');
      setTimeout(function () { input.focus(); }, 50);
    }
    function close() {
      ds.editing = false; clip.classList.remove('open'); input.blur();
      if (limit > 0) editB.removeAttribute('aria-expanded'); else setTimeout(function () { editB.style.display = ''; }, 200);
    }
    editB.addEventListener('click', function () { if (ds.editing) close(); else open(); });
    $(card, '.cancel').addEventListener('click', close);
    saveB.addEventListener('click', function () { const v = parsed(); if (v <= 0) return; ds.editing = false; Store.updateCategory(id, { budget: v }); if (ctx.rerender) ctx.rerender(); });
    const rm = $(card, '.remove');
    if (rm) rm.addEventListener('click', function () { ds.editing = false; Store.updateCategory(id, { budget: 0 }); if (ctx.rerender) ctx.rerender(); });

    // history chart: past months quiet (--fg-3), this month --accent, red only when over the limit
    const nz = totals.map(function (x) { return x.total; }).filter(function (x) { return x > 0; });
    const havg = nz.length ? nz.reduce(function (a, b) { return a + b; }, 0) / nz.length : 0;
    const hs = h('<div class="hm-stack10">' + h3(t('budget_last_six_months'), havg > 0 ? t('budget_average_short', compact(havg)) : '') + '</div>');
    const W = 320, H = 150, plotH = 126;
    const maxV = Math.max(Math.max.apply(null, totals.map(function (x) { return x.total; })), limit, 1) * 1.18;
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('budget_last_six_months')) + '">';
    const slot = W / 6, bwid = slot * 0.6;
    totals.forEach(function (x, i) {
      const isCur = i === 5, isOver = limit > 0 && x.total > limit;
      const bh = x.total / maxV * plotH;
      svg += '<g class="hm-bar-day" style="animation-delay:' + (i * 0.06) + 's"><rect x="' + (i * slot + (slot - bwid) / 2).toFixed(1) + '" y="' + (plotH - bh).toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(bh, 0).toFixed(1) + '" rx="5" fill="' + (isOver ? 'var(--red)' : isCur ? 'var(--accent)' : 'var(--fg-3)') + '"/></g>';
      svg += '<text x="' + (i * slot + slot / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="11" fill="var(--fg-2)">' + esc(monthName(x.month, 'short')) + '</text>';
    });
    let limitLabel = '';
    if (limit > 0) {
      const ly = plotH - limit / maxV * plotH;
      svg += '<line x1="0" x2="' + W + '" y1="' + ly.toFixed(1) + '" y2="' + ly.toFixed(1) + '" stroke="var(--fg-2)" stroke-width="1.5" stroke-dasharray="4 4"/>';
      // label: a card-colored pill above the line, left-aligned, drawn over the bars
      limitLabel = '<span class="hm-limit-label" style="top:max(calc(' + (ly / H * 100).toFixed(2) + '% - 24px), 0px)">' + esc(t('budget_limit_short', compact(limit))) + '</span>';
    }
    hs.appendChild(h('<div class="hm-card hm-chart-card"><div style="position:relative">' + svg + '</svg>' + limitLabel + '</div></div>'));
    page.appendChild(hs);

    // this month's expenses
    const es = h('<div class="hm-stack10">' + h3(t('budget_this_month'), list.length ? (list.length === 1 ? '1 expense' : t('budget_expense_count', list.length)) : '') + '</div>');
    if (!list.length) es.appendChild(h('<div class="hm-card" style="padding:var(--card-pad);font:var(--t-sub);color:var(--fg-2)">' + esc(t('budget_row_nothing_spent')) + '</div>'));
    else {
      const g = h('<div class="hm-card" style="overflow:hidden"></div>');
      (ds.all ? list : list.slice(0, 5)).forEach(function (e, i) {
        if (i) g.appendChild(h('<div class="hm-divider"></div>'));
        g.appendChild(h('<div class="hm-erow">' + catIcon(c, 18) + '<div class="hm-erow-main"><b>' + esc(e.title) + '</b><small>' + esc(e.d.toLocaleString('en-US', { month: 'short', day: 'numeric' })) + (e.note ? ' · ' + esc(e.note) : '') + '</small></div><div class="hm-erow-amt">' + esc(money(e.amount)) + '</div></div>'));
      });
      if (list.length > 5) {
        const b = h('<button class="hm-plain hm-showall">' + esc(ds.all ? t('budget_show_less') : t('budget_show_all', list.length)) + '</button>');
        b.addEventListener('click', function () { ds.all = !ds.all; if (ctx.rerender) ctx.rerender(); });
        g.appendChild(b);
      }
      es.appendChild(g);
    }
    page.appendChild(es);
    return root;
  }

  // =====================================================================
  // Budget info page (BudgetGoalsInfoPage + InfoPage)
  // =====================================================================
  function renderBudgetInfo() {
    const root = h('<div class="hm-screen"><div class="hm-info"><p class="hm-info-lead">' + esc(t('budget_info_why_body')) + '</p></div></div>');
    const page = root.firstChild;
    const span = 1.2;
    function sec(title, body) { const s = h('<section class="hm-info-sec"><h4>' + esc(title) + '</h4></section>'); s.appendChild(body); return s; }
    const states = h('<div class="hm-group"><div class="hm-info-meter"><div class="hm-info-meter-bar"><div><span style="width:' + (0.8 / span * 100) + '%;background:var(--accent)"></span><span style="width:' + (0.2 / span * 100) + '%;background:color-mix(in srgb, var(--accent) 45%, transparent)"></span><span style="flex:1;background:var(--red)"></span></div>' +
      '<i style="left:calc(' + (0.8 / span * 100) + '% - 1px)"></i><i style="left:calc(' + (1 / span * 100) + '% - 1px)"></i></div>' +
      '<div class="hm-info-meter-labels"><span style="left:0">0%</span><span style="left:' + (0.8 / span * 100) + '%">80%</span><span style="left:' + (1 / span * 100) + '%">100%</span></div></div>' +
      [['on-track', 'budget_info_state_on_track'], ['ahead', 'budget_info_state_ahead'], ['near', 'budget_info_state_near'], ['over', 'budget_info_state_over']].map(function (s) {
        return '<div class="hm-state"><i style="background:' + STATUS[s[0]].text + '"></i><div><b style="color:' + STATUS[s[0]].text + '">' + esc(t(STATUS[s[0]].title)) + '</b><small>' + esc(t(s[1])) + '</small></div></div>';
      }).join('') + '</div>');
    $$(states, '.hm-info-meter-bar span').forEach(function (s) { s.style.display = 'block'; s.style.height = '100%'; });
    page.appendChild(sec(t('budget_info_states_title'), states));
    const ex = categories().find(function (c) { return +c.budget > 0; });
    if (ex) {
      page.appendChild(sec(t('example_header'), h('<div class="hm-group" style="padding:var(--card-pad);display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:8px;font:var(--t-sub-sb)"><span style="flex:1">' + esc(ex.name) + '</span><span class="hm-sec hm-num">' + esc(money(+ex.budget)) + '</span></div>' +
        '<div style="position:relative;height:8px;border-radius:99px;background:var(--fill)"><i style="position:absolute;left:0;top:0;bottom:0;width:80%;border-radius:99px;background:var(--accent)"></i><i style="position:absolute;left:calc(80% - 1px);top:-1px;bottom:-1px;width:2px;border-radius:2px;background:var(--fg-2)"></i></div>' +
        '<div class="hm-foot">' + esc(t('budget_info_example', ex.name, money(+ex.budget), money(+ex.budget * 0.8))) + '</div></div>')));
    }
    function infoList(rows) { return h('<div class="hm-group">' + rows.map(function (r) { return '<div class="hm-info-row"><span class="hm-row-icon">' + icon(r[0], 18) + '</span><p>' + esc(t(r[1])) + '</p></div>'; }).join('') + '</div>'); }
    page.appendChild(sec(t('budget_info_calc_title'), infoList([['calendar', 'budget_info_calc_month'], ['tag', 'budget_info_calc_category'], ['check', 'budget_info_calc_active']])));
    page.appendChild(sec(t('budget_info_alerts_title'), h('<div class="hm-group" style="padding:var(--card-pad);font:var(--t-sub);color:var(--fg-2)">' + esc(t('budget_info_alerts_body')) + '</div>')));
    page.appendChild(sec(t('budget_info_more_title'), infoList([['flag', 'budget_info_more_goals'], ['sparkles', 'budget_info_more_suggest']])));
    return root;
  }

  // =====================================================================
  // Monthly salary sheet (MonthlySalaryView)
  // =====================================================================
  function renderSalary(params, ctx) {
    const now = new Date();
    const st = ctx._hmSal = ctx._hmSal || { y: (params && params.year) || now.getFullYear(), m: params && params.month != null ? params.month : now.getMonth(), amount: '' };
    function load() { const v = salaryFor(st.y, st.m); st.amount = v > 0 ? Math.round(v).toLocaleString('en-US') : ''; }
    if (!st.loaded) { load(); st.loaded = true; }
    const root = h('<div class="hm-screen hm-sal"><div class="hm-sal-step"><button class="hm-plain prev" aria-label="Previous month">' + icon('chevron-left', 20) + '</button><b></b><button class="hm-plain next" aria-label="Next month">' + icon('chevron-right', 20) + '</button></div>' +
      '<div class="hm-sal-amt"><div></div></div><div class="hm-pad"></div></div>');
    const label = $(root, '.hm-sal-step b'), amt = $(root, '.hm-sal-amt div');
    function paint() {
      label.textContent = monthName(new Date(st.y, st.m, 1)) + ' ' + st.y;
      amt.innerHTML = '<span class="hm-sal-num">' + esc(st.amount || '0') + '</span><span class="hm-sal-unit">' + esc(currency() === 'UZS' ? "so'm" : currency()) + '</span>';
      amt.dataset.full = amt.innerHTML;
      amt.classList.toggle('empty', !st.amount);
      refit(amt);
      if (st.saveBtn) st.saveBtn.disabled = !st.amount || !(parseFloat(st.amount.replace(/,/g, '')) >= 0);
    }
    function step(d) { st.m += d; if (st.m > 11) { st.m = 0; st.y++; } if (st.m < 0) { st.m = 11; st.y--; } load(); paint(); }
    $(root, '.prev').addEventListener('click', function () { step(-1); });
    $(root, '.next').addEventListener('click', function () { step(1); });
    const pad = $(root, '.hm-pad');
    // UZS has no fractional part: the "." key is a blank cell (like the iOS number pad)
    const noDot = currency() === 'UZS';
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].forEach(function (k) {
      if (k === '.' && noDot) { pad.appendChild(h('<span class="hm-pad-blank" aria-hidden="true"></span>')); return; }
      const b = h('<button class="hm-plain' + (k === 'del' ? ' del' : '') + '" aria-label="' + (k === 'del' ? 'Delete' : k) + '">' + (k === 'del' ? icon('backspace', 24) : k) + '</button>');
      b.addEventListener('click', function () {
        let raw = st.amount.replace(/,/g, '');
        if (k === 'del') raw = raw.slice(0, -1);
        else if (k === '.') { if (raw.indexOf('.') >= 0) return; raw = raw ? raw + '.' : '0.'; }
        else if (raw === '0') raw = k;
        else { const dot = raw.indexOf('.'); if (dot >= 0 && raw.length - dot - 1 >= 2) return; raw += k; }
        const parts = raw.split('.');
        st.amount = parts[0] ? (+parts[0]).toLocaleString('en-US') + (parts.length > 1 ? '.' + parts[1] : '') : (parts.length > 1 ? '0.' + parts[1] : '');
        paint();
      });
      pad.appendChild(b);
    });
    fit(amt, null, 0.5);
    paint();
    // fill the sheet: amount in the middle, keypad on the bottom edge (like the Phone/Wallet keypads)
    (function fill(n) {
      const sc = root.closest('.scroller');
      if (!sc) { if (n < 30) requestAnimationFrame(function () { fill(n + 1); }); return; }
      const cs = getComputedStyle(sc);
      root.style.minHeight = Math.max(sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), 0) + 'px';
    })(0);
    return root;
  }

  // =====================================================================
  // Add spending goal sheet (AddSpendingGoalView)
  // =====================================================================
  function renderAddGoal(params, ctx) {
    const cats = categories();
    const d30 = addDays(new Date(), 30);
    const iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const root = h('<div class="hm-screen"><div class="hm-page" style="gap:22px">' +
      '<div class="hm-card r18">' +
      '<div class="hm-field"><label>Goal name</label><input class="title" placeholder="e.g. Dining limit" autocapitalize="words"></div>' +
      '<div class="hm-field"><label>Target amount</label><input class="amount" inputmode="decimal" placeholder="0"><span class="hm-field-unit">' + esc(currency() === 'UZS' ? "so'm" : currency()) + '</span></div>' +
      '<div class="hm-field"><label>Deadline</label><span class="hm-date"><span class="hm-date-txt"></span><input class="deadline" type="date" min="' + iso(new Date()) + '" value="' + iso(d30) + '" aria-label="Deadline"></span></div>' +
      '<div class="hm-field"><label>Category</label>' + (cats.length ? '<span class="hm-menu"><select class="cat">' + cats.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select>' + icon('chevron-up-down', 14) + '</span>' : '<span class="hm-sec" style="margin-left:auto">No categories</span>') + '</div>' +
      '</div><div class="hm-form-foot">Progress updates from your expenses in this category until the deadline.</div></div></div>');
    // confirm lives in the nav bar ("Add", bold), like the salary and category sheets
    const ng = (ctx && (ctx._hmGoal = ctx._hmGoal || {})) || {};
    const title = $(root, '.title'), amount = $(root, '.amount'), sel = $(root, '.cat');
    function val() { return +String(amount.value).replace(/[^\d.]/g, '') || 0; }
    function valid() { return !!(title.value.trim() && val() > 0 && sel); }
    function sync() { if (ng.btn) ng.btn.disabled = !valid(); }
    sync();
    // iOS compact date picker: a gray capsule showing "Jan 12, 2027"; the native input sits on top, invisible
    const dl = $(root, '.deadline'), dlTxt = $(root, '.hm-date-txt');
    function showDate() {
      const p = (dl.value || '').split('-');
      dlTxt.textContent = p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
    }
    dl.addEventListener('input', showDate);
    dl.addEventListener('change', showDate);
    dl.addEventListener('click', function () { try { dl.showPicker(); } catch (e) { /* not supported */ } });
    showDate();
    title.addEventListener('input', sync);
    amount.addEventListener('input', function () { const d = amount.value.replace(/[^\d]/g, ''); amount.value = d ? (+d).toLocaleString('en-US') : ''; sync(); });
    ng.submit = function () {
      if (!valid()) return;
      const list = goals();
      list.push({ id: 'g' + Date.now(), title: title.value.trim(), target: val(), targetAmount: val(), categoryId: sel.value, deadline: $(root, '.deadline').value });
      saveGoals(list);
      App.dismiss({ added: true });
      // Goals live outside Store, so ping listeners by re-saving a harmless setting.
      try { Store.setSetting('goalsVersion', Date.now()); } catch (e) { /* ignore */ }
    };
    return root;
  }

  // =====================================================================
  // Insights (SupportChatView)
  // =====================================================================
  function renderInsights() {
    const now = new Date(), ms = monthStart(now), pms = addMonths(ms, -1);
    const all = expenses();
    const curList = all.filter(function (e) { return e.d >= ms && e.d < addMonths(ms, 1); });
    const prevTotal = sum(all.filter(function (e) { return e.d >= pms && e.d < ms; }));
    const curTotal = sum(curList);
    const daily = curTotal / Math.max(1, now.getDate());
    const items = [];
    categories().filter(function (c) { return +c.budget > 0; }).forEach(function (c) {
      const spent = sum(curList.filter(function (e) { return e.categoryId === c.id; }));
      if (spent > c.budget) items.push({ ic: 'exclamation-circle', color: 'var(--red)', title: c.name + ' is over budget', detail: 'Spent ' + money(spent) + ' of your ' + money(+c.budget) + ' limit' });
      else if (spent > c.budget * 0.8) items.push({ ic: 'exclamation-triangle', color: 'var(--fg)', title: c.name + ' is nearing its limit', detail: money(c.budget - spent) + ' remaining of ' + money(+c.budget) + ' budget' });
    });
    const bills = upcomingBills();
    if (bills.length) {
      const tot = sum(bills.map(function (b) { return { amount: +b.amount }; }));
      items.push({ ic: 'calendar', color: 'var(--fg)', title: 'Bills due this week', detail: bills.slice(0, 2).map(function (b) { return b.title; }).join(', ') + (bills.length > 2 ? ' +' + (bills.length - 2) + ' more' : '') + ' — ' + money(tot) + ' total' });
    }
    const ovI = overview(), mcI = monthChange(ovI);
    if (mcI) {
      const ch = mcI.ch * 100;
      if (ch < -10) items.push({ ic: 'arrow-down-circle', color: 'var(--status-green)', title: 'Spending down ' + Math.round(Math.abs(ch)) + '%', detail: 'Less than the same days of ' + mcI.prevName + '.' });
      else if (ch > 30) items.push({ ic: 'arrow-up-circle', color: 'var(--status-red)', title: 'Spending up ' + Math.round(ch) + '% this month', detail: 'More than the same days of ' + mcI.prevName + '.' });
    }
    const byCat = {};
    curList.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });
    const topId = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0];
    if (topId) { const c = cat(topId); items.push({ ic: c.icon, color: 'var(--fg)', title: 'Most spent: ' + c.name, detail: money(byCat[topId]) + ' — ' + (curTotal > 0 ? Math.floor(byCat[topId] / curTotal * 100) : 0) + "% of this month's total" }); }
    const biggest = curList.slice().sort(function (a, b) { return b.amount - a.amount; })[0];
    if (biggest) items.push({ ic: 'currency-dollar', color: 'var(--fg)', title: 'Biggest expense: ' + (biggest.title || 'Unnamed expense'), detail: money(biggest.amount) + ' in ' + cat(biggest.categoryId).name + ' · ' + biggest.d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
    const pk = ovI.weekdaySampleDays >= 14 ? peakWeekday(ovI) : null;
    if (pk) { const pn = WEEKDAYS[pk.weekday - 1]; items.push({ ic: 'clock', color: 'var(--accent)', title: pn + 's are your busiest day', detail: 'Average ' + money(pk.average) + ' per ' + pn + ' over the last 12 weeks' }); }
    if (!items.length) items.push({ ic: 'chart-bar', color: 'var(--fg-3)', title: 'No insights yet', detail: 'Add expenses to get personalized spending insights here' });
    let summary = '<div class="hm-irow"><span>Spent this month</span><span>' + esc(money(curTotal)) + '</span></div><div class="hm-irow"><span>Daily average</span><span>' + esc(money(daily)) + '</span></div><div class="hm-irow"><span>Transactions</span><span>' + curList.length + '</span></div>';
    if (mcI) {
      const ch = mcI.ch * 100, up = ch >= 0;
      summary += '<div class="hm-irow"><span>vs same days of ' + esc(mcI.prevName) + '</span><span style="color:' + (up ? 'var(--status-red)' : 'var(--status-green)') + ';display:inline-flex;gap:4px;align-items:center;font:var(--t-sub)">' + icon(up ? 'arrow-up-right' : 'arrow-down-right', 15) + Math.round(Math.abs(ch)) + '%</span></div>';
    }
    return h('<div class="hm-screen"><div class="hm-ilist"><h6>This month</h6><div class="hm-ig">' + summary + '</div><h6>Insights</h6><div class="hm-ig">' +
      items.map(function (it) { return '<div class="hm-irow"><span class="hm-row-icon hm-iicon" style="color:' + esc(it.color) + '">' + icon(it.ic, 18) + '</span><div><b>' + esc(it.title) + '</b><small>' + esc(it.detail) + '</small></div></div>'; }).join('') + '</div></div></div>');
  }

  // =====================================================================
  // Analytics (AnalyticsView)
  // =====================================================================
  const an = { tf: 'month', offset: 0, trendSel: null, monthSel: null };
  function anInterval(tf, off) {
    const now = new Date();
    if (tf === 'week') {
      const mon = (settings().weekStart || 'monday') === 'monday';
      const d = addDays(sod(now), -7 * off);
      const back = (d.getDay() - (mon ? 1 : 0) + 7) % 7;
      const s = addDays(d, -back);
      return { start: s, end: addDays(s, 7) };
    }
    if (tf === 'month') { const s = addMonths(now, -off); return { start: s, end: addMonths(s, 1) }; }
    const s = new Date(now.getFullYear() - off, 0, 1);
    return { start: s, end: new Date(s.getFullYear() + 1, 0, 1) };
  }
  function anLabel(iv) {
    if (an.tf === 'week') { const e = addDays(iv.end, -1); const f = function (d) { return d.toLocaleString('en-US', { month: 'short', day: 'numeric' }); }; return f(iv.start) + ' - ' + f(e); }
    if (an.tf === 'month') return monthName(iv.start) + ' ' + iv.start.getFullYear();
    return String(iv.start.getFullYear());
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    const raw = v * 1.15, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  function renderAnalytics(params, ctx) {
    const now = new Date();
    const iv = anInterval(an.tf, an.offset), pv = anInterval(an.tf, an.offset + 1);
    const all = expenses();
    const curList = all.filter(function (e) { return e.d >= iv.start && e.d < iv.end; });
    const lastMoment = new Date(iv.end - 1);
    const end = an.offset === 0 ? (now < lastMoment ? now : lastMoment) : lastMoment;
    const elapsed = Math.max(0, end - iv.start);
    const pEnd = an.offset === 0 ? new Date(Math.min(pv.end, pv.start.getTime() + elapsed)) : pv.end;
    const prevTotal = sum(all.filter(function (e) { return e.d >= pv.start && e.d < pEnd; }));
    const total = sum(curList);
    const dayCount = Math.max(Math.round((sod(end) - sod(iv.start)) / 864e5) + 1, 1);
    const dailyAvg = total / dayCount;
    const salary = an.tf === 'month' ? salaryFor(iv.start.getFullYear(), iv.start.getMonth()) : 0;
    const byCat = {};
    curList.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });
    const catsList = Object.keys(byCat).map(function (k) { return { c: cat(k), amount: byCat[k] }; }).sort(function (a, b) { return b.amount - a.amount; });
    // trend buckets
    const trend = [];
    const yearly = an.tf === 'year';
    for (let d = yearly ? new Date(iv.start) : sod(iv.start); d <= end; d = yearly ? addMonths(d, 1) : addDays(d, 1)) {
      const n = yearly ? addMonths(d, 1) : addDays(d, 1);
      trend.push({ date: d, amount: sum(curList.filter(function (e) { return e.d >= d && e.d < n; })) });
    }
    const months = [];
    for (let o = 11; o >= 0; o--) { const m = addMonths(now, -o); const n = addMonths(m, 1); months.push({ date: m, amount: sum(all.filter(function (e) { return e.d >= m && e.d < n; })) }); }
    if (an.trendSel == null || an.trendSel >= trend.length) { let i = trend.length - 1; while (i > 0 && !(trend[i].amount > 0)) i--; an.trendSel = Math.max(i, 0); }
    if (an.monthSel == null) { let i = 11; while (i > 0 && !(months[i].amount > 0)) i--; an.monthSel = i; }

    const root = h('<div class="hm-screen"><div class="hm-an"></div></div>');
    const page = root.firstChild;

    // controls
    const ctrl = h('<div class="hm-an-card ctrl"></div>');
    ctrl.appendChild(segmented([{ label: t('timeframe_week'), value: 'week' }, { label: t('timeframe_month'), value: 'month' }, { label: t('timeframe_year'), value: 'year' }], an.tf, function (v) {
      an.tf = v; an.offset = 0; an.trendSel = null; an.monthSel = null; ctx.rerender ? ctx.rerender() : null;
    }));
    const per = h('<div class="hm-an-period"><button class="hm-plain arr back" aria-label="Previous">' + icon('chevron-left', 18) + '</button><button class="hm-plain mid"><b>' + esc(anLabel(iv)) + '</b>' + (an.offset ? '<small>' + esc(t('tap_to_return_today')) + '</small>' : '') + '</button><button class="hm-plain arr fwd" aria-label="Next"' + (an.offset > 0 ? '' : ' disabled') + '>' + icon('chevron-right', 18) + '</button></div>');
    $(per, '.back').addEventListener('click', function () { an.offset++; an.trendSel = null; ctx.rerender && ctx.rerender(); });
    $(per, '.fwd').addEventListener('click', function () { an.offset = Math.max(an.offset - 1, 0); an.trendSel = null; ctx.rerender && ctx.rerender(); });
    $(per, '.mid').addEventListener('click', function () { if (an.offset) { an.offset = 0; an.trendSel = null; ctx.rerender && ctx.rerender(); } });
    ctrl.appendChild(per);
    page.appendChild(ctrl);

    // summary
    let cmp;
    if (prevTotal > 0) {
      const ch = (total - prevTotal) / prevTotal * 100, inc = ch >= 0, tint = inc ? 'var(--status-red)' : 'var(--status-green)';
      cmp = '<div class="hm-an-cmp"><span class="ic" style="color:' + tint + ';background:color-mix(in srgb, ' + tint + ' 10%, transparent)">' + icon(inc ? 'arrow-trending-up' : 'arrow-trending-down', 16) + '</span><div><b style="color:' + tint + '">' + Store.pct(Math.abs(ch), { sign: false }) + ' ' + (inc ? 'more' : 'less') + '</b><small>Compared with the previous period</small></div></div>';
    } else cmp = '<div style="font:var(--t-foot);color:var(--fg-2)">No spending in the previous period</div>';
    let bm;
    if (an.tf === 'month' && an.offset === 0 && salary > 0) bm = [money(spendable(total).perDay), 'Spendable today', compact(spendable(total).perDay)];
    else if (an.tf !== 'month' || !(salary > 0)) bm = [String(catsList.length), t('categories')];
    else bm = [money(Math.abs(salary - total)), salary - total >= 0 ? 'Remaining' : 'Over income', compact(Math.abs(salary - total))];
    const sumCard = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + esc(anLabel(iv)) + '</h3></div><div class="hm-an-total">' + amountHTML(total) + '</div>' + cmp +
      '<div class="hm-an-metrics"><div><b data-short="' + esc(compact(dailyAvg)) + '">' + esc(money(dailyAvg)) + '</b><small>' + 'Daily average' + '</small></div><div><b>' + curList.length + '</b><small>Transactions</small></div><div><b' + (bm[2] ? ' data-short="' + esc(bm[2]) + '"' : '') + '>' + esc(bm[0]) + '</b><small>' + esc(bm[1]) + '</small></div></div></div>');
    page.appendChild(sumCard);
    fit($(sumCard, '.hm-an-total'), null, 0.6);
    fit($(sumCard, '.hm-an-metrics'), 'b', 0.8);

    if (!curList.length) {
      page.appendChild(h('<div class="card"><div class="empty-state"><div class="title">No spending in this period</div><div class="text">Choose another period or add an expense to see trends and categories.</div></div></div>'));
    } else {
      page.appendChild(lineChartCard(trend, yearly));
      const cc = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + 'Category breakdown' + '</h3><small>' + catsList.length + ' categories</small></div><div></div></div>');
      const box = cc.lastChild;
      catsList.slice(0, 6).forEach(function (x, i) {
        const share = total > 0 ? x.amount / total : 0;
        box.appendChild(h('<div class="hm-an-cat">' + catIcon(x.c) + '<div class="hm-an-cat-main"><div class="hm-an-cat-top"><span>' + esc(x.c.name) + '</span><span>' + esc(money(x.amount)) + '</span></div><div class="hm-an-bar"><i style="width:max(4px,' + (share * 100).toFixed(2) + '%);background:var(--accent);animation-delay:' + (i * 0.05) + 's"></i></div><small>' + Math.round(share * 100) + '% of this period</small></div></div>'));
      });
      if (catsList.length > 6) box.appendChild(h('<div style="font:var(--t-foot);color:var(--fg-2);text-align:right;padding-top:10px">+' + (catsList.length - 6) + ' more categories</div>'));
      page.appendChild(cc);
    }
    if (months.some(function (m) { return m.amount > 0; })) page.appendChild(barChartCard(months));
    return root;

    function readout(label, amount) { return '<div><i></i><span><small>' + esc(label) + '</small><b>' + esc(amount) + '</b></span></div>'; }
    function lineChartCard(pts, yr) {
      const card = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + 'Spending trends' + '</h3><small>' + (yr ? 'Monthly totals' : 'Daily totals') + '</small></div><div class="hm-readout"></div><div class="hm-an-chart"></div></div>');
      const W = 320, H = 220, L0 = 40, pH = 196, maxV = niceMax(Math.max.apply(null, pts.map(function (p) { return p.amount; })));
      const xs = function (i) { return L0 + (pts.length > 1 ? i / (pts.length - 1) : 0.5) * (W - L0 - 6); };
      const ys = function (v) { return pH - v / maxV * pH; };
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="220">';
      for (let k = 0; k <= 4; k++) { const v = maxV * k / 4, yy = ys(v); s += '<line x1="' + L0 + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--separator)"/><text x="' + (L0 - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="var(--fg-2)">' + esc(compactNumber(v)) + '</text>'; }
      const pp = pts.map(function (p, i) { return [xs(i), ys(p.amount)]; });
      const d = 'M' + pp.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L');
      s += '<path class="hm-fade" d="' + d + 'L' + pp[pp.length - 1][0].toFixed(1) + ',' + pH + 'L' + pp[0][0].toFixed(1) + ',' + pH + 'Z" fill="var(--accent)" fill-opacity=".08"/>';
      s += '<path class="hm-draw" pathLength="1" d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
      const want = an.tf === 'week' ? 7 : 6, stepN = Math.max(1, Math.ceil(pts.length / want));
      pts.forEach(function (p, i) {
        if (i % stepN) return;
        const lab = an.tf === 'week' ? p.date.toLocaleString('en-US', { weekday: 'short' }) : an.tf === 'month' ? String(p.date.getDate()) : p.date.toLocaleString('en-US', { month: 'short' });
        s += '<text x="' + xs(i).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="var(--fg-2)">' + esc(lab) + '</text>';
      });
      s += '<g class="sel"><line y1="0" y2="' + pH + '" stroke="var(--accent)" stroke-opacity=".34" stroke-dasharray="4 4"/><circle r="5.4" fill="#fff"/><circle r="3.3" fill="var(--accent)"/></g></svg>';
      const chart = $(card, '.hm-an-chart'); chart.innerHTML = s;
      const ro = $(card, '.hm-readout'), g = $(chart, '.sel');
      function sel(i) {
        an.trendSel = i;
        const p = pts[i];
        ro.innerHTML = readout(an.tf === 'year' ? monthName(p.date) + ' ' + p.date.getFullYear() : p.date.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), full(p.amount));
        $$(g, 'line').forEach(function (l) { l.setAttribute('x1', xs(i)); l.setAttribute('x2', xs(i)); });
        $$(g, 'circle').forEach(function (c) { c.setAttribute('cx', xs(i)); c.setAttribute('cy', ys(p.amount)); });
      }
      sel(Math.min(an.trendSel, pts.length - 1));
      scrub(chart, function (fx) { const v = (fx * W - L0) / (W - L0 - 6); return Math.min(Math.max(Math.round(v * (pts.length - 1)), 0), pts.length - 1); }, sel);
      return card;
    }
    function barChartCard(ms) {
      const card = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + 'Monthly history' + '</h3><small>Touch or drag</small></div><div class="hm-readout"></div><div class="hm-an-chart"></div></div>');
      const W = 320, H = 196, L0 = 40, pH = 176, maxV = niceMax(Math.max.apply(null, ms.map(function (m) { return m.amount; })));
      const slot = (W - L0) / ms.length, bw = slot * 0.6;
      const ys = function (v) { return pH - v / maxV * pH; };
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="196">';
      for (let k = 0; k <= 3; k++) { const v = maxV * k / 3, yy = ys(v); s += '<line x1="' + L0 + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--separator)"/><text x="' + (L0 - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="var(--fg-2)">' + esc(compactNumber(v)) + '</text>'; }
      ms.forEach(function (m, i) {
        const x0 = L0 + i * slot + (slot - bw) / 2, bh = m.amount / maxV * pH;
        s += '<g class="hm-bar-day" style="animation-delay:' + (i * 0.04) + 's"><rect class="b" data-i="' + i + '" x="' + x0.toFixed(1) + '" y="' + (pH - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="var(--accent)"/></g>';
        if (i % 2 === 0) s += '<text x="' + (L0 + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="var(--fg-2)">' + esc(m.date.toLocaleString('en-US', { month: 'short' })) + '</text>';
      });
      s += '<line class="rule" y1="0" y2="' + pH + '" stroke="var(--accent)" stroke-opacity=".34" stroke-dasharray="4 4"/></svg>';
      const chart = $(card, '.hm-an-chart'); chart.innerHTML = s;
      const ro = $(card, '.hm-readout'), rule = $(chart, '.rule');
      function sel(i) {
        an.monthSel = i;
        ro.innerHTML = readout(monthName(ms[i].date) + ' ' + ms[i].date.getFullYear(), full(ms[i].amount));
        $$(chart, '.b').forEach(function (b) { b.setAttribute('fill-opacity', +b.dataset.i === i ? 1 : 0.25); });
        const cx = L0 + i * slot + slot / 2; rule.setAttribute('x1', cx); rule.setAttribute('x2', cx);
      }
      sel(an.monthSel);
      scrub(chart, function (fx) { return Math.min(Math.max(Math.floor((fx * W - L0) / slot), 0), ms.length - 1); }, sel);
      return card;
    }
  }
  function scrub(el, indexAt, onSel) {
    let on = false;
    function at(ev) { const r = el.getBoundingClientRect(); return indexAt((ev.clientX - r.left) / r.width); }
    el.addEventListener('pointerdown', function (ev) { on = true; try { el.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ } onSel(at(ev)); });
    el.addEventListener('pointermove', function (ev) { if (on) onSel(at(ev)); });
    ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { on = false; }); });
  }

  // =====================================================================
  // Achievements (GamificationView)
  // =====================================================================
  const ACH = [
    ['First Steps', 'Add your first expense', 'star', 'Spending', ['total', 1]],
    ['Getting Started', 'Add 10 expenses', 'star', 'Spending', ['total', 10]],
    ['Expense Tracker', 'Add 50 expenses', 'star', 'Spending', ['total', 50]],
    ['Dedicated User', 'Add 100 expenses', 'star', 'Spending', ['total', 100]],
    ['Power User', 'Add 500 expenses', 'star', 'Spending', ['total', 500]],
    ['Goal Setter', 'Create your first savings goal', 'flag', 'Saving', ['goals', 1]],
    ['Goal Achiever', 'Reach 3 savings goals', 'flag', 'Saving', ['goals', 3]],
    ['Savings Master', 'Reach 10 savings goals', 'star', 'Saving', ['goals', 10]],
    ['Budget Conscious', 'Stay under budget for 1 month', 'shield-check', 'Budgeting', ['budget', 1]],
    ['Budget Master', 'Stay under budget for 3 months', 'shield-check', 'Budgeting', ['budget', 3]],
    ['Financial Discipline', 'Stay under budget for 6 months', 'trophy', 'Budgeting', ['budget', 6]],
    ['Consistent Tracker', 'Track expenses for 7 consecutive days', 'calendar', 'Consistency', ['streak', 7]],
    ['Habit Former', 'Track expenses for 30 consecutive days', 'fire', 'Consistency', ['streak', 30]],
    ['Dedication', 'Track expenses for 100 consecutive days', 'sparkles', 'Consistency', ['streak', 100]],
    ['Category Explorer', 'Use 5 different expense categories', 'tag', 'Milestones', ['cats', 5]],
    ['Category Master', 'Use all expense categories', 'tag', 'Milestones', ['cats', 8]],
    ['Automation Expert', 'Set up 5 recurring expenses', 'arrow-path', 'Milestones', ['recurring', 5]],
    ['Data Analyst', 'Export your data 3 times', 'chart-bar', 'Milestones', ['export', 3]]
  ];
  const ACH_COLOR = { Spending: 'var(--fg)', Saving: 'var(--fg)', Budgeting: 'var(--fg)', Consistency: 'var(--fg)', Milestones: 'var(--fg)' };
  const REQ = { total: 'Add %d total expenses', goals: 'Reach %d savings goals', budget: 'Stay under budget for %d months', streak: 'Track expenses for %d consecutive days', cats: 'Use %d different categories', recurring: 'Set up %d recurring expenses', export: 'Export data %d times' };
  function streakInfo() {
    const s = S().streak;
    if (s && typeof s === 'object') return { current: +s.current || +s.currentStreak || 0, best: +s.best || +s.longestStreak || 0, last: s.last || s.lastExpenseDate };
    const days = new Set(expenses().map(function (e) { return sod(e.d).getTime(); }));
    let cur = 0;
    for (let d = sod(new Date()); days.has(d.getTime()); d = addDays(d, -1)) cur++;
    const last = expenses().reduce(function (m, e) { return !m || e.d > m ? e.d : m; }, null);
    return { current: typeof s === 'number' ? s : cur, best: Math.max(typeof s === 'number' ? s : cur, cur), last: last };
  }
  const gmState = { filter: null };
  function renderAchievements(params, ctx) {
    const xpReq = function (lv) { return (lv - 1) * 100 + (lv - 1) * (lv - 1) * 25; };
    const totalXP = +S().xp || expenses().length * 10;
    // Level follows XP (UserLevel.xpRequiredForLevel) so the progress bar always adds up.
    let level = 1;
    while (xpReq(level + 1) <= totalXP) level++;
    const curReq = xpReq(level), nextReq = xpReq(level + 1);
    const prog = nextReq > curReq ? Math.min(Math.max((totalXP - curReq) / (nextReq - curReq), 0), 1) : 0;
    const title = level <= 5 ? 'Expense Tracker' : level <= 10 ? 'Budget Planner' : level <= 20 ? 'Savings Expert' : level <= 35 ? 'Financial Guru' : level <= 50 ? 'Money Master' : 'Finance Legend';
    const st = streakInfo();
    const counts = { total: expenses().length, goals: goals().filter(function (g) { return goalProgress(g).done; }).length, budget: 0, streak: st.current, cats: new Set(expenses().map(function (e) { return e.categoryId; })).size, recurring: (S().recurring || []).length, export: 0 };
    const rel = function (d) { if (!d) return ''; const days = Math.round((sod(new Date()) - sod(new Date(d))) / 864e5); return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago'; };
    const root = h('<div class="hm-screen"><div class="hm-gm"></div></div>');
    const page = root.firstChild;
    page.appendChild(h('<div class="hm-gm-card"><div class="hm-gm-row"><div><h2>' + esc(t('level_format', level)) + '</h2><small>' + esc(title) + '</small></div><span class="hm-gm-badge">' + icon(level <= 5 ? 'sparkles' : level <= 20 ? 'star' : 'trophy', 40) + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;font:var(--t-foot)"><b style="font-weight:500">' + esc(t('progress_to_level_format', level + 1)) + '</b><small>' + (totalXP - curReq) + ' / ' + (nextReq - curReq) + ' XP</small></div><div class="hm-xpbar"><i style="width:' + (prog * 100).toFixed(1) + '%"></i></div></div>' +
      '<div style="display:flex;justify-content:space-between"><div><b class="hm-stat">' + totalXP + '</b><br><small>' + esc(t('total_xp')) + '</small></div><div><b class="hm-stat">' + level + '</b><br><small>' + esc(t('current_level')) + '</small></div></div></div>'));
    page.appendChild(h('<div class="hm-gm-card"><div class="hm-gm-streak">' + icon('fire', 20) + esc(t('expense_streak')) + '</div><div class="hm-gm-row"><div><div class="hm-gm-big">' + st.current + '</div><small>' + esc(t('current_streak')) + '</small></div><div style="text-align:right"><b class="hm-stat">' + st.best + '</b><br><small>' + esc(t('best_streak')) + '</small></div></div>' +
      (st.last ? '<div style="display:flex;justify-content:space-between"><small>' + esc(t('last_tracked')) + '</small><small>' + esc(rel(st.last)) + '</small></div>' : '') + '</div>'));
    const head = h('<div style="display:flex;align-items:center"><h2 class="hm-h2" style="flex:1">' + esc(t('achievements_title')) + '</h2><button class="hm-plain hm-gm-filter">' + esc(gmState.filter || t('all')) + icon('chevron-down', 12) + '</button></div>');
    $(head, 'button').addEventListener('click', function () {
      App.actionSheet({ title: '', actions: [{ label: t('all_categories'), onTap: function () { gmState.filter = null; ctx.rerender && ctx.rerender(); } }].concat(Object.keys(ACH_COLOR).map(function (k) {
        return { label: k, onTap: function () { gmState.filter = k; ctx.rerender && ctx.rerender(); } };
      })).concat([{ label: t('cancel'), style: 'cancel' }]) });
    });
    page.appendChild(head);
    const grid = h('<div class="hm-grid2"></div>');
    ACH.filter(function (a) { return !gmState.filter || a[3] === gmState.filter; }).forEach(function (a, i) {
      const have = counts[a[4][0]], need = a[4][1], done = have >= need, col = ACH_COLOR[a[3]];
      grid.appendChild(h('<div class="hm-ach' + (done ? '' : ' locked') + '" style="animation-delay:' + (i * 0.03) + 's;' + '' + '"><div class="hm-ach-top"><span style="color:' + (done ? col : 'var(--fg-3)') + '">' + icon(a[2], 24) + '</span>' + (done ? '<span style="color:var(--fg)">' + icon('check', 18) + '</span>' : '') + '</div><div><b>' + esc(a[0]) + '</b><p>' + esc(a[1]) + '</p></div>' +
        (done ? '' : '<div style="display:flex;flex-direction:column;gap:5px;margin-top:auto"><small class="hm-ach-count">' + Math.min(have, need) + ' / ' + need + '</small><div class="hm-an-bar"><i style="width:' + (Math.min(have / need, 1) * 100).toFixed(1) + '%;background:var(--accent)"></i></div></div>') + '</div>'));
    });
    page.appendChild(grid);
    return root;
  }

  // =====================================================================
  // Spending goals card (SpendingGoalsView)
  // =====================================================================
  function renderSpendingGoals(params, ctx) {
    const list = goals();
    const root = h('<div class="hm-screen"><div class="hm-card hm-sg"><div style="display:flex;align-items:center;gap:8px"><span style="display:grid;color:var(--fg)">' + icon('flag', 20) + '</span><b style="font:var(--t-body-sb);flex:1">Spending goals</b><button class="hm-plain hm-circle-btn hm-press" aria-label="Add">' + icon('plus', 20) + '</button></div><div class="hm-stack10" style="gap:12px"></div></div></div>');
    const box = $(root, '.hm-stack10');
    const open = function () { App.present('budget-settings', {}, { style: 'sheet' }); };
    $(root, '.hm-circle-btn').addEventListener('click', open);
    if (!list.length) box.appendChild(h('<div class="hm-foot">' + esc(t('budget_no_goals_message')) + '</div>'));
    list.slice(0, 3).forEach(function (g) {
      const c = cat(g.categoryId), p = goalProgress(g);
      box.appendChild(h('<div class="hm-sg-row"><div style="display:flex;align-items:center;gap:10px"><span class="hm-row-icon">' + icon(c.icon, 18) + '</span><div style="flex:1;min-width:0"><b style="display:block;font:var(--t-body-md)">' + esc(g.title) + '</b><small class="hm-sec" style="font:var(--t-foot)">' + esc(c.name + ' • Target: ' + compact(g.targetAmount)) + '</small></div><div style="text-align:right"><b style="display:block;font:var(--t-body-sb)">' + esc(compact(p.current)) + '</b><small style="font:var(--t-foot);color:' + (p.done ? 'var(--green)' : 'var(--accent)') + '">' + Math.floor(p.progress * 100) + '%</small></div></div><div class="hm-bar6"><i style="width:' + (p.progress * 100).toFixed(1) + '%;background:' + (p.done ? 'var(--green)' : 'var(--accent)') + '"></i></div></div>'));
    });
    if (list.length > 3) {
      const b = h('<button class="hm-plain hm-cap-btn" style="justify-content:space-between">View all goals (' + list.length + ')' + icon('chevron-right', 14) + '</button>');
      b.addEventListener('click', open);
      box.appendChild(b);
    }
    return root;
  }

  // =====================================================================
  // Info popup (InfoPopup): params {title, icon, sections:[{title, text}]}
  // =====================================================================
  function renderInfoPopup(params) {
    params = params || {};
    const secs = params.sections || [{ title: t('budget_info_why_title') === 'budget_info_why_title' ? 'Why set them' : t('budget_info_why_title'), text: t('budget_info_why_body') }];
    const el = h('<div class="hm-screen hm-popup" style="background:transparent"><div class="hm-popup-head"><h2>' + esc(params.title || t('budget_info_title')) + '</h2></div><div class="hm-popup-body">' +
      secs.map(function (s, i) { return '<div class="hm-popup-sec" style="animation-delay:' + (0.1 + i * 0.05).toFixed(2) + 's"><h5>' + esc(s.title) + '</h5><p>' + esc(s.text) + '</p></div>'; }).join('') +
      '</div><button class="hm-plain hm-popup-ok hm-press">' + esc(t('got_it')) + '</button></div>');
    $(el, '.hm-popup-ok').addEventListener('click', function () { App.dismiss(); });
    return el;
  }

  // ---------- registration ----------
  /** Long amounts in the budget cards shrink to fit instead of cutting off ("1,250,000,000 so'm left"). */
  function fitAmounts(root) {
    if (!root || !root.querySelectorAll) return root;
    $$(root, '.hm-big').forEach(function (el) { fit(el, null, 0.72); });
    $$(root, '.hm-split').forEach(function (el) { fit(el, 'b', 0.75); });
    return root;
  }
  function reg(id, def) {
    const render = def.render;
    def.render = function (p, ctx) { return fitAmounts(render(p, ctx)); };
    try { window.App.register(id, def); } catch (e) { if (window.console) console.warn('[screens-home] register failed', id, e); }
  }
  function boot() {
    if (!window.App || !window.App.register) { setTimeout(boot, 0); return; }
    reg('dashboard', { title: '', largeTitle: false, tab: 0, live: true, render: renderDashboard,
      onShow: function () { kick(); if (dashState.replay) dashState.replay(); } });
    reg('budget-settings', { title: t('budget_goals'), largeTitle: false, live: true, render: renderBudgetSettings, navRight: budgetSettingsNavRight });
    reg('category-budget', { title: '', largeTitle: false, live: true, render: function (p, ctx) {
      const el = renderCategoryBudget(p, ctx || {});
      if (ctx && ctx.setTitle) ctx.setTitle(cat(p && p.id).name);
      return el;
    } });
    reg('budget-info', { title: t('budget_info_short'), largeTitle: true, live: true, render: renderBudgetInfo });
    reg('monthly-salary', { title: t('monthly_salary_title'), largeTitle: false, render: renderSalary,
      navLeft: function () { return navBtn(t('cancel'), function () { App.dismiss(); }); },
      navRight: function (p, ctx) {
        const b = navBtn(t('save'), function () {
          const st = ctx && ctx._hmSal;
          if (!st || !st.amount) return;
          const v = parseFloat(st.amount.replace(/,/g, ''));
          if (!(v >= 0)) return;
          setSalary(st.y, st.m, v);
          App.dismiss({ saved: v });
        }, true);
        if (ctx) { ctx._hmSal = ctx._hmSal || null; Promise.resolve().then(function () { if (ctx._hmSal) { ctx._hmSal.saveBtn = b; b.disabled = !ctx._hmSal.amount; } }); }
        return b;
      } });
    reg('add-spending-goal', { title: 'New spending goal', largeTitle: false, render: renderAddGoal,
      navLeft: function () { return navBtn(t('cancel'), function () { App.dismiss(); }); },
      navRight: function (p, ctx) {
        const ng = ctx ? (ctx._hmGoal = ctx._hmGoal || {}) : {};
        const b = navBtn('Add', function () { if (ng.submit) ng.submit(); }, true);
        b.disabled = true;
        ng.btn = b;
        return b;
      } });
    reg('insights', { title: 'Insights', largeTitle: true, live: true, render: renderInsights,
      navRight: function () { return navBtn(t('done'), function () { App.dismiss(); }, true); } });
    reg('analytics', { title: 'Analytics', largeTitle: true, live: true, render: renderAnalytics,
      navRight: function () { const b = UI.navButton({ icon: 'plus', round: true, filled: true, title: t('add_expense') }); b.addEventListener('click', function () { App.present('add-expense', {}, { style: 'cover' }); }); return b; } });
    reg('achievements', { title: t('achievements_title'), largeTitle: true, live: true, render: renderAchievements });
    reg('spending-goals', { title: 'Spending goals', largeTitle: false, live: true, render: renderSpendingGoals });
    reg('info-popup', { title: '', render: renderInfoPopup });
  }
  boot();

  // exposed for other workers / debugging
  window.HomeScreens = { overview: overview, weeklyInsights: weeklyInsights, salaryFor: salaryFor, setSalary: setSalary, format: { full: full, compact: compact } };
})();
