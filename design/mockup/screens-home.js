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
    dash_spending_vs_format: 'Spending %1$@ vs %2$@', dash_spending_over_x_format: 'Spending over %1$@× vs %2$@',
    dash_legend_spent: 'Spent', dash_legend_bills: 'Bills', dash_legend_free: 'Free',
    set_income_for_budget: 'Set monthly income to see your plan',
    dash_set_income_hint: 'See how much is safe to spend each day',
    dash_safe_per_day: 'Safe per day', dash_daily_average: 'Daily average', dash_forecast: 'Month-end forecast',
    dash_spending_pace: 'Spending pace', dash_so_far: 'So far', dash_pace_less: 'less', dash_pace_more: 'more',
    dash_pace_than_format: 'than by %1$@, when you had spent %2$@', dash_pace_now_format: 'Now, %@',
    dash_where_it_goes: 'Where it goes', dash_budgets: 'Budgets', other_categories: 'Other categories',
    dash_budget_over_format: '%@ over', dash_budget_of_format: 'of %@', dash_category_hint: "Opens this category's budget",
    dash_spotlight: 'Top spending', dash_top_places: 'Top places', dash_largest: 'Largest',
    dash_week_title: 'Your week', dash_week_days_format: '%@s', dash_week_footnote: 'Last 12 weeks',
    dash_week_peak_format: '**%@** cost you the most',
    dash_week_light_format: '**%@** are your lightest day', dash_week_light_caption_format: '%@ on average',
    dash_week_weekend_more_format: 'Weekend days cost **%@** more',
    dash_week_weekend_less_format: 'Weekend days cost **%@** less',
    dash_week_weekend_caption_format: '%@ a day, %@ on weekdays', dash_week_times_format: '%@×',
    dash_week_day_category_format: 'On **%@**, most goes to **%@**', dash_week_day_category_caption_format: "%@ of that day's spending",
    dash_week_category_day_format: '**%@** peaks on **%@**', dash_week_category_day_caption_format: '%@ of it happens that day',
    dash_last_six_months: 'Last 6 months', dash_month_by_end_format: 'by the end of %@', dash_month_in_format: 'in %@',
    dash_month_pace_note: 'if you keep spending like this', dash_month_usual_format: 'Your usual month is %@',
    dash_month_usual: 'usual', dash_month_so_far: 'so far',
    upcoming_bills: 'Upcoming bills', view_all: 'View all', due_today: 'Due today', due_tomorrow: 'Due tomorrow',
    due_in_days_format: 'Due in %d days', add_expense: 'Add Expense',
    budget_goals: 'Budget goals', budget_more_actions: 'More', budget_row_left: '%@ left', budget_row_over: '%@ over',
    budget_left_in_budgets: 'Left in budgets', budget_over_in_budgets: 'Over budgets', budget_status_ahead_of_pace: 'Ahead of pace',
    budget_total_used_percent: 'You spent %d%% of your total budget', budget_label_budget: 'Budget', budget_label_spent: 'Spent',
    budget_label_limit: 'Limit', budget_daily_allowance: 'You can spend about %@ a day until the month ends.',
    budget_no_limits_title: 'No limits yet', budget_no_limits_message: 'Switch on a category below and enter a monthly limit to start tracking.',
    budget_category_section: 'Category budgets', budget_set_count: '%d of %d set', budget_no_limit_section: 'No limit yet',
    budget_no_categories_title: 'No categories yet', budget_no_categories_message: 'Create a category or import expenses before setting category budgets.',
    budget_row_left_label: 'left', budget_row_over_label: 'over', budget_row_spent_of: '%@ of %@',
    budget_row_spent_this_month: '%@ this month', budget_row_nothing_spent: 'Nothing spent this month', budget_set_limit: 'Set limit',
    budget_goals_section: 'Spending goals', budget_no_goals_title: 'No spending goals',
    budget_no_goals_message: 'Create a target for a category and track progress over time.', budget_add_goal: 'Add goal',
    budget_suggest_title: 'Suggest from history', budget_reset_row_title: 'Reset category budgets',
    budget_reset_title: 'Reset all category budgets?', budget_reset_message: 'Your spending goals will stay in place.',
    budget_status_on_track: 'On track', near_limit: 'Near limit', over_budget: 'Over budget', budget_status_no_limit: 'No limit',
    budget_this_month: 'This month', budget_detail_no_limit: 'No limit yet. Set one to track this category.',
    budget_monthly_limit: 'Monthly limit', budget_no_limit_value: 'Not set', edit: 'Edit',
    budget_suggest_average: 'Avg (3 mo): %@', budget_suggest_last_month: 'Last month: %@', budget_remove_limit: 'Remove limit',
    budget_last_six_months: 'Last 6 months', budget_average_short: '6-mo avg %@', budget_limit_short: 'limit %@',
    budget_show_all: 'Show all (%d)', budget_show_less: 'Show less',
    budget_info_title: 'How it works',
    budget_info_why_body: 'A monthly limit turns "I spend too much on food" into a number you can watch. You see trouble in the middle of the month, while there is still time to adjust, instead of after the money is gone.',
    budget_info_states_title: 'What the colors mean',
    budget_info_state_on_track: 'Spent less than 80% of the limit, in step with the month.',
    budget_info_state_ahead: 'Under 80%, but more than 10 points ahead of the month. At this pace you may run out before month end.',
    budget_info_state_near: "Spent 80% of the limit or more. An early warning while there's still room to adjust.",
    budget_info_state_over: 'Spent more than the limit. The amount over is shown in red.',
    example_header: 'Example', budget_info_example: 'Example: %@ has a %@ limit, so the warning starts at %@.',
    budget_info_calc_title: "How it's calculated",
    budget_info_calc_month: 'Only expenses dated in the current calendar month count, from the 1st to the last day. Each month starts fresh, and nothing carries over.',
    budget_info_calc_category: 'Each category is measured on its own: what you spent in that category this month, divided by its monthly limit.',
    budget_info_calc_active: 'Only categories that are switched on with a limit above 0 are tracked. The totals at the top add up just those categories.',
    budget_info_alerts_title: "Where you'll see alerts",
    budget_info_alerts_body: "On the Dashboard, the Categories card turns a category orange or red when it is near or over its limit, and Insights lists them too. Tap a category on the Dashboard to jump straight to its budget here. Alerts stay inside the app; Cenzio doesn't send notifications for budgets.",
    budget_info_more_title: 'Good to know',
    budget_info_more_goals: 'Spending goals are separate: they add up every expense ever recorded in their category, not just this month, and compare it with your target.',
    budget_info_more_suggest: 'Suggest from history sets each limit to your average monthly spending in that category over the last 3 full months, plus 5%.',
    goal_form_footer: 'Progress updates from your expenses in this category until the deadline.',
    monthly_salary_title: 'Monthly income', cancel: 'Cancel', save: 'Save', done: 'Done', ok: 'OK', reset: 'Reset', got_it: 'Got it', dismiss: 'Dismiss',
    achievements_title: 'Achievements', recently_unlocked: 'Recently Unlocked', level_format: 'Level %d', progress_to_level_format: 'Progress to Level %d',
    total_xp: 'Total XP', current_level: 'Current Level', expense_streak: 'Expense Streak', current_streak: 'Current Streak',
    best_streak: 'Best Streak', last_tracked: 'Last tracked', all: 'All', all_categories: 'All Categories',
    timeframe_week: 'Week', timeframe_month: 'Month', timeframe_year: 'Year', smartspend: 'Cenzio',
    tap_to_return_today: 'Tap to return to current', daily_avg: 'Daily Average', spendable_today: 'Spendable Today',
    categories: 'Categories', spending_trends: 'Spending Trends', category_breakdown: 'Category Breakdown', monthly_history: 'Last 12 Months'
  };
  // counted strings (xcstrings plural variations): dash_times_format, exp_days_left_format, budget_expense_count, budget_daily_allowance_days_count
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function daysLeftText(n) { return plural(n, 'day', 'days') + ' left'; }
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
  // SF Symbols the app draws where it does not use Heroicons (info, ellipsis, mic.fill, arrow.counterclockwise,
  // arrow.up.right / arrow.down.right in bold): 24 px boxes, same visual weight as the symbol.
  const SF = {
    info: '<g fill="currentColor"><circle cx="12.2" cy="4.4" r="1.9"/><path d="M8.6 9.2h4.9v9.2h2.3v2.4H8.2v-2.4h2.4v-6.8h-2z"/></g>',
    ellipsis: '<g fill="currentColor"><circle cx="4.6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19.4" cy="12" r="2"/></g>',
    'mic-fill': '<rect x="8.1" y="1.6" width="7.8" height="13" rx="3.9" fill="currentColor"/><path d="M4.9 10.6v1.5a7.1 7.1 0 0 0 14.2 0v-1.5M12 19.2v3M8 22.2h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    'arrow-ccw': '<path d="M5.2 7.2A8.6 8.6 0 1 1 3.4 12.6M5.6 2.6 5 7.6l5 .5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'arrow-ur': '<path d="M5 19 19 5M8.4 5H19v10.6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    'arrow-dr': '<path d="M5 5l14 14M8.4 19H19V8.4" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    xmark: '<path d="M4.5 4.5l15 15M19.5 4.5l-15 15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
  };
  function icon(name, size) {
    size = size || 22;
    if (SF[name]) return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true">' + SF[name] + '</svg>';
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
  /** The app's CurrencyFormatter. full = formatFull ("1,540,000 so'm"); compact = formatChartCompact: one decimal
      under 100 ("15.5M"), whole above ("214K"), no ".0"; money = format: compact from 100,000 so'm up
      (1M for JPY/CLP/COP/HUF, 10,000 for the rest), full below. */
  function full(n) { return Store.fmt(n, currency()); }
  function compactParts(n) {
    const a = Math.abs(n), units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K'], [1, '']];
    const rounded = function (i) {
      const raw = a / units[i][0], one = raw < 100, v = one ? Math.round(raw * 10) / 10 : Math.round(raw);
      return { v: v, d: one && Math.round(v) !== v ? 1 : 0 };
    };
    let i = units.findIndex(function (u) { return a >= u[0]; });
    if (i < 0) i = units.length - 1;
    let r = rounded(i);
    if (r.v >= 1000 && i > 0) r = rounded(--i);
    return { sign: n < 0 ? '-' : '', text: r.v.toFixed(r.d) + units[i][1] };
  }
  function compact(n) {
    const p = compactParts(+n || 0), c = currency();
    if (c === 'UZS') return p.sign + p.text + " so'm";
    const sym = symbolFor(c);
    return p.sign + sym + (sym === c ? ' ' : '') + p.text;
  }
  function compactNumber(n) { const s = compact(n); return currency() === 'UZS' ? s.replace(/ so'm$/, '') : s; }
  function money(n) {
    const c = currency(), a = Math.abs(n);
    const from = ['UZS', 'IRR', 'IDR', 'VND', 'KRW'].indexOf(c) >= 0 ? 1e5 : ['JPY', 'CLP', 'COP', 'HUF'].indexOf(c) >= 0 ? 1e6 : 1e4;
    return a >= from ? compact(n) : full(n);
  }
  function numberOnly(n) { const s = full(n); return currency() === 'UZS' ? s.replace(/ so'm$/, '') : s; }
  function pct(share) { return Math.round(share * 100) + '%'; }
  /** DisplayAmount: Big Shoulders number with a unit of .68 the size. Steps down 1 / .86 / .72 (number only),
      then switches to the compact amount at full size (stepFit). */
  function displayAmount(n, size, cls) {
    return '<span class="hm-da ' + (cls || '') + '" style="--s:' + size + 'px" data-full="' + esc(numberOnly(n)) + '" data-short="' + esc(compactNumber(n)) + '" aria-label="' + esc(full(n)) + '"><span class="n">' + esc(numberOnly(n)) + '</span>' +
      (currency() === 'UZS' ? '<span class="u">so\'m</span>' : '') + '</span>';
  }
  const STEPS = [1, 0.86, 0.72];
  /** ViewThatFits for one DisplayAmount inside its parent. */
  function stepFit(el) {
    const n = $(el, '.n'), box = el.parentElement;
    if (!n || !box || !box.clientWidth) return;
    const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (+el.dataset.reserve || 0);
    n.textContent = el.dataset.full;
    for (let i = 0; i < STEPS.length; i++) {
      el.style.setProperty('--k', STEPS[i]);
      if (el.offsetWidth <= room + 0.5) return;
    }
    n.textContent = el.dataset.short;
    el.style.setProperty('--k', 1);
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
    const today = sod(new Date()), limit = addDays(today, 7); // midnight, like the app
    return (S().recurring || []).filter(function (r) {
      if (r.active === false || !r.nextDate) return false;
      const d = new Date(r.nextDate);
      return d >= today && d <= limit && !(r.endDate && sod(new Date(r.endDate)) < today);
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
  /** "Spending +28% vs Nov": a plain line, red with an arrow when up, green when down, gray at 0%;
      "over 5×" when more than 5 times last month. */
  function changeLine(mc) {
    const p = Math.round(Math.abs(mc.ch) * 100), up = mc.ch > 0 && p > 0, down = mc.ch < 0 && p > 0;
    const txt = mc.ch > 4 ? t('dash_spending_over_x_format', '5', mc.prevName) : t('dash_spending_vs_format', (up ? '+' : down ? '\u2212' : '') + p + '%', mc.prevName);
    return '<div class="hm-chg' + (up ? ' up' : down ? ' down' : '') + '">' + (up || down ? icon(up ? 'arrow-ur' : 'arrow-dr', 9) : '') + '<span>' + esc(txt) + '</span></div>';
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
      if (above > 0) out.push({ key: 'dash_week_peak_format', args: [name(peak.weekday)], caption: t('dash_week_light_caption_format', compact(peak.average)), days: [peak.weekday] });
      const lights = ov.weekdayAverages.filter(function (w) { return w.average > 0 && w.weekday !== peak.weekday && w.average < peak.average; });
      if (lights.length) {
        const light = lights.reduce(function (a, b) { return b.average < a.average ? b : a; });
        out.push({ key: 'dash_week_light_format', args: [name(light.weekday)], caption: t('dash_week_light_caption_format', compact(light.average)), days: [light.weekday] });
      }
    }
    const weekend = (A(7) + A(1)) / 2, work = [2, 3, 4, 5, 6].map(A).reduce(function (a, b) { return a + b; }, 0) / 5;
    if (weekend > 0 && work > 0) {
      const r = weekend / work;
      if (r < 0.9 || r > 1.1) {
        const more = r > 1, times = (more ? r : work / weekend).toFixed(1);
        out.push({ key: more ? 'dash_week_weekend_more_format' : 'dash_week_weekend_less_format', args: [t('dash_week_times_format', times)], caption: t('dash_week_weekend_caption_format', compact(weekend), compact(work)), days: [7, 1] });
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
          out.push({ key: 'dash_week_day_category_format', args: [name(peak.weekday), cat(top).name], caption: t('dash_week_day_category_caption_format', pct(share)), days: [peak.weekday], cat: top });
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
      out.push({ key: 'dash_week_category_day_format', args: [cat(best.c).name, name(best.w)], caption: t('dash_week_category_day_caption_format', pct(best.share)), days: [best.w], cat: best.c });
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
      [[2.5, '#B48A5A'], [-2, '#8F6C45']].forEach(function (b) {
        g += line(0, -17.5, b[0], -11, 2);
        g += '<rect x="' + (b[0] - 3) + '" y="-11" width="6" height="7" fill="' + b[1] + '" stroke="none"/>';
        g += '<path d="M' + (b[0] - 1.8) + ' -11a1.8 1.8 0 0 1 3.6 0" fill="none" stroke="' + b[1] + '" stroke-width="1"/>';
      });
    } else if (o.reach != null) {
      g += line(0, -17.5, 4 + o.reach * 3, -15 + o.reach * 1.5, 2);
      g += line(0, -17.5, -Math.sin(sw) * 6, -11, 2);
    } else {
      [-sw, sw].forEach(function (a) { g += line(0, -17.5, Math.sin(a) * 6, -11, 2); });
    }
    return g + '</g>';
  }
  /** StreetLoopView: the shopper walks the lane between a heading and its action at 14 pt/s, turns at once at
      each end. The clock only runs while the lane is on screen, so a re-render never sends it back to the start. */
  const laneClock = { t: 0, last: 0 };
  function streetLoop(lane, kind) {
    const s = 22 / 27, wide = 18 * s, speed = 14;
    lane.innerHTML = '<svg aria-hidden="true"></svg>';
    const svg = lane.firstChild;
    animate(lane, function (ts) {
      const w = lane.clientWidth;
      if (w <= 0) return;
      svg.setAttribute('viewBox', '0 -27 ' + (w / s).toFixed(1) + ' 27');
      if (reduced()) { patchSvg(svg, person(9, 0, { scale: 1, bags: kind === 'shopper' })); return; }
      if (laneClock.last) laneClock.t += Math.min(Math.max((ts - laneClock.last) / 1000, 0), 1 / 12);
      laneClock.last = ts;
      const room = Math.max(0, w - wide);
      let x = 0, dir = 1;
      if (room > 4) {
        const period = 2 * room / speed, u = (laneClock.t % period) / period;
        x = u < 0.5 ? room * u * 2 : room * (1 - (u - 0.5) * 2);
        dir = u < 0.5 ? 1 : -1;
      }
      patchSvg(svg, person(x / s + 9, 0, { walk: true, ph: laneClock.t * 6.5, dir: dir, bags: kind === 'shopper' }));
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
      const alpha = (b < 0.75 ? 1 : 1 - (b - 0.75) / 0.25) * (fadesIn ? Math.min(w / 0.25, 1) : 1);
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
    g += '<g transform="translate(' + f2(-34 * (1 - we) + mid) + ' 0) scale(' + f2(flip) + ' 1) translate(' + (-mid) + ' 0)"' + (fadesIn && w < 0.25 ? ' opacity="' + f2(w / 0.25) + '"' : '') + '>' +
      '<circle cx="44" cy="' + f2(10 - up) + '" r="2.6" fill="' + ink + '"/>' +
      '<path d="M42 ' + f2(13 - up) + 'L46.5 ' + f2(13 - up) + 'L47.5 ' + f2(21 - walkBob) + 'L41 ' + f2(21 - walkBob) + 'Z" fill="' + ink + '"/>' +
      pLine(43, 21 - walkBob, foot1, 29 - lift1, 1.8) + pLine(46, 21 - walkBob, foot2, 29 - lift2, 1.8) +
      pLine(46, 14 - up, 50, 15 - up, 1.6) + '</g>';
    return g;
  }
  function payScene() {
    const el = h('<div class="hm-pay" aria-hidden="true"><svg width="96" height="30" viewBox="0 0 96 30" shape-rendering="geometricPrecision"></svg></div>');
    const svg = el.firstChild;
    // plays from the start on every appear; a data change does not restart it
    if (dashState.payStart == null) dashState.payStart = performance.now();
    el._replay = function () { dashState.payStart = performance.now(); kick(); };
    animate(el, function (ts) {
      if (reduced()) { patchSvg(svg, paySvg(SCENE_LEN, 0, false, 1)); return; }
      const e = Math.max((ts - dashState.payStart) / 1000, 0), pp = pingPong(e), first = e < SCENE_LEN;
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
  function rowIcon(name) { return '<span class="hm-row-icon">' + icon(name, 18) + '</span>'; }
  function divider() { return h('<div class="hm-divider"></div>'); }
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
  const dashState = { spotlight: 'places', insight: 0, rendered: false, monthsShown: false, trio: null, replay: null, payStart: null };
  /** Rolls only the digits that changed (SwiftUI .contentTransition(.numericText)): the old glyph leaves,
      the new one enters, 25 ms stagger from the right. dir 1 = value went down (digits move down). */
  function rollDigits(el, from, to, dir, dur) {
    clearTimeout(el._rollT);
    if (reduced() || from === to) { el.textContent = to; return; }
    const n = to.length, m = from.length;
    let html = '';
    for (let i = 0; i < n; i++) {
      const ch = to[i], j = m - (n - i), old = j >= 0 ? from[j] : '';
      if (ch === old) { html += esc(ch); continue; }
      html += '<span class="hm-dg" style="--d:' + ((n - 1 - i) * 25) + 'ms;--dir:' + dir + '">' + (old ? '<i class="o">' + esc(old) + '</i>' : '') + '<i class="n">' + esc(ch) + '</i></span>';
    }
    el.style.setProperty('--dur', (dur || 350) + 'ms');
    el.innerHTML = html;
    el._rollT = setTimeout(function () { el.textContent = to; }, (dur || 350) + 70 + n * 25);
  }
  const voice = { state: 'idle', timer: 0, cancel: function () {} };

  function renderDashboard(params, ctx) {
    const ov = overview();
    const snap = spendable(ov.monthTotal);
    const income = snap.income;
    const hasSpending = ov.monthTotal > 0;
    const root = h('<div class="hm-screen hm-dash"></div>');
    ctx = ctx || {};
    hideNavBar(ctx);
    // The pay scene and its tick play on appear only; a Store change re-renders in place.
    const fresh = !dashState.rendered;
    dashState.rendered = true;

    // month header
    const now = ov.now;
    root.appendChild(h('<div class="hm-month"><div class="hm-month-title" role="heading" aria-level="1">' + esc(monthName(now)) + '</div><div class="hm-month-sub">' + esc(t('dash_year_day_format', now.getFullYear(), now.getDate())) + '</div></div>'));

    // hero
    const isOver = income > 0 && snap.after < 0;
    const amount = income > 0 ? Math.abs(snap.after) : ov.monthTotal;
    const hero = h('<div class="hm-hero' + (isOver ? ' over' : '') + '"><div class="hm-hero-title">' + esc(income <= 0 ? t('month_spending') : isOver ? t('dash_over_plan') : t('dash_left_until_month_end')) + '</div></div>');
    const mc = monthChange(ov);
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
    const startVal = Math.max(amount + tick, 0);
    // The scale is fitted to the wider of the start and end values, so the ticking number never grows
    // into the scene (Swift: minimumScaleFactor .45 on the number and the unit).
    const widest = [numberOnly(amount), numberOnly(startVal)].sort(function (a, b) { return b.length - a.length; })[0];
    fit($(row, '.hm-hero-amount'), null, 0.45, function (amountEl) {
      const cur = num.innerHTML;
      num.textContent = widest;
      amountEl.style.fontSize = '';
      const k = amountEl.scrollWidth > amountEl.clientWidth + 0.5 ? Math.max(amountEl.clientWidth / amountEl.scrollWidth * 0.99, 0.45) : 1;
      if (k < 1) amountEl.style.fontSize = (60 * k).toFixed(2) + 'px';
      num.innerHTML = cur;
    });
    let playedAt = performance.now();
    function playTick() {
      clearTimeout(dashState.tickT);
      if (tick === 0 || reduced()) { num.textContent = numberOnly(amount); return; }
      num.textContent = numberOnly(startVal);
      dashState.tickT = setTimeout(function () { if (num.isConnected) rollDigits(num, numberOnly(startVal), numberOnly(amount), amount < startVal ? 1 : -1, 500); }, BILL_LANDS * 1000);
    }
    // a data change shows the new amount at once, without an animation
    if (fresh) playTick(); else num.textContent = numberOnly(amount);
    dashState.replay = function () {
      if (!num.isConnected || performance.now() - playedAt < 1500) return;
      playedAt = performance.now();
      pay._replay();
      playTick();
    };

    if (income > 0) {
      hero.appendChild(h('<div class="hm-hero-income">' + esc(t('dash_of_income_days_format', money(income), snap.daysRemaining)) + '</div>'));
      const spent = Math.min(ov.monthTotal, income), overspent = ov.monthTotal > income ? ' over' : '';
      const bills = Math.min(Math.max(snap.upcoming, 0), Math.max(income - spent, 0));
      const free = Math.max(snap.after, 0);
      const item = function (sw, title, v) { return '<span class="it"><i class="hm-sw ' + sw + '"></i><span class="l">' + esc(title) + '</span><span class="v">' + esc(compact(v)) + '</span></span>'; };
      let bar = '<div class="hm-meter"><div class="hm-meter-bar">';
      if (spent > 0) bar += '<i class="hm-meter-spent' + overspent + '" style="width:max(' + (spent / income * 100).toFixed(2) + '%,4px)"></i>';
      if (bills > 0) bar += '<i class="hm-dashed" style="width:max(' + (bills / income * 100).toFixed(2) + '%,4px)"></i>';
      bar += '</div><div class="hm-meter-legend">' + item('spent' + overspent, t('dash_legend_spent'), ov.monthTotal) +
        (snap.upcoming > 0 ? item('hm-dashed', t('dash_legend_bills'), snap.upcoming) : '') +
        item('free', t('dash_legend_free'), free) + '</div>' + (mc ? changeLine(mc) : '') + '</div>';
      const meter = h(bar);
      hero.appendChild(meter);
      fit($(meter, '.hm-meter-legend'), null, 0.8);
    } else {
      if (mc) { const l = h(changeLine(mc)); l.classList.add('solo'); hero.appendChild(l); }
      const btn = h('<button class="hm-plain hm-group hm-setincome hm-press">' + '<span class="hm-row-icon s17">' + icon('wallet', 17) + '</span><span class="tx"><b>' + esc(t('set_income_for_budget')) + '</b><small>' + esc(t('dash_set_income_hint')) + '</small></span><span class="hm-chev">' + icon('chevron-right', 13) + '</span></button>');
      btn.addEventListener('click', function () { App.present('monthly-salary', {}, { style: 'sheet' }); });
      hero.appendChild(btn);
    }
    root.appendChild(hero);

    // metric trio: all values step down together (number only), then all switch to compact
    const entries = [];
    if (income > 0) entries.push([t('dash_safe_per_day'), snap.perDay, snap.after <= 0]);
    entries.push([t('dash_daily_average'), hasSpending ? ov.dailyAverage : null, false]);
    entries.push([t('dash_forecast'), hasSpending ? ov.projectedMonthTotal : null, income > 0 && ov.projectedMonthTotal > income]);
    const trioEl = h('<div class="hm-trio">' + entries.map(function (e) {
      return '<div class="hm-trio-item"><small><span>' + esc(e[0]) + '</span></small>' +
        (e[1] == null ? '<span class="hm-da" style="--s:22px"><span class="n">—</span></span>' : displayAmount(e[1], 22, e[2] ? 'hm-red' : '')) + '</div>';
    }).join('') + '</div>');
    root.appendChild(trioEl);
    const oldTrio = dashState.trio;
    dashState.trio = entries.map(function (e) { return e[1]; });
    let rolled = fresh || !oldTrio || oldTrio.length !== entries.length;
    fit(trioEl, null, 1, function () {
      const items = $$(trioEl, '.hm-trio-item'), das = $$(trioEl, '.hm-da');
      const set = function (k, short) { das.forEach(function (d) { d.style.setProperty('--k', k); d.style.fontSize = ''; if (d.dataset.full != null) $(d, '.n').textContent = short ? d.dataset.short : d.dataset.full; }); };
      const natural = function () {
        return items.reduce(function (a, it, i) { return a + (i ? 1 + 12 : 0) + 4 + Math.max($(it, 'small span').offsetWidth, $(it, '.hm-da').offsetWidth); }, 0);
      };
      items.forEach(function (it) { $(it, 'small').style.fontSize = ''; });
      trioEl.classList.remove('short');
      let k = 0;
      for (; k < STEPS.length; k++) { set(STEPS[k], false); if (natural() <= trioEl.clientWidth + 0.5) break; }
      if (k === STEPS.length) {
        set(1, true);
        trioEl.classList.add('short');
        items.forEach(function (it, i) { const d = das[i], room = it.clientWidth - (i ? 12 : 0) - 4; if (d.offsetWidth > room) d.style.setProperty('--k', Math.max(room / d.offsetWidth * 0.98, 0.6)); });
      }
      items.forEach(function (it) {
        const sm = $(it, 'small'), sp = $(sm, 'span');
        if (sp.offsetWidth > sm.clientWidth) sm.style.fontSize = (12 * Math.max(sm.clientWidth / sp.offsetWidth * 0.99, 0.86)).toFixed(2) + 'px';
      });
      if (!rolled) {
        rolled = true;
        das.forEach(function (d, i) {
          const a = oldTrio[i], b = entries[i][1];
          if (a == null || b == null || a === b) return;
          const short = trioEl.classList.contains('short');
          rollDigits($(d, '.n'), short ? compactNumber(a) : numberOnly(a), short ? compactNumber(b) : numberOnly(b), b < a ? 1 : -1, 500);
        });
      }
    });

    const sections = h('<div class="hm-sections"></div>');
    const bills = upcomingBills();
    if (bills.length) sections.appendChild(billsSection(bills));
    if (hasSpending) sections.appendChild(paceSection(ov));
    if (ov.weekdaySampleDays >= 14) {
      const ins = weeklyInsights(ov);
      if (ins.length >= 2) sections.appendChild(weekSection(ins, ov));
    }
    if (hasSpending) { sections.appendChild(categorySection(ov, ctx)); sections.appendChild(spotlightSection(ov)); }
    // hidden when the last six months hold no earlier spending
    if (ov.monthlyHistory.slice(0, -1).some(function (m) { return m.amount > 0; })) sections.appendChild(historySection(ov, hasSpending));
    root.appendChild(sections);

    root.appendChild(entryBar(root));
    fillScroller(root);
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

  /** Bills, Top places and Largest rows: 15/500 title, 12 subtitle, 15/600 full amount. */
  function dataRow(ic, title, sub, amount, rank) {
    return h('<div class="hm-rrow" aria-label="' + esc((rank ? rank + '. ' : '') + title + ', ' + sub + ', ' + full(amount)) + '">' + rowIcon(ic) + '<div class="hm-rrow-main"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div><div class="hm-rrow-amt">' + esc(full(amount)) + '</div></div>');
  }
  /** CardAnswer: a 22/800 amount, a 15/600 unit and a tail in the same display size; shrinks to .6. */
  function cardAnswer(n, tail, cls) {
    return '<div class="hm-answer"><span class="in"><span class="n">' + esc(compactNumber(n)) + '</span>' + (currency() === 'UZS' ? '<span class="u">so\'m</span>' : '') + (tail ? '<span class="t ' + (cls || '') + '">' + esc(tail) + '</span>' : '') + '</span></div>';
  }

  function billsSection(bills) {
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('upcoming_bills'), { action: t('view_all'), onAction: function () { App.tab(2); } }));
    const g = h('<div class="hm-group"></div>');
    bills.slice(0, 3).forEach(function (b, i) {
      if (i) g.appendChild(divider());
      g.appendChild(dataRow(cat(b.categoryId).icon, b.title, dueText(new Date(b.nextDate)), +b.amount || 0));
    });
    wrap.appendChild(g);
    return wrap;
  }

  /* Spending pace: how much more or less than last month, which week it happened in, and what it went to.
     Weeks are days 1-7, 8-14, 15-21 and 22 to the end; this month stands beside the same days of last month. */
  function paceSection(ov) {
    const start = new Date(ov.monthStart), prevStart = addMonths(start, -1), today = ov.daysElapsed;
    const now = ov.monthTotal, last = ov.previousMonthToDateTotal, hasPrev = ov.previousMonthCumulative.length > 0;
    const less = now <= last, prevName = monthName(prevStart, 'long');
    const at = function (list, day) { return day < 1 || !list.length ? 0 : list[Math.min(day, list.length) - 1].amount; };
    const weeks = [[1, 7], [8, 14], [15, 21], [22, ov.daysInMonth]].map(function (w) {
      const isNow = today >= w[0] && today <= w[1];
      return { from: w[0], to: w[1], now: isNow, future: w[0] > today,
        cur: w[0] > today ? 0 : at(ov.monthCumulative, w[1]) - at(ov.monthCumulative, w[0] - 1),
        last: at(ov.previousMonthCumulative, isNow ? today : w[1] === ov.daysInMonth ? 31 : w[1]) - at(ov.previousMonthCumulative, w[0] - 1) };
    });
    const top = Math.max.apply(null, weeks.map(function (w) { return Math.max(w.cur, w.last); }).concat(1));
    const px = function (v) { return v > 0 ? Math.max(v / top * 88, 4).toFixed(1) : 0; };
    // the same day of last month, "November 22"; a shorter month stops at its last day
    const same = addDays(prevStart, Math.min(today, Math.max(ov.previousMonthCumulative.length, 1)) - 1).toLocaleString('en-US', { month: 'long', day: 'numeric' });
    let s = '<div class="hm-group hm-pace">' + cardAnswer(hasPrev ? Math.abs(now - last) : now, hasPrev ? t(less ? 'dash_pace_less' : 'dash_pace_more') : '', less ? 'less' : 'more') +
      '<div class="hm-pace-sub">' + esc(hasPrev ? t('dash_pace_than_format', same, compact(last)) : t('dash_so_far')) + '</div><div class="hm-pw">';
    weeks.forEach(function (w) {
      s += '<div class="hm-pw-week' + (w.now ? ' now' : '') + '"><div class="hm-pw-bars">' +
        (w.future ? '' : '<div class="hm-pw-col"><b>' + esc(compactNumber(w.cur)) + '</b><i class="cur" style="height:' + px(w.cur) + 'px"></i></div>') +
        (hasPrev ? '<div class="hm-pw-col">' + (w.future ? '<b>' + esc(compactNumber(w.last)) + '</b>' : '') + '<i class="last" style="height:' + px(w.last) + 'px"></i></div>' : '') +
        '</div><small>' + esc(w.now ? t('dash_pace_now_format', w.from === today ? today : w.from + '–' + today) : w.from + '–' + w.to) + '</small></div>';
    });
    s += '</div>';
    if (hasPrev) s += '<div class="hm-pw-keys"><span><i class="cur"></i>' + monthName(start, 'long') + '</span><span><i class="last"></i>' + prevName + '</span></div>';
    // what moved it: the categories with the biggest change over the same days
    const diff = {};
    expenses().forEach(function (e) {
      const m = monthStart(e.d).getTime();
      if (e.d <= ov.now && m === start.getTime()) diff[e.categoryId] = (diff[e.categoryId] || 0) + e.amount;
      else if (m === prevStart.getTime() && e.d.getDate() <= today) diff[e.categoryId] = (diff[e.categoryId] || 0) - e.amount;
    });
    const moved = Object.keys(diff).map(function (id) { return { c: cat(id), v: diff[id] }; })
      .filter(function (x) { return x.v !== 0 && Math.abs(x.v) >= Math.max(now, last) * 0.02; }).sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); }).slice(0, 3);
    if (hasPrev && moved.length) s += '<div class="hm-pw-why">' + moved.map(function (x) {
      return '<div><span>' + esc(x.c.name) + '</span><b class="' + (x.v > 0 ? 'more' : 'less') + '">' + (x.v > 0 ? '+' : '\u2212') + esc(compactNumber(Math.abs(x.v))) + '</b></div>';
    }).join('') + '</div>';
    const wrap = h('<section></section>'), card = h(s + '</div>');
    wrap.appendChild(sectionHeader(t('dash_spending_pace')));
    wrap.appendChild(card);
    fitAnswer(card);
    return wrap;
  }
  function fitAnswer(card) {
    const box = $(card, '.hm-answer');
    fit(box, null, 0.6, function () {
      const el = box.firstChild;
      box.style.setProperty('--k', 1);
      if (el.offsetWidth > box.clientWidth) box.style.setProperty('--k', Math.max(box.clientWidth / el.offsetWidth * 0.98, 0.6));
    });
  }

  function weekSection(insights, ov) {
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_week_title')));
    const card = h('<div class="hm-group hm-week" role="group" aria-roledescription="carousel"><div class="hm-week-text"></div></div>');
    const text = $(card, '.hm-week-text');
    insights.forEach(function (ins) {
      const it = h('<div class="hm-week-item"><div class="hm-week-head"><span>' + lead(ins.key, ins.args) + '</span></div><div class="hm-week-cap"><span>' + esc(ins.caption) + '</span></div></div>');
      [['.hm-week-head', 15, 0.8], ['.hm-week-cap', 12, 0.85]].forEach(function (l) {
        fit($(it, l[0]), null, l[2], function (el) {
          el.style.fontSize = '';
          const w = el.firstChild.offsetWidth;
          if (w > el.clientWidth) el.style.fontSize = (l[1] * Math.max(el.clientWidth / w * 0.99, l[2])).toFixed(2) + 'px';
        });
      });
      text.appendChild(it);
    });
    // seven bars; the days the text is about are lit, heights and colors follow the text in the same .35 s
    const bars = h('<div class="hm-week-bars" aria-hidden="true"><div>' + ov.weekdayAverages.map(function (w) { return '<span><i></i><em>' + WEEKDAYS[w.weekday - 1].charAt(0) + '</em></span>'; }).join('') + '</div></div>');
    card.appendChild(bars);
    function setBars(ins) {
      const vals = ov.weekdayAverages.map(function (w) { return ins.cat ? (ov.weekdayCategoryTotals[w.weekday] || {})[ins.cat] || 0 : w.average; });
      const max = Math.max.apply(null, vals.concat(1));
      $$(bars, 'span').forEach(function (sp, i) {
        sp.className = ins.days.indexOf(ov.weekdayAverages[i].weekday) >= 0 ? 'on' : '';
        sp.firstChild.style.height = Math.max(vals[i] / max * 32, 3).toFixed(1) + 'px';
      });
    }
    const dots = h('<div class="hm-week-dots" aria-hidden="true">' + insights.map(function () { return '<i></i>'; }).join('') + '</div>');
    card.appendChild(dots);
    wrap.appendChild(card);
    const items = $$(card, '.hm-week-item'), dotEls = $$(dots, 'i');
    let index = dashState.insight % insights.length;
    items[index].classList.add('on');
    dotEls[index].classList.add('on');
    setBars(insights[index]);
    const speak = function () { card.setAttribute('aria-label', plainLead(insights[index].key, insights[index].args) + '. ' + insights[index].caption + '. ' + t('dash_week_footnote')); };
    speak();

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
      setBars(insights[next]);
      speak();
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
      if (i) g.appendChild(divider());
      const c = cat(it.categoryId), limit = budgets[it.categoryId];
      const progress = limit ? it.amount / limit : (topAmount > 0 ? it.amount / topAmount : 0);
      const over = !!limit && it.amount > limit;
      const caption = limit ? (over ? t('dash_budget_over_format', full(it.amount - limit)) : t('dash_budget_of_format', full(limit))) : '';
      const b = h('<button class="hm-plain hm-rrow hm-press" title="' + esc(t('dash_category_hint')) + '" aria-label="' + esc([c.name, full(it.amount), caption].filter(Boolean).join(', ')) + '">' + rowIcon(c.icon) +
        '<div class="hm-cat-main"><b>' + esc(c.name) + '</b><div class="hm-track"><i class="' + (over ? 'over' : '') + '" style="width:max(' + (Math.min(progress, 1) * 100).toFixed(2) + '%,4px)"></i></div></div>' +
        '<div class="hm-rrow-amt' + (over ? ' hm-red' : '') + '">' + esc(full(it.amount)) + (caption ? '<small class="' + (over ? 'hm-red' : '') + '">' + esc(caption) + '</small>' : '') + '</div></button>');
      b.removeAttribute('title');
      b.addEventListener('click', function () { (ctx.push || App.push)('category-budget', { id: it.categoryId }); });
      g.appendChild(b);
    });
    if (ov.sortedCategories.length > rows.length) {
      const rest = ov.sortedCategories.slice(rows.length).reduce(function (s, x) { return s + x.amount; }, 0);
      g.appendChild(divider());
      g.appendChild(h('<div class="hm-other"><span>' + esc(t('other_categories')) + '</span><span class="hm-num">' + esc(full(rest)) + '</span></div>'));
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
      const places = dashState.spotlight === 'places';
      (places ? ov.topTitles : ov.largest).forEach(function (it, i) {
        if (i) list.appendChild(divider());
        const c = cat(it.categoryId);
        list.appendChild(dataRow(c.icon, it.title, places ? plural(it.count, 'time', 'times') : c.name + ' · ' + it.d.toLocaleString('en-US', { month: 'short', day: 'numeric' }), it.amount, i + 1));
      });
    }
    segWrap.appendChild(segmented([{ label: t('dash_top_places'), value: 'places' }, { label: t('dash_largest'), value: 'largest' }], dashState.spotlight, function (v) {
      const before = g.offsetHeight;
      dashState.spotlight = v;
      fill();
      if (!reduced()) {
        // .snappy: rows cross-fade while the card and the sections below move to the new height
        const after = g.offsetHeight, o = { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' };
        g.animate([{ height: before + 'px' }, { height: after + 'px' }], o);
        list.animate([{ opacity: 0 }, { opacity: 1 }], o);
      }
    }));
    g.appendChild(segWrap);
    g.appendChild(list);
    fill();
    wrap.appendChild(g);
    return wrap;
  }

  function historySection(ov, hasSpending) {
    // starts at the first month with data
    const hist = ov.monthlyHistory.slice(ov.monthlyHistory.findIndex(function (m) { return m.amount > 0; }));
    const prevNZ = hist.slice(0, -1).map(function (m) { return m.amount; }).filter(function (a) { return a > 0; });
    const average = prevNZ.length ? prevNZ.reduce(function (a, b) { return a + b; }, 0) / prevNZ.length : 0;
    const n = hist.length, now = hist[n - 1].amount;
    const forecast = Math.max(ov.projectedMonthTotal, now);
    const showF = hasSpending && compactNumber(forecast) !== compactNumber(now);
    const scale = Math.max(Math.max.apply(null, hist.map(function (m) { return m.amount; })), showF ? forecast : 0, average, 1);
    const curName = monthName(hist[n - 1].month);
    const usualNote = average > 0 ? t('dash_month_usual_format', compact(average)) : '';
    const tail = t(showF ? 'dash_month_by_end_format' : 'dash_month_in_format', curName);
    const note = showF ? t('dash_month_pace_note') : usualNote;
    const wrap = h('<section></section>');
    wrap.appendChild(sectionHeader(t('dash_last_six_months')));
    const g = h('<div class="hm-group hm-six" aria-label="' + esc([compact(showF ? forecast : now) + ' ' + tail, note, showF ? usualNote : ''].concat(hist.map(function (m) { return monthName(m.month) + ': ' + full(m.amount); })).filter(Boolean).join('. ')) + '">' +
      cardAnswer(showF ? forecast : now, tail) + (note ? '<div class="hm-pace-sub">' + esc(note) + '</div>' : '') + '</div>');
    fitAnswer(g);
    // MonthStreet: every month is a building, all on one scale: a lit floor is money spent, a dark floor is
    // still to come. 118 plot + 22 names + 24 amounts; 62 on the right for "usual" and "so far".
    const H = 118, NAMES = 22, GUT = 62, GAP = 12;
    const hOf = function (v) { return v > 0 ? Math.round(Math.max(v / scale * H, 5)) : 2; };
    const plot = h('<div class="hm-six-plot"></div>');
    function draw() {
      const W = plot.clientWidth;
      if (!W || plot._w === W) return;
      plot._w = W;
      const street = W - 16 - GUT, bw = Math.min(64, Math.floor((street - GAP * (n - 1)) / n));
      const cols = Math.max(Math.floor((bw - 6) / 10), 0), x0 = (bw - (cols * 10 - 4)) / 2;
      const nowH = hOf(now), avgH = hOf(average);
      let out = '<i class="ground"></i>';
      if (average > 0) {
        // the usual month across the street, with a gap where it would cross an amount
        let x = 0, d = '';
        const to = function (end) { if (end - x > 2) d += 'M' + x.toFixed(1) + ' .75H' + end.toFixed(1); };
        hist.forEach(function (m, i) {
          const top = hOf(i === n - 1 && showF ? forecast : m.amount);
          if (!(avgH > top + 1 && avgH < top + 24)) return;
          const bx = i * (bw + GAP), room = Math.max(0, (40 - bw) / 2);
          to(bx - room);
          x = Math.max(x, bx + bw + room);
        });
        to(street);
        out += '<svg class="avg" width="' + street + '" height="1.5" style="bottom:' + (NAMES + avgH) + 'px"><path d="' + d + '"/></svg>';
      }
      hist.forEach(function (m, i) {
        const isNow = i === n - 1, total = isNow && showF ? forecast : m.amount, tall = hOf(total), lit = hOf(m.amount);
        let off = '', on = '';
        for (let y = tall - 12; y >= 5; y -= 11) for (let c = 0; c < cols; c++) {
          const r = '<rect x="' + (x0 + c * 10).toFixed(1) + '" y="' + y + '" width="6" height="7" rx="1"/>';
          off += r;
          if (tall - y - 3.5 <= lit) on += r;
        }
        const dim = '" width="' + bw + '" height="' + tall + '" viewBox="0 0 ' + bw + ' ' + tall + '">';
        out += '<div class="hm-six-col' + (isNow ? ' now' : '') + '" style="left:' + (16 + i * (bw + GAP)) + 'px;width:' + bw + 'px"><b>' + esc(compactNumber(total)) + '</b>' +
          '<div class="house" style="height:' + tall + 'px"><svg class="off' + dim + off + '</svg><div class="light" style="transition-delay:' + (0.1 + i * 0.08).toFixed(2) + 's"><svg class="on' + dim + on + '</svg></div><i class="roof"></i></div>' +
          '<small>' + esc(monthName(m.month, 'short')) + '</small></div>';
      });
      // "so far" and "usual" beside the street, moved apart when their heights are close
      const close = showF && average > 0 && Math.abs(nowH - avgH) < 26;
      const mark = function (cls, title, v, y, shift) {
        return '<div class="hm-six-mark ' + cls + '" style="left:' + (16 + street + 8) + 'px;bottom:' + (NAMES + y - Math.min(shift, y - 2)) + 'px">' + esc(title) + '<br>' + esc(compactNumber(v)) + '</div>';
      };
      if (average > 0) out += mark('usual', t('dash_month_usual'), average, avgH, close ? (nowH >= avgH ? 26 : 0) : 13);
      if (showF) out += mark('spent', t('dash_month_so_far'), now, nowH, close ? (nowH >= avgH ? 0 : 26) : 13);
      plot.innerHTML = out;
    }
    fit(plot, null, 1, draw);
    g.appendChild(plot);
    wrap.appendChild(g);
    // windows light up from the ground the first time the card is seen after the Dashboard appears
    if (reduced() || dashState.monthsShown) plot.classList.add('on');
    else whenVisible(plot, function () { dashState.monthsShown = true; plot.classList.add('on'); });
    return wrap;
  }

  // ---------- entry bar + inline voice ----------
  // ExpenseEntryBar (compact): the Add pill is off while the voice runs; the mic is the one stop control and
  // shows a spinner while the expense is prepared. Nothing slides in at the top: the voice card appears only
  // when it needs an answer, a short notice as a pill (see voiceNotice).
  function entryBar(root) {
    const bar = h('<div class="hm-entry"><button class="hm-plain hm-add hm-press">' + icon('plus', 16) + '<span>' + esc(t('add_expense')) + '</span></button><button class="hm-plain hm-mic"></button></div>');
    const add = $(bar, '.hm-add'), mic = $(bar, '.hm-mic');
    add.addEventListener('click', function () { App.present('add-expense', {}, { style: 'cover' }); });
    function setMic(state) {
      voice.state = state;
      add.disabled = state !== 'idle';
      mic.disabled = state === 'proc';
      mic.classList.toggle('rec', state === 'rec');
      mic.innerHTML = state === 'rec' ? '<i class="hm-stop-sq"></i>' : state === 'proc' ? '<span class="hm-spin">' + spinner() + '</span>' : icon('mic-fill', 20);
      mic.setAttribute('aria-label', state === 'rec' ? 'Stop recording' : state === 'proc' ? 'Preparing expense' : 'Add expense by voice');
    }
    function stop() {
      setMic('proc');
      clearTimeout(voice.timer);
      voice.timer = setTimeout(function () {
        setMic('idle');
        if (!bar.isConnected || parked(bar)) return;
        // "for bus i spend 2500 today" (the app's own UI-test phrase)
        const draft = { title: 'Bus', amount: 2500, date: new Date(), categoryId: (categories().find(function (c) { return /transport|taxi|bus/i.test(c.name); }) || categories()[0] || {}).id };
        if (hasScreen('voice-result')) App.present('voice-result', { items: [draft] }, { style: 'cover' });
        else App.present('add-expense', {}, { style: 'cover' });
      }, 1400);
    }
    mic.addEventListener('click', function () { if (voice.state === 'idle') { closeNotice(root); setMic('rec'); } else if (voice.state === 'rec') stop(); });
    // leaving the tab or opening a page cancels the voice input (Swift: onDisappear)
    voice.cancel = function () { clearTimeout(voice.timer); if (voice.state !== 'idle') setMic('idle'); closeNotice(root); };
    clearTimeout(voice.timer);
    setMic('idle');
    return bar;
  }
  /** System ProgressView: eight fading spokes. */
  function spinner() {
    let s = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">';
    for (let i = 0; i < 8; i++) s += '<line x1="10" y1="1.6" x2="10" y2="6" transform="rotate(' + i * 45 + ' 10 10)" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="' + (0.25 + i * 0.1).toFixed(2) + '"/>';
    return s + '</svg>';
  }
  function voiceHost(root) { const pg = root.closest('.page'); return pg || root; }
  function closeNotice(root) {
    const el = voiceHost(root).querySelector('.hm-notice, .hm-voice');
    if (!el || el._gone) return;
    el._gone = true;
    clearTimeout(el._t);
    el.classList.add('out');
    const month = $(root, '.hm-month'); if (month) month.classList.remove('covered');
    setTimeout(function () { el.remove(); }, 250);
  }
  /** InlineVoiceNoticePill: "No expense found. Try again.", gone after 3 s or on tap.
      InlineVoiceExpenseStatus (error): "Try once more" with a text and a Try again button.
      Demo: HomeScreens.voice('notice') and HomeScreens.voice('error'). */
  function showVoice(kind) {
    const root = document.querySelector('.phone .hm-dash');
    if (!root) return;
    closeNotice(root);
    const host = voiceHost(root), top = parseFloat(getComputedStyle(host.querySelector('.scroller') || host).paddingTop) || 0;
    let el;
    if (kind === 'error') {
      el = h('<div class="hm-voice" role="status"><div class="hd"><div class="hm-wave"><i></i><i></i><i></i><i></i><i></i></div><b>Try once more</b><button class="hm-plain x" aria-label="Cancel voice entry">' + icon('xmark', 13) + '</button></div>' +
        '<div class="bd"><p>Couldn\'t prepare this expense. Try again.</p><button class="hm-plain retry">Try again</button></div></div>');
      $(el, '.x').addEventListener('click', function () { closeNotice(root); });
      $(el, '.retry').addEventListener('click', function () { closeNotice(root); });
    } else {
      el = h('<div class="hm-notice" role="status">No expense found. Try again.</div>');
      el.addEventListener('click', function () { closeNotice(root); });
      el._t = setTimeout(function () { closeNotice(root); }, 3000);
    }
    el.style.top = (top + (kind === 'error' ? 8 : 10)) + 'px';
    const month = $(root, '.hm-month'); if (month) month.classList.add('covered');
    host.appendChild(el);
  }

  // =====================================================================
  // Budget Goals (BudgetSettingsView)
  // =====================================================================
  const GOALS_KEY = 'cenzio-mockup-goals';
  function goals() { const v = (Store.state.settings || {}).spendingGoals; return Array.isArray(v) ? v.map(function (g) { return Object.assign({}, g, { targetAmount: g.targetAmount || g.target || 0 }); }) : []; }
  /** Goals carry both `target` (settings worker / Swift name) and `targetAmount`. */
  function saveGoals(list) { Store.setSetting('spendingGoals', list.map(function (g) { const v = +g.targetAmount || +g.target || 0; return Object.assign({}, g, { target: v, targetAmount: v }); })); }
  /** Counts from the day the goal was made (older goals: from the first expense) through its deadline day. */
  function goalProgress(g) {
    const from = g.createdAt ? sod(new Date(g.createdAt)) : null;
    const p = String(g.deadline || '').slice(0, 10).split('-'), end = p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2] + 1) : null;
    const spent = sum(expenses().filter(function (e) { return e.categoryId === g.categoryId && (!from || e.d >= from) && (!end || e.d < end); }));
    const share = g.targetAmount > 0 ? spent / g.targetAmount : 0;
    return { current: spent, share: share, progress: Math.min(share, 1), done: spent >= g.targetAmount };
  }
  function monthSpendBy() {
    const ms = monthStart(new Date()), out = {};
    expenses().forEach(function (e) { if (e.d >= ms) out[e.categoryId] = (out[e.categoryId] || 0) + e.amount; });
    return out;
  }
  /** BudgetGoalStatus.evaluate: over > near (80%) > ahead (10 points ahead of the month) > on track. */
  const AHEAD_MARGIN = 0.1;
  function status(spent, limit, frac) {
    if (!(limit > 0)) return 'none';
    if (frac == null) frac = monthPace().frac;
    if (spent > limit) return 'over';
    if (spent >= limit * 0.8) return 'near';
    if (spent / limit > frac + AHEAD_MARGIN + 1e-9) return 'ahead';
    return 'on-track';
  }
  // text = the status color of pills and dots; bars are accent, red only when over
  const STATUS = {
    'on-track': { title: 'budget_status_on_track', text: 'var(--status-green)', rank: 3 },
    ahead: { title: 'budget_status_ahead_of_pace', text: 'var(--status-orange)', rank: 2 },
    near: { title: 'near_limit', text: 'var(--status-orange)', rank: 1 },
    over: { title: 'over_budget', text: 'var(--status-red)', rank: 0 },
    none: { title: 'budget_status_no_limit', text: '#8E8E93', rank: 4 }
  };
  /** A category's color: the preset name the app stores (systemOrange, ...) or an old hex value. */
  function colorOf(c) { const v = String(c.color || 'systemGray'); return v[0] === '#' ? v : 'var(--' + v + ')'; }
  function barTint(st) { return st === 'over' ? 'var(--status-red)' : 'var(--accent)'; }
  function pill(st) { return '<span class="hm-pill" style="--c:' + STATUS[st].text + '"><i></i>' + esc(t(STATUS[st].title)) + '</span>'; }
  /** Today counts as a full day, for the days left, the today mark and "Ahead of pace". */
  function monthPace() {
    const now = new Date(), total = dim(now), today = now.getDate();
    return { daysLeft: Math.max(1, total - today + 1), frac: Math.min(today / total, 1) };
  }
  function paceBar(progress, tint, frac, key) {
    return '<div class="hm-pacebar"><div class="hm-pacebar-track"><i class="hm-pacebar-fill" data-bar="' + esc(key) + '" style="width:' + (progress > 0 ? 'max(8px,' + (Math.min(progress, 1) * 100).toFixed(2) + '%)' : '0px') + ';background:' + tint + '"></i></div><i class="hm-pacebar-today" style="left:clamp(0px, calc(' + (frac * 100).toFixed(2) + '% - 1px), calc(100% - 2px))"></i></div>';
  }
  /** BudgetProgressBar. */
  function progressBar(progress, tint, height, key) {
    return '<div class="hm-bar" style="height:' + height + 'px"><i data-bar="' + esc(key) + '" style="width:' + (progress > 0 ? 'max(' + height + 'px,' + (Math.min(progress, 1) * 100).toFixed(2) + '%)' : '0px') + ';background:' + tint + '"></i></div>';
  }
  const barMem = {};
  /** Bars move from their last width to the new one in .25 s (.easeOut), they never grow in on appear. */
  function tweenBars(root) {
    $$(root, '[data-bar]').forEach(function (el) {
      const k = el.dataset.bar, to = el.style.width, from = barMem[k];
      barMem[k] = to;
      if (from == null || from === to || reduced() || !el.animate) return;
      el.animate([{ width: from }, { width: to }], { duration: 250, easing: 'ease-out' });
    });
  }
  function split(spent, limit, label) {
    return '<div class="hm-split"><div><small>' + esc(t('budget_label_spent')) + '</small>' + displayAmount(spent, 20) + '</div><div><small>' + esc(label) + '</small>' + displayAmount(limit, 20) + '</div></div>';
  }
  /** Category tile: neutral fill + fg glyph, like the dashboard rows (category colors never carry status). */
  function catIcon(c) { return '<span class="hm-cat-icon">' + icon(c.icon, 18) + '</span>'; }
  /** Section heading: Big Shoulders 600, 21, at the card's edge, 32 high, with a 12/600 detail. */
  function h3(title, detail) { return '<div class="hm-h3"><h3>' + esc(title) + '</h3>' + (detail ? '<small>' + esc(detail) + '</small>' : '') + '</div>'; }
  /** NightEmptyState in an 18 pt card. */
  function emptyState(title, message, actionTitle, onAction) {
    const el = h('<div class="hm-card r18 hm-empty"><div class="ttl">' + esc(title) + '</div><div class="msg">' + esc(message) + '</div>' + (actionTitle ? '<button class="btn-compact">' + esc(actionTitle) + '</button>' : '') + '</div>');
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
    const push = function (id, p) { (ctx && ctx.push ? ctx.push : App.push)(id, p); };

    // overview: the amount says which base it uses ("left in budgets", not the income)
    let ovh = '<div class="hm-card hm-pad20">';
    if (totalBudget > 0) {
      const st = status(spentActive, totalBudget, pace.frac), remaining = totalBudget - spentActive, progress = spentActive / totalBudget;
      ovh += '<div class="hm-ov-top"><span class="hm-ov-label">' + esc(t(remaining < 0 ? 'budget_over_in_budgets' : 'budget_left_in_budgets')) + '</span>' + pill(st) + '</div>' +
        '<div class="hm-amt">' + displayAmount(Math.abs(remaining), 40, remaining < 0 ? 'hm-red' : '') +
        '<div class="hm-ov-sub">' + esc(t('budget_total_used_percent', Math.round(progress * 100))) + ' · ' + esc(daysLeftText(pace.daysLeft)) + '</div></div>';
      ovh += paceBar(progress, barTint(st), pace.frac, 'all');
      ovh += split(spentActive, totalBudget, t('budget_label_budget'));
      if (remaining > 0) ovh += '<div class="hm-foot">' + esc(t('budget_daily_allowance', money(remaining / pace.daysLeft))) + '</div>';
    } else {
      ovh += '<div class="hm-ov-top"><span class="hm-ov-label">' + esc(monthName(new Date()) + ' ' + new Date().getFullYear()) + '</span></div>' +
        '<b class="hm-nolimit">' + esc(t('budget_no_limits_title')) + '</b><div class="hm-foot">' + esc(t('budget_no_limits_message')) + '</div>';
    }
    page.appendChild(h(ovh + '</div>'));

    // categories: over > near > ahead > on track, each in the user's own order
    const catSec = h('<div class="hm-stack10">' + h3(t('budget_category_section'), cats.length ? t('budget_set_count', active.length, cats.length) : '') + '</div>');
    if (!cats.length) catSec.appendChild(emptyState(t('budget_no_categories_title'), t('budget_no_categories_message')));
    const limited = active.map(function (c, i) {
      const spent = by[c.id] || 0, limit = +c.budget;
      return { c: c, i: i, spent: spent, limit: limit, st: status(spent, limit, pace.frac) };
    }).sort(function (x, y) { return STATUS[x.st].rank - STATUS[y.st].rank || x.i - y.i; });
    const unlimited = cats.filter(function (c) { return !(+c.budget > 0); }).map(function (c) { return { c: c, spent: by[c.id] || 0, limit: 0 }; });
    function group(list) {
      const g = h('<div class="hm-card"></div>');
      list.forEach(function (it, i) {
        if (i) g.appendChild(divider());
        const c = it.c, spent = it.spent, limit = it.limit;
        let inner;
        if (limit > 0) {
          const left = limit - spent, isOver = left < 0, prog = spent / limit;
          inner = '<div class="hm-bline-main"><div class="hm-bline-top"><b>' + esc(c.name) + '</b><span class="hm-bline-left' + (isOver ? ' hm-red' : '') + '">' + esc(t(isOver ? 'budget_row_over' : 'budget_row_left', full(Math.abs(left)))) + '</span></div>' +
            progressBar(prog, isOver ? 'var(--status-red)' : 'var(--accent)', 6, 'c-' + c.id) +
            '<div class="hm-bline-bot"><span>' + esc(t('budget_row_spent_of', numberOnly(spent), full(limit))) + '</span><span class="hm-bline-pct"' + (it.st === 'on-track' ? '' : ' style="color:' + STATUS[it.st].text + '"') + '>' + Math.round(prog * 100) + '%</span></div></div>';
        } else {
          inner = '<div class="hm-bline-un"><div><b>' + esc(c.name) + '</b><small>' + esc(spent > 0 ? t('budget_row_spent_this_month', money(spent)) : t('budget_row_nothing_spent')) + '</small></div><span class="hm-setlimit">' + esc(t('budget_set_limit')) + '</span></div>';
        }
        const b = h('<button class="hm-plain hm-bline hm-press' + (limit > 0 ? '' : ' unl') + '">' + catIcon(c) + inner + '<span class="hm-tert">' + icon('chevron-right', 13) + '</span></button>');
        b.addEventListener('click', function () { push('category-budget', { id: c.id }); });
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
    const goalSec = h('<div class="hm-stack12"><div class="hm-goal-head">' + h3(t('budget_goals_section'), list.length ? String(list.length) : '') +
      (list.length ? '<button class="hm-plain hm-circle-btn hm-press" aria-label="' + esc(t('budget_add_goal')) + '">' + icon('plus', 20) + '</button>' : '') + '</div></div>');
    const openAdd = function () {
      App.present('add-spending-goal', {}, { style: 'sheet', detents: ['medium', 'large'] }).then(function (r) {
        // a goal already reached on save is announced once the sheet has closed
        if (r && r.completed) App.alert({ title: 'Goal completed', message: 'You reached your goal: ' + r.completed, actions: [{ label: t('ok'), style: 'default' }] });
      });
    };
    if (list.length) $(goalSec, '.hm-circle-btn').addEventListener('click', openAdd);
    if (!list.length) goalSec.appendChild(emptyState(t('budget_no_goals_title'), t('budget_no_goals_message'), t('budget_add_goal'), openAdd));
    else {
      const g = h('<div class="hm-card r18"></div>');
      list.forEach(function (goal, i) {
        if (i) g.appendChild(divider());
        const c = cat(goal.categoryId), p = goalProgress(goal);
        const row = h('<div class="hm-goal">' + catIcon(c) + '<div class="hm-goal-main"><b class="hm-goal-title">' + esc(goal.title) + '</b>' +
          '<div class="hm-goal-bot"><span>' + esc(t('budget_row_spent_of', money(p.current), money(goal.targetAmount))) + '</span><span>' + Math.round(p.share * 100) + '%</span></div>' +
          progressBar(p.progress, p.done ? 'var(--status-green)' : 'var(--accent)', 4, 'g-' + goal.id) + '</div>' +
          '<button class="hm-plain hm-goal-del" aria-label="Delete ' + esc(goal.title) + '">' + icon('trash', 17) + '</button></div>');
        $(row, '.hm-goal-del').addEventListener('click', function () {
          saveGoals(goals().filter(function (x) { return x.id !== goal.id; }));
          if (ctx.rerender) ctx.rerender();
        });
        g.appendChild(row);
      });
      goalSec.appendChild(g);
    }
    page.appendChild(goalSec);
    return root;
  }

  /** System Menu (pull-down) under a button, right-aligned with it. */
  function openMenu(anchor, items) {
    const phone = anchor.closest('.phone') || document.querySelector('.phone');
    const pr = phone.getBoundingClientRect(), ar = anchor.getBoundingClientRect(), k = pr.width / (phone.offsetWidth || pr.width) || 1;
    const scrim = h('<div class="hm-menu-scrim"></div>'), m = h('<div class="hm-menu-pop" role="menu"></div>');
    let gone = false;
    const close = function () { if (gone) return; gone = true; scrim.remove(); m.classList.add('out'); setTimeout(function () { m.remove(); }, 180); };
    items.forEach(function (it) {
      const b = h('<button role="menuitem"' + (it.disabled ? ' disabled' : '') + (it.destructive ? ' class="destr"' : '') + '><span>' + esc(it.label) + '</span>' + (it.icon ? icon(it.icon, 18) : '') + '</button>');
      b.addEventListener('click', function () { close(); setTimeout(it.onTap, 60); });
      m.appendChild(b);
    });
    scrim.addEventListener('click', close);
    phone.appendChild(scrim); phone.appendChild(m);
    m.style.top = Math.min((ar.bottom - pr.top) / k + 4, phone.offsetHeight - m.offsetHeight - 34) + 'px';
    m.style.right = Math.max((pr.right - ar.right) / k, 12) + 'px';
  }
  function budgetSettingsNavRight(params, ctx) {
    // two toolbar items share one glass capsule; plain "i" and "…" symbols, 18/600
    const wrap = h('<div class="hm-navpair"><button class="hm-plain" aria-label="' + esc(t('budget_info_title')) + '">' + icon('info', 19) + '</button><button class="hm-plain" aria-label="' + esc(t('budget_more_actions')) + '">' + icon('ellipsis', 21) + '</button></div>');
    wrap.children[0].addEventListener('click', function () { (ctx && ctx.push ? ctx.push : App.push)('budget-info', {}); });
    wrap.children[1].addEventListener('click', function () {
      openMenu(wrap.children[1], [
        { label: t('budget_suggest_title'), icon: 'sparkles', disabled: (S().expenses || []).length < 10, onTap: suggestBudgets },
        { label: t('budget_reset_row_title'), icon: 'arrow-ccw', destructive: true, onTap: function () {
          App.alert({ title: t('budget_reset_title'), message: t('budget_reset_message'), actions: [
            { label: t('cancel'), style: 'cancel' },
            { label: t('reset'), style: 'destructive', onTap: function () { categories().forEach(function (c) { if (+c.budget > 0) Store.updateCategory(c.id, { budget: 0 }); }); } }
          ] });
        } }
      ]);
    });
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

    // hero: this month's state, read only
    const st = status(spent, limit, pace.frac), remaining = limit - spent;
    let hero = '<div class="hm-card hm-pad20"><div class="hm-ov-top g12">' + catIcon(c) + '<b class="hm-hero-month">' + esc(monthName(new Date())) + '</b>' + (st !== 'none' ? pill(st) : '') + '</div>';
    if (limit > 0) {
      hero += '<div class="hm-amt"><small>' + esc(t(remaining < 0 ? 'budget_row_over_label' : 'budget_row_left_label')) + '</small>' + displayAmount(Math.abs(remaining), 40, remaining < 0 ? 'hm-red' : '') + '</div>';
      hero += paceBar(spent / limit, barTint(st), pace.frac, 'd-' + id);
      hero += split(spent, limit, t('budget_label_limit'));
      if (remaining > 0) hero += '<div class="hm-foot">' + esc('About ' + money(remaining / pace.daysLeft) + ' a day for the next ' + plural(pace.daysLeft, 'day', 'days') + '.') + '</div>';
    } else {
      hero += '<div class="hm-amt">' + displayAmount(spent, 40) + '</div><div class="hm-foot">' + esc(t('budget_detail_no_limit')) + '</div>';
    }
    page.appendChild(h(hero + '</div>'));

    // limit card: the limit with an Edit capsule; the editor slides open below, inside the card
    const past = totals.slice(0, -1).map(function (x) { return x.total; });
    const last3 = past.slice(-3).filter(function (x) { return x > 0; });
    const average = last3.length ? Math.round(last3.reduce(function (a, b) { return a + b; }, 0) / last3.length) : 0;
    const lastMonth = past[past.length - 1] || 0;
    const chip = function (key, v) { return '<button class="hm-plain hm-sug hm-press" data-v="' + v + '">' + esc(t(key, money(v))) + '</button>'; };
    const card = h('<div class="hm-card hm-limit"><div class="hm-limit-top"><div class="tx"><small>' + esc(t('budget_monthly_limit')) + '</small>' + (limit > 0 ? displayAmount(limit, 24) : '<b>' + esc(t('budget_no_limit_value')) + '</b>') + '</div>' +
      '<button class="hm-plain hm-cap-btn hm-press edit">' + esc(t(limit > 0 ? 'edit' : 'budget_set_limit')) + '</button></div>' +
      '<div class="hm-editor-clip"><div><div class="hm-editor">' +
      '<label class="hm-input-wrap"><input inputmode="decimal" placeholder="0" aria-label="' + esc(t('budget_monthly_limit')) + '"><span>' + esc(currency()) + '</span></label>' +
      ((average > 0 || lastMonth > 0) ? '<div class="hm-chips">' + (average > 0 ? chip('budget_suggest_average', average) : '') + (lastMonth > 0 ? chip('budget_suggest_last_month', lastMonth) : '') + '</div>' : '') +
      '<div class="hm-two"><button class="hm-plain hm-press cancel">' + esc(t('cancel')) + '</button><button class="hm-plain hm-press save">' + esc(t('save')) + '</button></div>' +
      (limit > 0 ? '<button class="hm-plain hm-destr hm-press remove">' + esc(t('budget_remove_limit')) + '</button>' : '') +
      '</div></div></div></div>');
    page.appendChild(card);
    // the chips share one line; their text shrinks (to .8) when it is too long
    const chips = $(card, '.hm-chips');
    if (chips) fit(chips, null, 0.8, function () {
      const bs = $$(chips, 'button');
      bs.forEach(function (b) { b.style.fontSize = ''; });
      const pad = 24 * bs.length, room = chips.clientWidth - 8 * (bs.length - 1) - pad;
      const need = bs.reduce(function (s, b) { return s + b.scrollWidth - 24; }, 0);
      if (need > room) bs.forEach(function (b) { b.style.fontSize = (13 * Math.max(room / need * 0.99, 0.8)).toFixed(2) + 'px'; });
    });
    const input = $(card, 'input'), saveB = $(card, '.save'), clip = $(card, '.hm-editor-clip'), editB = $(card, '.edit');
    // AmountInputFormatter: grouped digits, at most 12 before and 2 after the point
    function fmtInput(v) {
      const m = String(v).replace(/[^\d.]/g, '').split('.'), a = m[0].replace(/^0+(?=\d)/, '').slice(0, 12);
      if (!a && m.length < 2) return '';
      return (a || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m.length > 1 ? '.' + m[1].slice(0, 2) : '');
    }
    function parsed() { return +String(input.value).replace(/[^\d.]/g, '') || 0; }
    function syncSave() { saveB.disabled = parsed() <= 0; }
    function put(v) { input.value = fmtInput(v); ds.draft = input.value; syncSave(); }
    input.value = ds.draft;
    syncSave();
    if (ds.editing) { clip.classList.add('open'); editB.style.display = 'none'; }
    input.addEventListener('input', function () { put(input.value); });
    $$(card, '.hm-sug').forEach(function (b) { b.addEventListener('click', function () { put(b.dataset.v); }); });
    editB.addEventListener('click', function () {
      ds.editing = true;
      put(limit > 0 ? String(limit) : '');
      editB.style.display = 'none';
      clip.classList.add('open');
      setTimeout(function () { input.focus(); }, 30);
    });
    const close = function () { ds.editing = false; input.blur(); clip.classList.remove('open'); editB.style.display = ''; };
    /** Save and Remove: the editor closes in .2 s while the new state comes in. */
    const commit = function (v) { close(); Store.updateCategory(id, { budget: v }); if (ctx.rerender) ctx.rerender(); };
    $(card, '.cancel').addEventListener('click', close);
    saveB.addEventListener('click', function () { const v = parsed(); if (v > 0) commit(v); });
    const rm = $(card, '.remove');
    if (rm) rm.addEventListener('click', function () { commit(0); });

    // history chart: past months quiet, this month accent, red only when over the limit; no y axis
    const nz = totals.map(function (x) { return x.total; }).filter(function (x) { return x > 0; });
    const havg = nz.length ? nz.reduce(function (a, b) { return a + b; }, 0) / nz.length : 0;
    const hs = h('<div class="hm-stack10">' + h3(t('budget_last_six_months'), havg > 0 ? t('budget_average_short', money(havg)) : '') + '</div>');
    // Swift Charts fits its domain to the data and rounds the top to a nice step
    const W = 329, H = 150, plotH = 132;
    const maxV = niceMax(Math.max(Math.max.apply(null, totals.map(function (x) { return x.total; })), limit));
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('budget_last_six_months')) + '">';
    const slot = W / 6, bwid = slot * 0.6;
    totals.forEach(function (x, i) {
      const isCur = i === 5, isOver = limit > 0 && x.total > limit;
      const bh = x.total / maxV * plotH;
      svg += '<rect x="' + (i * slot + (slot - bwid) / 2).toFixed(1) + '" y="' + (plotH - bh).toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(bh, 0).toFixed(1) + '" rx="' + Math.min(5, bh / 2).toFixed(1) + '" fill="' + (isOver ? 'var(--status-red)' : isCur ? 'var(--accent)' : 'var(--hm-tert)') + '"/>';
      svg += '<text x="' + (i * slot + slot / 2).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" font-size="10" fill="var(--fg-2)">' + esc(monthName(x.month, 'short')) + '</text>';
    });
    let limitLabel = '';
    if (limit > 0) {
      const ly = plotH - limit / maxV * plotH;
      svg += '<line x1="0" x2="' + W + '" y1="' + ly.toFixed(1) + '" y2="' + ly.toFixed(1) + '" stroke="var(--fg-2)" stroke-width="1.5" stroke-dasharray="4 4"/>';
      limitLabel = '<span class="hm-limit-label" style="bottom:' + ((H - ly) / H * 100).toFixed(2) + '%">' + esc(t('budget_limit_short', money(limit))) + '</span>';
    }
    hs.appendChild(h('<div class="hm-card hm-chart-card"><div style="position:relative">' + svg + '</svg>' + limitLabel + '</div></div>'));
    page.appendChild(hs);

    // this month's expenses (ExpenseRowView)
    const es = h('<div class="hm-stack10">' + h3(t('budget_this_month'), list.length ? plural(list.length, 'expense', 'expenses') : '') + '</div>');
    if (!list.length) es.appendChild(h('<div class="hm-card hm-nospend">' + esc(t('budget_row_nothing_spent')) + '</div>'));
    else {
      const g = h('<div class="hm-card" style="overflow:hidden"></div>');
      (ds.all ? list : list.slice(0, 5)).forEach(function (e, i) {
        if (i) { const dv = divider(); dv.style.marginLeft = '62px'; g.appendChild(dv); }
        const timed = e.d.getHours() || e.d.getMinutes();
        g.appendChild(h('<div class="hm-erow">' + catIcon(c) + '<div class="hm-erow-main"><b>' + esc(String(e.title || '').trim() || 'Untitled') + '</b><small>' + esc(c.name + (timed ? ' · ' + e.d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '')) + '</small></div><div class="hm-erow-amt">' + esc(money(e.amount)) + '</div></div>'));
      });
      if (list.length > 5) {
        const b = h('<button class="hm-plain hm-showall hm-press">' + esc(ds.all ? t('budget_show_less') : t('budget_show_all', list.length)) + '</button>');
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
    const span = 1.2; // the meter runs to 120% so the over-budget zone has room
    const at = function (v) { return (v / span * 100).toFixed(3) + '%'; };
    function sec(title, body) { const s = h('<section class="hm-info-sec"><h4>' + esc(title) + '</h4></section>'); s.appendChild(body); return s; }
    const states = h('<div class="hm-group"><div class="hm-info-meter"><div class="hm-info-meter-bar"><div><b style="width:' + at(0.8) + ';background:var(--accent)"></b><b style="width:' + at(0.2) + ';background:var(--accent);opacity:.45"></b><b style="flex:1;background:var(--status-red)"></b></div>' +
      '<i style="left:calc(' + at(0.8) + ' - 1px)"></i><i style="left:calc(' + at(1) + ' - 1px)"></i></div>' +
      '<div class="hm-info-meter-labels"><span style="left:0">0%</span><span style="left:' + at(0.8) + '">80%</span><span style="left:' + at(1) + '">100%</span></div></div>' +
      [['on-track', 'budget_info_state_on_track'], ['ahead', 'budget_info_state_ahead'], ['near', 'budget_info_state_near'], ['over', 'budget_info_state_over']].map(function (s, i) {
        return '<div class="hm-thin" style="margin-left:' + (i ? 36 : 0) + 'px"></div><div class="hm-state"><i style="background:' + STATUS[s[0]].text + '"></i><div><b style="color:' + STATUS[s[0]].text + '">' + esc(t(STATUS[s[0]].title)) + '</b><small>' + esc(t(s[1])) + '</small></div></div>';
      }).join('') + '</div>');
    page.appendChild(sec(t('budget_info_states_title'), states));
    const ex = categories().find(function (c) { return +c.budget > 0; });
    if (ex) {
      page.appendChild(sec(t('example_header'), h('<div class="hm-group hm-info-ex"><div class="top"><span>' + esc(ex.name) + '</span><span class="hm-sec hm-num">' + esc(money(+ex.budget)) + '</span></div>' +
        '<div class="hm-bar tick" style="height:8px"><i style="width:80%;background:var(--accent)"></i><u></u></div>' +
        '<div class="hm-foot">' + esc(t('budget_info_example', ex.name, money(+ex.budget), money(+ex.budget * 0.8))) + '</div></div>')));
    }
    function infoList(rows) { return h('<div class="hm-group">' + rows.map(function (r, i) { return (i ? '<div class="hm-thin" style="margin-left:56px"></div>' : '') + '<div class="hm-info-row"><span class="ic">' + icon(r[0], 17) + '</span><p>' + esc(t(r[1])) + '</p></div>'; }).join('') + '</div>'); }
    page.appendChild(sec(t('budget_info_calc_title'), infoList([['calendar-days', 'budget_info_calc_month'], ['tag', 'budget_info_calc_category'], ['check-circle', 'budget_info_calc_active']])));
    page.appendChild(sec(t('budget_info_alerts_title'), h('<div class="hm-group hm-info-text">' + esc(t('budget_info_alerts_body')) + '</div>')));
    page.appendChild(sec(t('budget_info_more_title'), infoList([['flag', 'budget_info_more_goals'], ['sparkles', 'budget_info_more_suggest']])));
    return root;
  }

  // =====================================================================
  // Monthly salary sheet (MonthlySalaryView)
  // =====================================================================
  function renderSalary(params, ctx) {
    const now = new Date();
    const st = ctx._hmSal = ctx._hmSal || { y: (params && params.year) || now.getFullYear(), m: params && params.month != null ? params.month : now.getMonth(), amount: '' };
    function load() { const v = salaryFor(st.y, st.m); st.amount = v > 0 ? (+v.toFixed(2)).toLocaleString('en-US') : ''; }
    if (!st.loaded) { load(); st.loaded = true; }
    const root = h('<div class="hm-screen hm-sal"><div class="hm-sal-step"><button class="hm-plain prev" aria-label="Previous month">' + icon('chevron-left', 22) + '</button><b></b><button class="hm-plain next" aria-label="Next month">' + icon('chevron-right', 22) + '</button></div>' +
      '<div class="hm-sal-amt"><div></div></div><div class="hm-pad"></div></div>');
    const label = $(root, '.hm-sal-step b'), amt = $(root, '.hm-sal-amt div');
    function paint() {
      label.textContent = monthName(new Date(st.y, st.m, 1)) + ' ' + st.y;
      amt.innerHTML = '<span class="hm-sal-num">' + esc(st.amount || '0') + '</span><span class="hm-sal-unit">' + esc(currency() === 'UZS' ? "so'm" : currency()) + '</span>';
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
      const b = h('<button class="hm-plain' + (k === 'del' ? ' del' : '') + '" aria-label="' + (k === 'del' ? 'Delete' : k) + '">' + (k === 'del' ? icon('x-mark', 26) : k) + '</button>');
      b.addEventListener('click', function () {
        let raw = st.amount.replace(/,/g, '');
        if (k === 'del') raw = raw.slice(0, -1);
        else if (k === '.') { if (raw.indexOf('.') >= 0) return; raw = raw ? raw + '.' : '0.'; }
        else if (raw === '0') raw = k;
        else { const dot = raw.indexOf('.'); if (dot >= 0 ? raw.length - dot - 1 >= 2 : raw.length >= 12) return; raw += k; }
        const parts = raw.split('.');
        st.amount = parts[0] ? (+parts[0]).toLocaleString('en-US') + (parts.length > 1 ? '.' + parts[1] : '') : (parts.length > 1 ? '0.' + parts[1] : '');
        paint();
      });
      pad.appendChild(b);
    });
    // only the number shrinks (.4), the unit keeps its size
    fit(amt, null, 0.4, function () {
      const n = $(amt, '.hm-sal-num'), u = $(amt, '.hm-sal-unit');
      if (!n) return;
      n.style.fontSize = '';
      const room = amt.clientWidth - u.offsetWidth - 6;
      if (n.offsetWidth > room) n.style.fontSize = (64 * Math.max(room / n.offsetWidth * 0.99, 0.4)).toFixed(2) + 'px';
    });
    paint();
    // the block keeps its own height and sits in the middle of the large sheet, below the bar
    (function fill(n) {
      const sc = root.closest('.scroller');
      if (!sc) { if (n < 30) requestAnimationFrame(function () { fill(n + 1); }); return; }
      const cs = getComputedStyle(sc);
      root.style.minHeight = Math.max(sc.clientHeight - parseFloat(cs.paddingTop) - Math.max(parseFloat(cs.paddingBottom), 34), 0) + 'px';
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
    const root = h('<div class="hm-screen hm-goalform"><div class="hm-card r18 form">' +
      '<div class="hm-field"><label>Goal name</label><input class="title" placeholder="e.g. Dining limit" autocapitalize="words"></div><div class="hm-thin"></div>' +
      '<div class="hm-field"><label>Target amount</label><span class="hm-amtfield"><input class="amount" inputmode="decimal" placeholder="0"><span class="hm-field-unit">' + esc(currency() === 'UZS' ? "so'm" : currency()) + '</span></span></div><div class="hm-thin"></div>' +
      '<div class="hm-field"><label>Deadline</label><span class="hm-date"><span class="hm-date-txt"></span><input class="deadline" type="date" min="' + iso(new Date()) + '" value="' + iso(d30) + '" aria-label="Deadline"></span></div><div class="hm-thin"></div>' +
      '<div class="hm-field"><label>Category</label>' + (cats.length ? '<button class="hm-plain hm-menu cat"></button>' : '<span class="hm-sec">No categories</span>') + '</div>' +
      '</div><div class="hm-form-foot">' + esc(t('goal_form_footer')) + '</div><button class="btn-primary hm-goal-save">' + icon('plus', 18) + '<span>Add goal</span></button></div>');
    const title = $(root, '.title'), amount = $(root, '.amount'), catB = $(root, '.cat'), saveB = $(root, '.hm-goal-save');
    let picked = cats[0];
    function paintCat() {
      if (!catB) return;
      catB.innerHTML = '<span class="ic" style="color:' + esc(colorOf(picked)) + '">' + icon(picked.icon, 17) + '</span><span class="nm">' + esc(picked.name) + '</span><span class="ch">' + icon('chevron-right', 14) + '</span>';
    }
    paintCat();
    if (catB) catB.addEventListener('click', function () { openMenu(catB, cats.map(function (c) { return { label: c.name, onTap: function () { picked = c; paintCat(); } }; })); });
    function val() { return +String(amount.value).replace(/[^\d.]/g, '') || 0; }
    function valid() { return !!(title.value.trim() && val() > 0 && picked); }
    function sync() { saveB.disabled = !valid(); }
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
    amount.addEventListener('input', function () { const d = amount.value.replace(/[^\d]/g, '').slice(0, 12); amount.value = d ? (+d).toLocaleString('en-US') : ''; sync(); });
    saveB.addEventListener('click', function () {
      if (!valid()) return;
      const goal = { id: 'g' + Date.now(), title: title.value.trim(), target: val(), targetAmount: val(), categoryId: picked.id, deadline: dl.value, createdAt: new Date().toISOString() };
      saveGoals(goals().concat(goal));
      const p = goalProgress(goal);
      App.dismiss({ added: true, completed: p.done ? goal.title : null });
      // Goals live outside Store, so ping listeners by re-saving a harmless setting.
      try { Store.setSetting('goalsVersion', Date.now()); } catch (e) { /* ignore */ }
    });
    return root;
  }

  // =====================================================================
  // Insights (SupportChatView)
  // =====================================================================
  function renderInsights() {
    const now = new Date(), ms = monthStart(now), pms = addMonths(ms, -1);
    const all = expenses();
    const curList = all.filter(function (e) { return e.d >= ms && e.d < addMonths(ms, 1); });
    const prevTotal = sum(all.filter(function (e) { return e.d >= pms && e.d < ms; })); // the whole previous month
    const curTotal = sum(curList);
    const daily = curTotal / Math.max(1, now.getDate());
    const ch = prevTotal > 0 ? (curTotal - prevTotal) / prevTotal * 100 : null;
    const items = [];
    categories().filter(function (c) { return +c.budget > 0; }).forEach(function (c) {
      const spent = sum(curList.filter(function (e) { return e.categoryId === c.id; }));
      if (spent > c.budget) items.push({ ic: 'tag', color: 'var(--red)', title: c.name + ' is over budget', detail: 'Spent ' + money(spent) + ' of your ' + money(+c.budget) + ' limit' });
      else if (spent > c.budget * 0.8) items.push({ ic: 'tag', color: 'var(--orange)', title: c.name + ' is nearing its limit', detail: money(c.budget - spent) + ' remaining of ' + money(+c.budget) + ' budget' });
    });
    const bills = upcomingBills();
    if (bills.length) {
      const tot = sum(bills.map(function (b) { return { amount: +b.amount }; }));
      items.push({ ic: 'calendar', color: 'var(--orange)', title: 'Bills due this week', detail: bills.slice(0, 2).map(function (b) { return b.title; }).join(', ') + (bills.length > 2 ? ' +' + (bills.length - 2) + ' more' : '') + ' — ' + money(tot) + ' total' });
    }
    if (ch != null && curTotal > 0) {
      if (ch < -10) items.push({ ic: 'tag', color: 'var(--red)', title: 'Spending down ' + Math.abs(ch).toFixed(0) + '%', detail: "You're spending significantly less than last month." });
      else if (ch > 30) items.push({ ic: 'tag', color: 'var(--green)', title: 'Spending up ' + ch.toFixed(0) + '% this month', detail: "You're spending considerably more than last month." });
    }
    const byCat = {};
    curList.forEach(function (e) { byCat[e.categoryId] = (byCat[e.categoryId] || 0) + e.amount; });
    const topId = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; })[0];
    if (topId) { const c = cat(topId); items.push({ ic: c.icon, color: colorOf(c), title: 'Most spent: ' + c.name, detail: money(byCat[topId]) + ' — ' + (curTotal > 0 ? Math.floor(byCat[topId] / curTotal * 100) : 0) + "% of this month's total" }); }
    const biggest = curList.slice().sort(function (a, b) { return b.amount - a.amount; })[0];
    if (biggest) items.push({ ic: 'banknotes', color: 'var(--systemPurple)', title: 'Biggest expense: ' + (biggest.title || 'Unnamed expense'), detail: money(biggest.amount) + ' in ' + cat(biggest.categoryId).name + ' · ' + biggest.d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
    // busiest weekday: the highest average expense over every record, at least 3 of them
    const days = {};
    all.forEach(function (e) { (days[e.d.getDay()] = days[e.d.getDay()] || []).push(e.amount); });
    const avgOf = function (k) { return days[k].reduce(function (a, b) { return a + b; }, 0) / days[k].length; };
    const pk = Object.keys(days).sort(function (a, b) { return avgOf(b) - avgOf(a); })[0];
    if (pk != null && days[pk].length >= 3) { const pn = WEEKDAYS[pk]; items.push({ ic: 'calendar', color: 'var(--systemTeal)', title: pn + 's are your busiest day', detail: 'Average ' + money(avgOf(pk)) + ' per ' + pn + ' based on all records' }); }
    if (!items.length) items.push({ ic: 'chart-bar', color: 'var(--systemGray)', title: 'No insights yet', detail: 'Add expenses to get personalized spending insights here' });
    const row = function (l, v) { return '<div class="hm-irow"><span>' + esc(l) + '</span><span>' + esc(v) + '</span></div>'; };
    let summary = row('Spent this month', money(curTotal)) + row('Daily average', money(daily)) + row('Transactions', String(curList.length));
    if (ch != null) summary += '<div class="hm-irow"><span>vs last month</span><span class="chg" style="color:' + (ch >= 0 ? 'var(--green)' : 'var(--red)') + '">' + icon(ch >= 0 ? 'arrow-up-right' : 'arrow-down-right', 14) + Math.abs(ch).toFixed(1) + '%</span></div>';
    return h('<div class="hm-screen"><div class="hm-ilist"><h6>This Month</h6><div class="hm-ig">' + summary + '</div><h6>Insights</h6><div class="hm-ig">' +
      items.map(function (it) { return '<div class="hm-irow ins"><span class="ic" style="color:' + esc(it.color) + '">' + icon(it.ic, 22) + '</span><div><b>' + esc(it.title) + '</b><small>' + esc(it.detail) + '</small></div></div>'; }).join('') + '</div></div></div>');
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
  /** Swift Charts' own domain: the top of the axis is the next round step above the data. */
  function niceMax(v) {
    if (v <= 0) return 1;
    const raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
    return Math.ceil(v / step - 1e-9) * step;
  }
  function chartMaximum(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  /** Axis marks, about `count` round steps. */
  function axisTicks(max, count) {
    const raw = max / count, p = Math.pow(10, Math.floor(Math.log10(raw))), e = raw / p, out = [];
    const step = (e >= 7.07 ? 10 : e >= 3.16 ? 5 : e >= 1.41 ? 2 : 1) * p;
    for (let v = 0; v <= max * 1.0001; v += step) out.push(v);
    return out;
  }
  function anPct(v) { return (v >= 100 || Math.round(v) === v ? v.toFixed(0) : v.toFixed(1)) + '%'; }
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

    // AppScreenHeader: "Cenzio" and a glass plus
    const hd = h('<div class="hm-an-head"><h1>' + esc(t('smartspend')) + '</h1><button class="hm-plain hm-glass-btn" aria-label="' + esc(t('add_expense')) + '">' + icon('plus', 25) + '</button></div>');
    $(hd, 'button').addEventListener('click', function () { App.present('add-expense', {}, { style: 'cover' }); });
    page.appendChild(hd);

    // controls
    const ctrl = h('<div class="hm-an-card ctrl"></div>');
    ctrl.appendChild(segmented([{ label: t('timeframe_week'), value: 'week' }, { label: t('timeframe_month'), value: 'month' }, { label: t('timeframe_year'), value: 'year' }], an.tf, function (v) {
      an.tf = v; an.offset = 0; an.trendSel = null; an.monthSel = null; ctx.rerender ? ctx.rerender() : null;
    }));
    const per = h('<div class="hm-an-period"><button class="hm-plain arr back" aria-label="Previous period">' + icon('chevron-left', 18) + '</button><button class="hm-plain mid"><b>' + esc(anLabel(iv)) + '</b>' + (an.offset ? '<small>' + esc(t('tap_to_return_today')) + '</small>' : '') + '</button><button class="hm-plain arr fwd" aria-label="Next period"' + (an.offset > 0 ? '' : ' disabled') + '>' + icon('chevron-right', 18) + '</button></div>');
    $(per, '.back').addEventListener('click', function () { an.offset++; an.trendSel = null; ctx.rerender && ctx.rerender(); });
    $(per, '.fwd').addEventListener('click', function () { an.offset = Math.max(an.offset - 1, 0); an.trendSel = null; ctx.rerender && ctx.rerender(); });
    $(per, '.mid').addEventListener('click', function () { if (an.offset) { an.offset = 0; an.trendSel = null; ctx.rerender && ctx.rerender(); } });
    ctrl.appendChild(per);
    page.appendChild(ctrl);

    // summary
    let cmp;
    if (prevTotal > 0) {
      const ch = (total - prevTotal) / prevTotal * 100, inc = ch >= 0, tint = inc ? 'var(--red)' : 'var(--green)';
      cmp = '<div class="hm-an-cmp"><span class="ic" style="color:' + tint + ';background:color-mix(in srgb, ' + tint + ' 10%, transparent)">' + icon(inc ? 'arrow-trending-up' : 'arrow-trending-down', 16) + '</span><div><b style="color:' + tint + '">' + anPct(Math.abs(ch)) + ' ' + (inc ? 'more' : 'less') + '</b><small>Compared with the previous period</small></div></div>';
    } else cmp = '<div class="hm-an-none">No spending in the previous period</div>';
    let bm;
    if (an.tf === 'month' && an.offset === 0 && salary > 0) bm = [money(spendable(total).perDay), t('spendable_today')];
    else if (an.tf !== 'month' || !(salary > 0)) bm = [String(catsList.length), t('categories')];
    else bm = [money(Math.abs(salary - total)), salary - total >= 0 ? 'Remaining' : 'Over income'];
    const metric = function (v, l) { return '<div><b>' + esc(v) + '</b><small>' + esc(l) + '</small></div>'; };
    const sumCard = h('<div class="hm-an-card sum"><div class="hm-an-title"><h3>' + esc(anLabel(iv)) + '</h3></div><div class="hm-an-stack"><div class="hm-an-total"><span>' + esc(money(total)) + '</span></div>' + cmp +
      '<div class="hm-an-metrics">' + metric(money(dailyAvg), t('daily_avg')) + metric(String(curList.length), 'Transactions') + metric(bm[0], bm[1]) + '</div></div></div>');
    page.appendChild(sumCard);
    fit($(sumCard, '.hm-an-total'), 'span', 0.46);
    fit($(sumCard, '.hm-an-metrics'), 'b', 0.55);

    if (!curList.length) {
      page.appendChild(h('<div class="hm-an-card empty"><span class="ic">' + icon('chart-bar', 27) + '</span><b>No spending in this period</b><p>Choose another period or add an expense to see trends and categories.</p></div>'));
    } else {
      page.appendChild(lineChartCard(trend, yearly));
      const cc = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + esc(t('category_breakdown')) + '</h3><small>' + catsList.length + ' categories</small></div><div></div></div>');
      const box = cc.lastChild;
      catsList.slice(0, 6).forEach(function (x, i) {
        const share = total > 0 ? x.amount / total : 0;
        box.appendChild(h('<div class="hm-an-cat" style="--c:' + esc(colorOf(x.c)) + '"><span class="tile">' + icon(x.c.icon, 20) + '</span><div class="hm-an-cat-main"><div class="hm-an-cat-top"><span>' + esc(x.c.name) + '</span><span>' + esc(money(x.amount)) + '</span></div><div class="hm-an-bar"><i style="width:max(4px,' + (share * 100).toFixed(2) + '%)"></i></div><small>' + esc(anPct(share * 100)) + ' of this period</small></div></div>'));
      });
      if (catsList.length > 6) box.appendChild(h('<div class="hm-an-none" style="text-align:right;padding-top:10px">+' + (catsList.length - 6) + ' more categories</div>'));
      page.appendChild(cc);
    }
    if (months.some(function (m) { return m.amount > 0; })) page.appendChild(barChartCard(months));
    return root;

    function readout(label, amount) { return '<div><i></i><span><small>' + esc(label) + '</small><b>' + esc(amount) + '</b></span></div>'; }
    function lineChartCard(pts, yr) {
      const card = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + esc(t('spending_trends')) + '</h3><small>' + (yr ? 'Monthly totals' : 'Daily totals') + '</small></div><div class="hm-readout"></div><div class="hm-an-chart"></div></div>');
      const W = 320, H = 220, L0 = 40, pH = 196, maxV = chartMaximum(Math.max.apply(null, pts.map(function (p) { return p.amount; })));
      const xs = function (i) { return L0 + (pts.length > 1 ? i / (pts.length - 1) : 0.5) * (W - L0 - 6); };
      const ys = function (v) { return pH - v / maxV * pH; };
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="220">';
      axisTicks(maxV, 4).forEach(function (v) { const yy = ys(v); s += '<line x1="' + L0 + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--hm-gray5)"/><text x="' + (L0 - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="var(--fg-2)">' + esc(compactNumber(v)) + '</text>'; });
      const pp = pts.map(function (p, i) { return [xs(i), ys(p.amount)]; });
      const d = 'M' + pp.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L');
      s += '<path d="' + d + 'L' + pp[pp.length - 1][0].toFixed(1) + ',' + pH + 'L' + pp[0][0].toFixed(1) + ',' + pH + 'Z" fill="var(--accent)" fill-opacity=".08"/>';
      s += '<path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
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
        ro.innerHTML = readout(an.tf === 'year' ? monthName(p.date) + ' ' + p.date.getFullYear() : p.date.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), full(p.amount));
        $$(g, 'line').forEach(function (l) { l.setAttribute('x1', xs(i)); l.setAttribute('x2', xs(i)); });
        $$(g, 'circle').forEach(function (c) { c.setAttribute('cx', xs(i)); c.setAttribute('cy', ys(p.amount)); });
      }
      sel(Math.min(an.trendSel, pts.length - 1));
      scrub(chart, function (fx) { const v = (fx * W - L0) / (W - L0 - 6); return Math.min(Math.max(Math.round(v * (pts.length - 1)), 0), pts.length - 1); }, sel);
      return card;
    }
    function barChartCard(ms) {
      const card = h('<div class="hm-an-card"><div class="hm-an-title"><h3>' + esc(t('monthly_history')) + '</h3><small>Touch or drag</small></div><div class="hm-readout teal"></div><div class="hm-an-chart"></div></div>');
      const W = 320, H = 196, L0 = 40, pH = 176, maxV = chartMaximum(Math.max.apply(null, ms.map(function (m) { return m.amount; })));
      const slot = (W - L0) / ms.length, bw = slot * 0.6;
      const ys = function (v) { return pH - v / maxV * pH; };
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" height="196">';
      axisTicks(maxV, 3).forEach(function (v) { const yy = ys(v); s += '<line x1="' + L0 + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--hm-gray5)"/><text x="' + (L0 - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="var(--fg-2)">' + esc(compactNumber(v)) + '</text>'; });
      ms.forEach(function (m, i) {
        const x0 = L0 + i * slot + (slot - bw) / 2, bh = m.amount / maxV * pH;
        s += '<rect class="b" data-i="' + i + '" x="' + x0.toFixed(1) + '" y="' + (pH - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="var(--systemTeal)"/>';
        if (i % 2 === 0) s += '<text x="' + (L0 + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="var(--fg-2)">' + esc(m.date.toLocaleString('en-US', { month: 'short' })) + '</text>';
      });
      s += '<line class="rule" y1="0" y2="' + pH + '" stroke="var(--systemTeal)" stroke-opacity=".34" stroke-dasharray="4 4"/></svg>';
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
  // HeroIcon has no match for most of these SF Symbol names, so the app draws its fallback, the tag
  const ACH = [
    ['First Steps', 'Add your first expense', 'tag', 'Spending', ['total', 1]],
    ['Getting Started', 'Add 10 expenses', 'tag', 'Spending', ['total', 10]],
    ['Expense Tracker', 'Add 50 expenses', 'tag', 'Spending', ['total', 50]],
    ['Dedicated User', 'Add 100 expenses', 'tag', 'Spending', ['total', 100]],
    ['Power User', 'Add 500 expenses', 'tag', 'Spending', ['total', 500]],
    ['Goal Setter', 'Create your first savings goal', 'tag', 'Saving', ['goals', 1]],
    ['Goal Achiever', 'Reach 3 savings goals', 'flag', 'Saving', ['goals', 3]],
    ['Savings Master', 'Reach 10 savings goals', 'tag', 'Saving', ['goals', 10]],
    ['Budget Conscious', 'Stay under budget for 1 month', 'tag', 'Budgeting', ['budget', 1]],
    ['Budget Master', 'Stay under budget for 3 months', 'tag', 'Budgeting', ['budget', 3]],
    ['Financial Discipline', 'Stay under budget for 6 months', 'tag', 'Budgeting', ['budget', 6]],
    ['Consistent Tracker', 'Track expenses for 7 consecutive days', 'calendar-days', 'Consistency', ['streak', 7]],
    ['Habit Former', 'Track expenses for 30 consecutive days', 'fire', 'Consistency', ['streak', 30]],
    ['Dedication', 'Track expenses for 100 consecutive days', 'tag', 'Consistency', ['streak', 100]],
    ['Category Explorer', 'Use 5 different expense categories', 'tag', 'Milestones', ['cats', 5]],
    ['Category Master', 'Use all expense categories', 'tag', 'Milestones', ['cats', 8]],
    ['Automation Expert', 'Set up 5 recurring expenses', 'tag', 'Milestones', ['recurring', 5]],
    ['Data Analyst', 'Export your data 3 times', 'tag', 'Milestones', ['export', 3]]
  ];
  const ACH_COLOR = { Spending: 'var(--red)', Saving: 'var(--green)', Budgeting: 'var(--systemBlue)', Consistency: 'var(--orange)', Milestones: 'var(--systemPurple)' };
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
  const gmState = { filter: null, recentGone: false };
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
    const levelIcon = level <= 5 ? 'beaker' : level > 10 && level <= 20 ? 'star' : 'tag';
    const stat = function (l, v) { return '<div><b class="hm-gm-stat">' + v + '</b><small>' + esc(l) + '</small></div>'; };
    page.appendChild(h('<div class="hm-gm-card"><div class="hm-gm-row"><div><h2>' + esc(t('level_format', level)) + '</h2><p>' + esc(title) + '</p></div><span style="color:var(--systemYellow)">' + icon(levelIcon, 22) + '</span></div>' +
      '<div class="hm-gm-prog"><div class="hm-gm-row"><small class="k">' + esc(t('progress_to_level_format', level + 1)) + '</small><small>' + (totalXP - curReq) + ' / ' + (nextReq - curReq) + ' XP</small></div><div class="hm-gm-bar" style="--c:var(--systemBlue)"><i style="width:' + (prog * 100).toFixed(1) + '%"></i></div></div>' +
      '<div class="hm-gm-row">' + stat(t('total_xp'), totalXP) + stat(t('current_level'), level) + '</div></div>'));
    page.appendChild(h('<div class="hm-gm-card"><div class="hm-gm-label" style="color:var(--orange)">' + icon('fire', 21) + esc(t('expense_streak')) + '</div><div class="hm-gm-row mid"><div><div class="hm-gm-big">' + st.current + '</div><small>' + esc(t('current_streak')) + '</small></div><div style="text-align:right"><h2 class="sb">' + st.best + '</h2><small>' + esc(t('best_streak')) + '</small></div></div>' +
      (st.last ? '<div class="hm-gm-row"><small>' + esc(t('last_tracked')) + '</small><small>' + esc(rel(st.last)) + '</small></div>' : '') + '</div>'));
    const doneOf = function (a) { return counts[a[4][0]] >= a[4][1]; };
    // unlocked during this launch; params.recent opens the state directly
    const recent = params && params.recent && !gmState.recentGone ? ACH.filter(doneOf).slice(0, 3) : [];
    if (recent.length) {
      const rc = h('<div class="hm-gm-card recent"><div class="hm-gm-row mid"><div class="hm-gm-label" style="color:var(--systemYellow)">' + icon('star', 21) + esc(t('recently_unlocked')) + '</div><button class="hm-plain hm-press" style="font:var(--x12);color:var(--systemBlue)">' + esc(t('dismiss')) + '</button></div>' +
        recent.map(function (a) { return '<div class="hm-gm-rec"><span class="ic" style="color:' + ACH_COLOR[a[3]] + '">' + icon(a[2], 22) + '</span><div><b>' + esc(a[0]) + '</b><small>' + esc(a[1]) + '</small></div><span style="color:var(--green)">' + icon('check-circle', 22) + '</span></div>'; }).join('') + '</div>');
      $(rc, 'button').addEventListener('click', function () { gmState.recentGone = true; ctx.rerender && ctx.rerender(); });
      page.appendChild(rc);
    }
    const sec = h('<div class="hm-gm-sec"><div class="hm-gm-row mid"><h2>' + esc(t('achievements_title')) + '</h2><button class="hm-plain hm-gm-filter">' + esc(gmState.filter || t('all')) + icon('tag', 22) + '</button></div><div class="hm-grid2"></div></div>');
    $(sec, 'button').addEventListener('click', function () {
      const pick = function (k) { return function () { gmState.filter = k; ctx.rerender && ctx.rerender(); }; };
      openMenu($(sec, 'button'), [{ label: t('all_categories'), onTap: pick(null) }].concat(Object.keys(ACH_COLOR).map(function (k) { return { label: k, onTap: pick(k) }; })));
    });
    const grid = $(sec, '.hm-grid2');
    ACH.filter(function (a) { return !gmState.filter || a[3] === gmState.filter; }).forEach(function (a) {
      const have = counts[a[4][0]], need = a[4][1], done = have >= need;
      grid.appendChild(h('<div class="hm-ach' + (done ? '' : ' locked') + '" style="--c:' + ACH_COLOR[a[3]] + '"><div class="hm-gm-row"><span style="color:' + (done ? 'var(--c)' : 'var(--systemGray)') + '">' + icon(a[2], 22) + '</span>' + (done ? '<span style="color:var(--green)">' + icon('check-circle', 22) + '</span>' : '') + '</div><div class="tx"><b>' + esc(a[0]) + '</b><p>' + esc(a[1]) + '</p>' +
        (done ? '' : '<div class="rq"><small>' + esc(REQ[a[4][0]].replace('%d', need)) + '</small><div class="hm-gm-bar thin"><i style="width:' + (Math.min(have / need, 1) * 100).toFixed(1) + '%"></i></div></div>') + '</div></div>'));
    });
    page.appendChild(sec);
    return root;
  }

  // =====================================================================
  // Spending goals card (SpendingGoalsView)
  // =====================================================================
  function renderSpendingGoals(params, ctx) {
    const list = goals();
    const root = h('<div class="hm-screen"><div class="hm-sg"><div class="hm-sg-top"><span class="hm-gm-label">' + icon('flag', 21) + 'Spending Goals</span><button class="hm-plain hm-press add" aria-label="Add">' + icon('plus', 22) + '</button></div><div class="hm-sg-list"></div></div></div>');
    const box = $(root, '.hm-sg-list');
    const open = function () { App.present('budget-settings', {}, { style: 'sheet' }); };
    const amt = function (n) { return currency() === 'UZS' ? compact(n) : money(n); };
    $(root, '.add').addEventListener('click', open);
    list.slice(0, 3).forEach(function (g) {
      const c = cat(g.categoryId), p = goalProgress(g);
      box.appendChild(h('<div class="hm-sg-row"><div class="in"><span class="ic" style="--c:' + esc(colorOf(c)) + '">' + icon(c.icon, 22) + '</span><div class="m"><b>' + esc(g.title) + '</b><small>' + esc(c.name + ' • Target: ' + amt(g.targetAmount)) + '</small></div><div class="e"><b' + (p.done ? ' style="color:var(--green)"' : '') + '>' + esc(amt(p.current)) + '</b><small style="color:' + (p.done ? 'var(--green)' : 'var(--systemBlue)') + '">' + Math.floor(p.progress * 100) + '%</small></div></div><div class="hm-gm-bar" style="--c:' + (p.done ? 'var(--green)' : 'var(--systemBlue)') + '"><i style="width:' + (p.progress * 100).toFixed(1) + '%"></i></div></div>'));
    });
    if (list.length > 3) {
      const b = h('<button class="hm-plain hm-sg-all hm-press"><span>View All Goals (' + list.length + ')</span>' + icon('arrow-right', 22) + '</button>');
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
    const secs = params.sections || [{ title: t('budget_info_states_title'), text: t('budget_info_why_body') }];
    const el = h('<div class="hm-screen hm-popup" style="background:transparent"><div class="hm-popup-head"><h2>' + esc(params.title || t('budget_info_title')) + '</h2></div><div class="hm-popup-body">' +
      secs.map(function (s, i) { return '<div class="hm-popup-sec" style="animation-delay:' + (0.1 + i * 0.05).toFixed(2) + 's"><h5>' + esc(s.title) + '</h5><p>' + esc(s.text) + '</p></div>'; }).join('') +
      '</div><button class="btn-primary hm-popup-ok">' + esc(t('got_it')) + '</button></div>');
    $(el, '.hm-popup-ok').addEventListener('click', function () { App.dismiss(); });
    return el;
  }

  // ---------- registration ----------
  /** DisplayAmount steps down (1 / .86 / .72, then compact) when its card is too narrow; bars tween. */
  function fitAmounts(root) {
    if (!root || !root.querySelectorAll) return root;
    $$(root, '.hm-amt, .hm-split > div, .hm-limit-top .tx').forEach(function (el) { const d = $(el, '.hm-da'); if (d) fit(el, null, 1, function () { stepFit(d); }); });
    tweenBars(root);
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
      onShow: function (el) {
        kick();
        if (dashState.replay) dashState.replay();
        const plot = el && el.querySelector && el.querySelector('.hm-six-plot');
        if (plot && !plot.classList.contains('on')) whenVisible(plot, function () { dashState.monthsShown = true; plot.classList.add('on'); });
      },
      // leaving the tab stops the voice input and puts the street's lights out until it is seen again
      onHide: function (el) {
        voice.cancel();
        dashState.monthsShown = false;
        const plot = !reduced() && el && el.querySelector && el.querySelector('.hm-six-plot');
        if (plot) plot.classList.remove('on');
      } });
    reg('budget-settings', { title: t('budget_goals'), largeTitle: false, live: true, render: renderBudgetSettings, navRight: budgetSettingsNavRight });
    reg('category-budget', { title: '', largeTitle: false, live: true, render: function (p, ctx) {
      const el = renderCategoryBudget(p, ctx || {});
      if (ctx && ctx.setTitle) ctx.setTitle(cat(p && p.id).name);
      return el;
    } });
    reg('budget-info', { title: t('budget_info_title'), largeTitle: true, live: true, render: renderBudgetInfo });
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
      navLeft: function () { return navBtn(t('cancel'), function () { App.dismiss(); }); } });
    reg('insights', { title: 'Insights', largeTitle: true, live: true, render: renderInsights,
      navRight: function () { return navBtn(t('done'), function () { App.dismiss(); }, true); } });
    reg('analytics', { title: '', largeTitle: false, live: true, render: renderAnalytics });
    reg('achievements', { title: t('achievements_title'), largeTitle: true, live: true, render: renderAchievements });
    reg('spending-goals', { title: 'Spending Goals', largeTitle: false, live: true, render: renderSpendingGoals });
    reg('info-popup', { title: '', render: renderInfoPopup });
  }
  boot();

  // exposed for other workers / debugging
  window.HomeScreens = { overview: overview, weeklyInsights: weeklyInsights, salaryFor: salaryFor, setSalary: setSalary, format: { full: full, compact: compact, money: money }, voice: showVoice };
})();
