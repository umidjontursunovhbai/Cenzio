/* Settings tab (tab 3) and every page reachable from it.
 * Mirrors SmartSpend/Views/SettingsView.swift and its destinations. Uses only the contract API
 * (App, UI, Store). Screen ids are prefixed "settings" so they never clash with other workers. */
(function () {
  'use strict';

  // ---------- small helpers ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => Store.state;
  const set = () => (Store.state.settings || {});
  const fmt = (n) => Store.fmt(Math.round((+n || 0) * 100) / 100);
  const reduceMotion = () => (App.reduceMotion ? App.reduceMotion() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
  const phoneEl = (from) => (from && from.closest && from.closest('.phone')) || document.querySelector('.phone') || document.body;
  const uid = () => 'x' + Math.random().toString(36).slice(2, 10);
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtF = (s, ...a) => { let i = 0; return s.replace(/%(\d\$)?[@d]|%%/g, (m) => (m === '%%' ? '%' : a[i++])); };

  // Heroicons outline paths the contract icon set does not list.
  const P = {
    envelope: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75',
    'archive-box': 'm20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z',
    wallet: 'M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3',
    'chevron-up-down': 'M8.25 15 12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9',
    backspace: 'M12 9.75 14.25 12m0 0 2.25 2.25M14.25 12l2.25-2.25M14.25 12 12 14.25m-2.58 4.92-6.374-6.375a1.125 1.125 0 0 1 0-1.59L9.42 4.83c.21-.211.497-.33.795-.33H19.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25h-9.284c-.298 0-.585-.119-.795-.33Z',
    star: 'M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z',
    'hand-raised': 'M10.05 4.575a1.575 1.575 0 1 0-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m-3.15 0 .075 5.925m3.075.75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0-3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712-1.538l1.732-1.732a5.25 5.25 0 0 0 1.538-3.712l.003-2.024a.668.668 0 0 1 .198-.471 1.575 1.575 0 1 0-2.228-2.228 3.818 3.818 0 0 0-1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15m.002 0h-.002',
    'doc-plus': 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z',
    photo: 'm2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z',
    'face-id': 'M7.5 3.75H6A2.25 2.25 0 0 0 3.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0 1 20.25 6v1.5m0 9V18A2.25 2.25 0 0 1 18 20.25h-1.5m-9 0H6A2.25 2.25 0 0 1 3.75 18v-1.5M9 9.75v1.5m6-1.5v1.5M12 9.75v3.75h-.75M9.75 16.5s.75.75 2.25.75 2.25-.75 2.25-.75',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z M12 12.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z',
    copy: 'M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75',
    printer: 'M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z',
    airdrop: 'M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M8.25 15.75a5.25 5.25 0 1 1 7.5 0 M5.6 18.4a9 9 0 1 1 12.8 0',
    chat: 'M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z',
    notes: 'M8.25 6.75h7.5M8.25 10.5h7.5M8.25 14.25h4.5M5.25 3h13.5A1.5 1.5 0 0 1 20.25 4.5v15a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 5.25 3Z',
    plane: 'M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5',
    'table-cells': 'M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m0 0h7.5',
    info: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
  };
  function ic(name, size, opts) {
    size = size || 22;
    const o = opts || {};
    if (P[name]) {
      return `<svg class="ss-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${o.fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${o.sw || 1.5}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[name]}"/></svg>`;
    }
    let out = '';
    try { out = UI.icon(name, size) || ''; } catch (e) { out = ''; }
    if (!out && name !== 'tag') { try { out = UI.icon('tag', size) || ''; } catch (e) { /* ignore */ } }
    return out;
  }

  // Build an element from HTML and wire [data-act] clicks to handlers.
  function mount(html, acts, tag) {
    const root = document.createElement(tag || 'div');
    root.innerHTML = html;
    if (acts) {
      root.addEventListener('click', (e) => {
        const t = e.target.closest('[data-act]');
        if (!t || !root.contains(t)) return;
        const fn = acts[t.dataset.act];
        if (fn) fn(t, e);
      });
    }
    return root;
  }
  // SwiftUI minimumScaleFactor: shrink [data-fit="minPx"] text until it, or the label before it, stops truncating.
  function fitText(root) {
    requestAnimationFrame(() => root.querySelectorAll('[data-fit]').forEach((el) => {
      const min = +el.dataset.fit || 12;
      let fs = parseFloat(getComputedStyle(el).fontSize);
      const prev = el.previousElementSibling;
      const over = () => el.scrollWidth > el.clientWidth + 0.5 || (prev && prev.clientWidth > 0 && prev.scrollWidth > prev.clientWidth + 0.5);
      for (let n = 0; n < 60 && fs > min && over(); n++) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
    }));
    return root;
  }
  function navBtn(label, onTap, opts) {
    const o = opts || {};
    const b = document.createElement('button');
    b.className = 'ss-navbtn' + (o.bold ? ' ss-bold' : '');
    b.innerHTML = label;
    if (o.disabled) b.disabled = true;
    if (o.aria) b.setAttribute('aria-label', o.aria);
    b.addEventListener('click', (e) => { e.stopPropagation(); onTap(b); });
    return b;
  }
  function row(o) {
    const cls = ['ss-row', 'pressable'];
    if (!o.icon) cls.push('ss-noicon');
    if (o.center) cls.push('ss-center');
    if (o.red) cls.push('ss-red');
    if (o.disabled) cls.push('ss-disabled');
    if (o.static) cls.push('ss-static');
    return `<div class="${cls.join(' ')}" ${o.act ? `data-act="${o.act}"` : ''} ${o.data ? `data-id="${esc(o.data)}"` : ''} role="button" tabindex="0">
      ${o.icon ? `<span class="ss-ic">${ic(o.icon, 18)}</span>` : ''}
      ${o.center ? esc(o.title) : `<span class="ss-t">${o.titleHtml || esc(o.title)}</span>`}
      ${o.detail != null && o.detail !== '' ? `<span class="ss-d">${o.detailHtml ? o.detail : esc(o.detail)}</span>` : ''}
      ${o.right || ''}
      ${o.chevron ? `<span class="ss-chev">${ic('chevron-right', 13)}</span>` : ''}
    </div>`;
  }

  // iOS pull-down menu anchored to an element (Picker .menu style).
  function menu(anchor, items, opts) {
    const o = opts || {};
    const phone = phoneEl(anchor);
    const ar0 = anchor.getBoundingClientRect(), pr0 = phone.getBoundingClientRect();
    if (ar0.bottom > pr0.bottom - 120 || ar0.top < pr0.top + 100) { try { anchor.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ } }
    const pr = phone.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();
    const checkable = items.some((it) => it.checked != null);
    const scrim = document.createElement('div');
    scrim.className = 'ss-menu-scrim';
    const m = document.createElement('div');
    m.className = 'ss-menu';
    m.innerHTML = items.map((it, i) => `<button data-i="${i}" class="${it.destructive ? 'ss-destr' : ''}">${checkable ? `<span class="ss-chk">${it.checked ? ic('check', 18) : ''}</span>` : ''}<span style="flex:1">${esc(it.label)}</span>${it.icon ? ic(it.icon, 18) : ''}</button>`).join('');
    const scale = pr.width / (phone.offsetWidth || pr.width) || 1;
    let top = (ar.bottom - pr.top) / scale + (o.center ? 8 : 4);
    if (!o.center) m.style.right = ((pr.right - ar.right) / scale + 16) + 'px';
    phone.appendChild(scrim);
    phone.appendChild(m);
    const h = m.offsetHeight, H = phone.offsetHeight;
    if (o.center) {
      const cx = (ar.left + ar.width / 2 - pr.left) / scale;
      m.style.left = Math.max(16, Math.min(phone.offsetWidth - m.offsetWidth - 16, cx - m.offsetWidth / 2)) + 'px';
      m.style.transformOrigin = 'top center';
    }
    if (top + h > H - 40) { top = (ar.top - pr.top) / scale - h - 4; m.style.transformOrigin = o.center ? 'bottom center' : 'bottom right'; }
    top = Math.max(54, Math.min(top, H - h - 34));
    m.style.top = top + 'px';
    const close = () => { m.classList.add('ss-out'); scrim.remove(); setTimeout(() => m.remove(), 180); };
    scrim.addEventListener('click', close);
    m.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      close();
      const it = items[+b.dataset.i];
      setTimeout(() => it.onTap && it.onTap(), 60);
    });
  }

  // Display amount with the smaller "so'm" unit (tokens .unit).
  function unitAmount(n) {
    const t = fmt(n), i = t.lastIndexOf(' ');
    return i > 0 ? `${esc(t.slice(0, i))}<span class="unit">${esc(t.slice(i + 1))}</span>` : esc(t);
  }

  // Face ID check: a short glyph overlay, then the action.
  function faceID(from, then) {
    const phone = phoneEl(from);
    const d = document.createElement('div');
    d.className = 'ss-faceid';
    d.setAttribute('role', 'status');
    d.innerHTML = `${ic('face-id', 64, { sw: 1.2 })}<span class="ss-fl">Face ID</span>`;
    phone.appendChild(d);
    setTimeout(() => { d.innerHTML = `<span class="ss-ok">${ic('check', 64, { sw: 1.6 })}</span><span class="ss-fl">Face ID</span>`; }, 700);
    setTimeout(() => { d.classList.add('ss-out'); setTimeout(() => d.remove(), 260); then(); }, 1150);
  }

  // Trailing swipe actions (local, so Deleted can show Restore + Delete like the app).
  function swipe(front, actions, opts) {
    const o = opts || {};
    const wrap = document.createElement('div');
    wrap.className = 'ss-swipe';
    const acts = document.createElement('div');
    acts.className = 'ss-swipe-acts';
    acts.innerHTML = actions.map((a, i) => `<button data-i="${i}" style="background:${a.bg}">${esc(a.label)}</button>`).join('');
    front.classList.add('ss-swipe-front');
    wrap.appendChild(acts); wrap.appendChild(front);
    const W = actions.length * 82;
    let x0 = 0, y0 = 0, base = 0, cur = 0, dragging = false, decided = false, horiz = false, moved = false;
    let hideT = 0;
    const setX = (x) => {
      cur = x; front.style.transform = x ? `translateX(${x}px)` : '';
      clearTimeout(hideT);
      if (x) wrap.classList.add('ss-open'); else hideT = setTimeout(() => { if (!cur) wrap.classList.remove('ss-open'); }, 360);
    };
    front.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; base = cur; dragging = true; decided = false; horiz = false; moved = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!decided && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { decided = true; horiz = Math.abs(dx) > Math.abs(dy); if (horiz) { wrap.classList.add('ss-dragging'); try { front.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } } }
      if (!horiz) return;
      moved = true;
      let x = Math.min(0, base + dx);
      if (x < -W && !o.fullSwipe) x = -W - (-W - x) * 0.3;
      setX(x);
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false; wrap.classList.remove('ss-dragging');
      if (!horiz) return;
      if (o.fullSwipe && cur < -W * 1.6) { setX(0); actions[0].onTap(); return; }
      setX(cur < -W / 2 ? -W : 0);
    });
    front.addEventListener('click', (e) => { if (moved || cur) { e.stopPropagation(); e.preventDefault(); if (cur && !moved) setX(0); moved = false; } }, true);
    acts.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setX(0); actions[+b.dataset.i].onTap(); });
    return wrap;
  }

  // ---------- derived data ----------
  const now = () => new Date();
  const monthKey = (y, m) => `${y}-${pad2(m)}`;
  const inMonth = (iso, d) => { const x = new Date(iso); const r = d || now(); return x.getFullYear() === r.getFullYear() && x.getMonth() === r.getMonth(); };
  function salaryFor(y, m) {
    const map = set().salaries || {};
    const k = monthKey(y, m);
    if (map[k] != null) return +map[k];
    const n = now();
    if (y === n.getFullYear() && m === n.getMonth() + 1) return +set().salary || 0;
    return 0;
  }
  const currentSalary = () => { const n = now(); return salaryFor(n.getFullYear(), n.getMonth() + 1); };
  function monthSpent() {
    try { const v = Store.monthTotal(); if (typeof v === 'number') return v; } catch (e) { /* fall through */ }
    return (S().expenses || []).filter((e) => inMonth(e.date)).reduce((a, e) => a + (+e.amount || 0), 0);
  }
  const cats = () => S().categories || [];
  const limitOf = (c) => +(c && c.budget) || 0;
  const goals = () => (set().spendingGoals || []).map((g) => Object.assign({}, g, { target: g.target || g.targetAmount || 0 }));
  const catColor = (c) => (c && c.color) || '#8E8E93';
  const catIcon = (c) => (c && c.icon) || 'tag';
  // ---------- reference tables ----------
  const LANGS = [['en', 'English'], ['ru', 'Русский'], ['uz', 'O‘zbekcha']];
  const REGIONS = [
    ['Major', 'USD EUR GBP JPY CNY AUD CAD CHF INR BRL'],
    ['Asian', 'UZS KRW SGD HKD TWD THB MYR IDR PHP VND'],
    ['Middle East', 'AED SAR ILS TRY EGP IRR'],
    ['European', 'RUB PLN SEK NOK DKK CZK HUF RON BGN'],
    ['African', 'ZAR NGN KES ETB GHS'],
    ['Latin America', 'MXN ARS CLP COP PEN'],
    ['Other', 'NZD'],
  ];
  const CUR_NAMES = { USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound', JPY: 'Japanese Yen', CNY: 'Chinese Yuan', AUD: 'Australian Dollar', CAD: 'Canadian Dollar', CHF: 'Swiss Franc', INR: 'Indian Rupee', BRL: 'Brazilian Real', UZS: 'Uzbekistani Som', KRW: 'South Korean Won', SGD: 'Singapore Dollar', HKD: 'Hong Kong Dollar', TWD: 'Taiwan Dollar', THB: 'Thai Baht', MYR: 'Malaysian Ringgit', IDR: 'Indonesian Rupiah', PHP: 'Philippine Peso', VND: 'Vietnamese Dong', AED: 'UAE Dirham', SAR: 'Saudi Riyal', ILS: 'Israeli Shekel', TRY: 'Turkish Lira', EGP: 'Egyptian Pound', IRR: 'Iranian Rial', RUB: 'Russian Ruble', PLN: 'Polish Zloty', SEK: 'Swedish Krona', NOK: 'Norwegian Krone', DKK: 'Danish Krone', CZK: 'Czech Koruna', HUF: 'Hungarian Forint', RON: 'Romanian Leu', BGN: 'Bulgarian Lev', ZAR: 'South African Rand', NGN: 'Nigerian Naira', KES: 'Kenyan Shilling', ETB: 'Ethiopian Birr', GHS: 'Ghanaian Cedi', MXN: 'Mexican Peso', ARS: 'Argentine Peso', CLP: 'Chilean Peso', COP: 'Colombian Peso', PEN: 'Peruvian Sol', NZD: 'New Zealand Dollar' };
  const flag = (code) => String.fromCodePoint(...code.slice(0, 2).split('').map((c) => 0x1F1E6 + c.charCodeAt(0) - 65));
  const PRESET_COLORS = { systemRed: '#FF3B30', systemOrange: '#FF9500', systemYellow: '#FFCC00', systemGreen: '#34C759', systemMint: '#00C7BE', systemTeal: '#30B0C7', systemCyan: '#32ADE6', systemBlue: '#007AFF', systemIndigo: '#5856D6', systemPurple: '#AF52DE', systemPink: '#FF2D55', systemBrown: '#A2845E', systemGray: '#8E8E93' };
  const PRESET_ICONS = ['tag', 'shopping-cart', 'shopping-bag', 'credit-card', 'banknotes', 'home', 'truck', 'building-storefront', 'briefcase', 'academic-cap', 'book-open', 'pencil', 'musical-note', 'ticket', 'sparkles', 'heart', 'beaker', 'bolt', 'fire', 'gift', 'cake', 'wrench', 'paint-brush', 'scissors', 'phone', 'envelope', 'wifi', 'flag', 'star', 'calendar'];

  // ======================================================================
  // Street figures on section headers (StreetLoopView in StreetCast.swift, ported)
  // ======================================================================
  const FIG_BOX = { cyclist: [-13, -27, 26, 27], snacker: [-8, -27, 16, 27], lamp: [-16, -42, 32, 42] };
  function cyclist(g, color, ph) {
    const ln = (x1, y1, x2, y2, w) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = color; g.stroke(); };
    [-7, 7].forEach((cx) => {
      g.beginPath(); g.arc(cx, -4.5, 4.3, 0, Math.PI * 2); g.lineWidth = 1.4; g.strokeStyle = color; g.stroke();
      if (ph != null) { const dx = Math.cos(ph) * 4, dy = Math.sin(ph) * 4; ln(cx - dx, -4.5 - dy, cx + dx, -4.5 + dy, 0.7); }
    });
    [[-7, -4.5, -1, -4.5, 1.4], [-1, -4.5, 4, -11, 1.4], [-1, -4.5, -3, -12, 1.4], [4, -11, 7, -4.5, 1.4], [-4.5, -12, -1.5, -12, 1.6], [-2, -12, 1, -19, 4.4], [0.5, -17.5, 5, -12, 2]].forEach((a) => ln(...a));
    if (ph != null) {
      const fx = -1 + Math.cos(ph) * 2.6, fy = -4.5 + Math.sin(ph) * 2.6, kx = (fx - 2) / 2 + 1.5, ky = (fy - 12) / 2 - 1;
      ln(-2, -12, kx, ky, 2.4); ln(kx, ky, fx, fy, 2.4);
    } else { ln(-2, -12, 0, -6, 2.4); ln(0, -6, -1, -4.5, 2.4); }
    g.beginPath(); g.arc(2.2, -22.6, 3, 0, Math.PI * 2); g.fillStyle = color; g.fill();
  }
  // A figure paces a lane after the header text; a lamp can stand at its end. Decoration only.
  function streetLane(lane) {
    const fig = lane.dataset.fig, reach = +lane.dataset.reach || 0.55, lamp = lane.dataset.lamp === '1';
    const H = 22, scale = H / 27, LAMP_H = H * 1.8;
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    lane.appendChild(cv);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    let t0 = null, connected = false, laneW = 0;
    const frame = (ts) => {
      if (!lane.isConnected) { if (connected) return; requestAnimationFrame(frame); return; }
      connected = true;
      const phone = lane.closest('.phone');
      const pw = phone ? phone.offsetWidth : 393;
      const left = phone ? lane.getBoundingClientRect().left - phone.getBoundingClientRect().left : 0;
      const w = Math.max(0, Math.min(lane.clientWidth, pw * reach - left));
      if (w !== laneW) { laneW = w; cv.width = Math.ceil(lane.clientWidth * dpr); cv.height = Math.ceil((LAMP_H + 4) * dpr); cv.style.width = lane.clientWidth + 'px'; cv.style.height = (LAMP_H + 4) + 'px'; }
      if (t0 == null) t0 = ts;
      const still = reduceMotion();
      const t = still ? 0 : (ts - t0) / 1000;
      const g = cv.getContext('2d');
      const color = getComputedStyle(lane).color;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      const base = LAMP_H + 3; // feet line inside the canvas
      const lampSmall = FIG_BOX.lamp[2] * H / FIG_BOX.lamp[3];
      if (lamp && window.StreetCast) {
        const k = LAMP_H / FIG_BOX.lamp[3], tallW = FIG_BOX.lamp[2] * k;
        const x = Math.max(0, w - lampSmall) + lampSmall / 2 - tallW / 2;
        g.save(); g.translate(x - FIG_BOX.lamp[0] * k, base); g.scale(k, k); StreetCast.lamp(g, color); g.restore();
      }
      const box = FIG_BOX[fig], fw = box[2] * scale;
      const room = Math.max(0, w - (lamp ? lampSmall * 0.6 : 0) - fw);
      const speed = fig === 'cyclist' ? 26 : 14;
      let x = 0, dir = 1;
      if (!still && room > 4) { const period = 2 * room / speed, u = (t % period) / period; if (u < 0.5) x = room * u * 2; else { x = room * (1 - (u - 0.5) * 2); dir = -1; } }
      g.save(); g.translate(x, base);
      if (dir < 0 && fig === 'cyclist') { g.translate(fw, 0); g.scale(-1, 1); }
      g.scale(scale, scale); g.translate(-box[0], 0);
      if (fig === 'cyclist') cyclist(g, color, still ? null : t * 6);
      else if (window.StreetCast) StreetCast.person(g, 0, 0, { walk: !still, ph: still ? 3.5 : t * 6, dir, eat: true, scale: 1 }, color, false);
      g.restore();
      running = !still;
      if (running) requestAnimationFrame(frame);
    };
    let running = true;
    // the shell fires cenzio-motion when Reduce Motion changes: redraw still, or start pacing again
    const onMotion = () => { if (!lane.isConnected) { window.removeEventListener('cenzio-motion', onMotion); return; } if (!running) { running = true; requestAnimationFrame(frame); } };
    window.addEventListener('cenzio-motion', onMotion);
    requestAnimationFrame(frame);
  }
  const lanesIn = (root) => { root.querySelectorAll('.ss-lane').forEach(streetLane); return root; };

  // Light mode: the still day city, blurred, behind the Settings list (SettingsView.lightCityBackground).
  const DAY_CITY = (() => {
    // a thin day skyline band behind the large title; no sun, no water
    let towers = '';
    const hs = [60, 86, 48, 104, 74, 118, 66, 92, 52, 112, 80, 58, 98, 70];
    let x = -6;
    hs.forEach((h, i) => { const w = 22 + (i * 7) % 18; towers += `<rect x="${x}" y="${170 - h}" width="${w}" height="${h + 10}" fill="rgb(30,37,52)"/>`; x += w + 4; });
    return `<svg viewBox="0 0 393 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
      <linearGradient id="ssSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(78,130,200)"/><stop offset="1" stop-color="rgb(150,185,222)"/></linearGradient></defs>
      <rect width="393" height="180" fill="url(#ssSky)"/>${towers}</svg>`;
  })();
  function cityGround(root) {
    let n = 0;
    const put = () => {
      const page = root.closest('.page');
      if (!page) { if (n++ < 40) setTimeout(put, 50); return; }
      if (!page.querySelector(':scope > .ss-city')) { const d = document.createElement('div'); d.className = 'ss-city'; d.innerHTML = DAY_CITY; page.insertBefore(d, page.firstChild); }
    };
    put();
    return root;
  }

  // ======================================================================
  // Settings root (tab 3)
  // ======================================================================
  function avatarHtml(size, fontSize, quietWhenSignedOut) {
    const u = S().user || {};
    if (u.photo) return `<span class="ss-avatar" style="width:${size}px;height:${size}px"><img src="${esc(u.photo)}" alt=""></span>`;
    const src = u.signedIn ? (u.name || u.email || '') : '';
    const initial = src.trim().charAt(0).toUpperCase();
    if (!u.signedIn) return `<span class="ss-avatar ss-quiet" style="width:${size}px;height:${size}px">${ic('user', size * 0.42)}</span>`;
    return `<span class="ss-avatar" style="width:${size}px;height:${size}px;font-size:${fontSize}px">${initial ? esc(initial) : ic('user', size * 0.42)}</span>`;
  }
  const accountTitle = () => { const u = S().user || {}; return (u.signedIn && ((u.name || '').trim() || (u.email || '').trim())) || 'Apple ID'; };

  // The icons the iPhone shows on this page (SF Symbols, not the outline set used elsewhere), redrawn as lines.
  const SF = {
    wallet: '<path d="M4.7 9.2H18a2 2 0 0 1 2 2v7.3a2 2 0 0 1-2 2H4.8a2 2 0 0 1-2-2v-8.9c0-1 .6-1.8 1.6-2.1L15 4.3c1-.3 1.8.3 1.8 1.3v3.6M22 13.2h-4.2a1.7 1.7 0 0 0 0 3.4H22z"/><circle cx="18.2" cy="14.9" r=".5"/>',
    pie: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.5 6.3M12 12l8-4.2"/>',
    tag: '<path d="M13.6 3.4h4.7a2.3 2.3 0 0 1 2.3 2.3v4.7c0 .6-.2 1.2-.7 1.600l-8 8a2 2 0 0 1-2.8 0l-5.1-5.100a2 2 0 0 1 0-2.800l8-8c.4-.5 1-.7 1.6-.7Z"/><circle cx="16.4" cy="7.6" r=".7" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path stroke-width="1.5" d="M12 6.800v10.400M14.6 9.600c-.2-1-1.2-1.6-2.6-1.600s-2.5.7-2.5 1.900c0 2.7 5.3 1.3 5.3 4.1 0 1.2-1.2 2-2.8 2s-2.7-.7-2.9-1.8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><path d="M12 3v18M3 12h18M4.8 7.200h14.400M4.8 16.800h14.4" stroke-width="1.6"/>',
    night: '<path d="M9.6 6.200a8 8 0 1 0 10 10.200A8.3 8.3 0 0 1 9.6 6.200Z"/><path fill="currentColor" stroke="none" d="M19 6.600c.3 2.4.9 3 3.3 3.3-2.4.3-3 .9-3.3 3.3-.3-2.4-.9-3-3.3-3.3 2.4-.3 3-.9 3.3-3.300ZM14.8 1.800c.2 1.7.7 2.2 2.4 2.4-1.7.2-2.2.7-2.4 2.4-.2-1.7-.7-2.2-2.4-2.4 1.7-.2 2.2-.7 2.4-2.400Z"/>',
    up: '<path d="M9 8.800H7a2.2 2.2 0 0 0-2.2 2.200v8.200A2.2 2.2 0 0 0 7 21.400h10a2.2 2.2 0 0 0 2.2-2.200V11A2.2 2.2 0 0 0 17 8.800h-2M12 15V2.600M8.6 5.8 12 2.400l3.4 3.4"/>',
    down: '<path d="M9 8.800H7a2.2 2.2 0 0 0-2.2 2.200v8.200A2.2 2.2 0 0 0 7 21.400h10a2.2 2.2 0 0 0 2.2-2.200V11A2.2 2.2 0 0 0 17 8.800h-2M12 2.600V16M8.6 12.800l3.4 3.4 3.4-3.4"/>',
    box: '<path d="M3.4 4.400h17.200v4H3.400zM5 8.400v9.800a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.400M9.4 12.200h5.2"/>',
    mail: '<rect x="2" y="4.8" width="20" height="14.6" rx="2.4"/><path d="m2.8 6 7.6 7a2.4 2.4 0 0 0 3.2 0l7.6-7M2.9 18.400l6.2-6.200M21.1 18.400l-6.2-6.2" stroke-width="1.6"/>',
    star: '<path d="m12 2.8 2.6 6.3 6.8.5-5.2 4.4 1.6 6.6-5.8-3.6-5.8 3.6 1.6-6.6-5.2-4.4 6.8-.5z"/>',
    hand: '<path d="M6 12.600V6.400a1.4 1.4 0 0 1 2.8 0v4.4-6.600a1.4 1.4 0 0 1 2.8 0v6.2-7a1.4 1.4 0 0 1 2.8 0v7.4-5a1.4 1.4 0 0 1 2.8 0v8.400l1.5-2.500c1-1.5 2.9-.6 2.3 1l-2 5c-1 2.5-2.8 4.1-6 4.1-4.4 0-7-2.6-7-7z"/>',
  };
  const sfTile = (name) => `<span class="ss-ic"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SF[name]}</svg></span>`;
  const sfChev = `<span class="ss-chev"><svg width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.3 1.3 5.2 5.2-5.2 5.2"/></svg></span>`;
  const sfUpDown = `<span class="ss-updown"><svg width="11" height="16" viewBox="0 0 11 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m1.5 5.5 4-4 4 4M1.5 10.500l4 4 4-4"/></svg></span>`;
  // `link`: a button row, which iOS tints blue (title, value and chevron).
  const rootRow = (o) => `<div class="ss-row pressable${o.link ? ' ss-tint' : ''}" data-act="${o.act}" role="button" tabindex="0">${sfTile(o.icon)}<span class="ss-t">${esc(o.title)}</span>${o.detail ? `<span class="ss-d">${esc(o.detail)}</span>` : ''}${o.right || ''}${o.chevron ? sfChev : ''}</div>`;

  App.register('settings', {
    title: 'Settings',
    largeTitle: true,
    tab: 3,
    live: true,
    navRight: () => skyButton(),
    render(params, ctx) {
      const st = set();
      const salary = currentSalary();
      const spent = monthSpent();
      const left = salary - spent;
      const activeBudgets = cats().filter((c) => limitOf(c) > 0).length;
      const lang = (LANGS.find((l) => l[0] === st.language) || LANGS[0])[1];
      const delCount = (S().deleted || []).length;
      const over = salary > 0 && left < 0;
      const money = `<div class="ss-row ss-money pressable ss-noicon${over ? ' ss-over' : ''}" data-act="salary" role="button">
          <span class="ss-lbl">${salary > 0 ? (over ? 'Over your income' : 'Left this month') : 'Spent this month'}</span>
          <span class="ss-big" data-fit="22">${unitAmount(salary > 0 ? Math.abs(left) : spent)}</span>
          ${salary > 0
            ? `<div class="ss-bar"><i style="width:${Math.min(100, Math.max(0, (spent / salary) * 100))}%"></i></div>
               <div class="ss-cap"><span>${esc(fmtF('Spent %@', fmt(spent)))}</span><span>${esc(fmtF('Income %@', fmt(salary)))}</span></div>`
            : '<span class="ss-cap">Add your monthly income to see what is left.</span>'}
        </div>`;
      const html = `<div class="ss-page ss-root">
        <div class="ss-group" style="margin-top:4px">
          <div class="ss-row ss-acc ss-tint pressable" data-act="account" role="button">${avatarHtml(52, 26)}<span class="ss-t2"><b>${esc(accountTitle())}</b></span>${sfChev}</div>
        </div>

        <div class="ss-sec-h ss-street"><span>Money</span><span class="ss-lane" data-fig="cyclist" data-reach=".55" data-lamp="1"></span></div>
        <div class="ss-group">
          ${money}
          ${rootRow({ link: true, icon: 'wallet', title: 'Monthly Salary', detail: salary > 0 ? fmt(salary) : 'Not Set', chevron: true, act: 'salary' })}
          ${rootRow({ link: true, icon: 'pie', title: 'Budgets', detail: activeBudgets > 0 ? fmtF('%d active', activeBudgets) : '', chevron: true, act: 'budgets' })}
          ${rootRow({ icon: 'tag', title: 'Categories', detail: cats().length ? String(cats().length) : '', chevron: true, act: 'categories' })}
          ${rootRow({ link: true, icon: 'coin', title: 'Currency', detail: st.currency || 'UZS', chevron: true, act: 'currency' })}
        </div>

        <div class="ss-sec-h">App</div>
        <div class="ss-group">
          ${rootRow({ icon: 'globe', title: 'Language', right: `<span class="ss-pick">${esc(lang)}${sfUpDown}</span>`, act: 'language' })}
          <div class="ss-row ss-static">${sfTile('night')}<span class="ss-t">Use iPhone appearance</span><input type="checkbox" class="toggle" data-auto ${(st.appearance || 'system') === 'system' ? 'checked' : ''} aria-label="Use iPhone appearance"></div>
        </div>

        <div class="ss-sec-h ss-street"><span>Your data</span><span class="ss-lane" data-fig="snacker" data-reach=".45"></span></div>
        <div class="ss-group">
          ${rootRow({ link: true, icon: 'up', title: 'Export', chevron: true, act: 'export' })}
          ${rootRow({ link: true, icon: 'down', title: 'Import', chevron: true, act: 'import' })}
          ${rootRow({ link: true, icon: 'box', title: 'Recently deleted', detail: delCount ? String(delCount) : '', chevron: true, act: 'deleted' })}
        </div>

        <div class="ss-group" style="margin-top:34px">
          ${row({ title: 'Clear data', center: true, red: true, act: 'clear' })}
        </div>

        <div class="ss-sec-h">Help</div>
        <div class="ss-group">
          ${rootRow({ link: true, icon: 'mail', title: 'Email Support', act: 'email' })}
          ${rootRow({ link: true, icon: 'star', title: 'Rate Cenzio', act: 'rate' })}
          ${rootRow({ link: true, icon: 'hand', title: 'Privacy Policy', chevron: true, act: 'privacy' })}
        </div>
        <div class="ss-foot" style="text-align:center;margin-top:22px">Cenzio 2.0</div>
      </div>`;
      const root = cityGround(lanesIn(fitText(mount(html, {
        account: () => App.push('settings-account'),
        salary: () => App.present('monthly-salary', {}, { style: 'sheet', detents: ['large'] }),
        budgets: () => App.push('budget-settings'),
        categories: () => App.push('settings-categories'),
        currency: () => { curQuery = ''; App.push('settings-currency'); },
        language: (t) => menu(t, LANGS.map(([code, name]) => ({ label: name, checked: (st.language || 'en') === code, onTap: () => Store.setSetting('language', code) }))),
        export: () => { exportState = null; App.push('settings-export'); },
        import: () => { importState = null; App.push('settings-import'); },
        deleted: () => App.push('deleted-expenses'),
        clear: () => { clearSel = new Set(); clearErr = null; App.push('settings-clear'); },
        email: () => App.toast('Opens Mail to umidjon.muydinov@icloud.com'),
        rate: () => App.present('settings-rate', {}, { style: 'sheet', detents: ['medium'] }),
        privacy: () => App.push('settings-privacy'),
      }))));
      const auto = root.querySelector('[data-auto]');
      auto.addEventListener('change', () => { const on = auto.checked; setTimeout(() => setAppearance(on ? 'system' : App.theme()), 220); });
      return root;
    },
  });

  function setAppearance(mode) {
    const dark = mode === 'dark' || (mode === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    App.setTheme(dark ? 'dark' : 'light'); // resets the in-app choice, so the choice is stored after it
    Store.setSetting('appearance', mode);
  }

  // ---------- Appearance: one button at the top right, the sun by day and the moon by night ----------
  // The app's own outline icons in its round glass button. A tap turns one into the other and the new theme opens
  // in a circle from the button; then the sun lights the page, or stars fly behind the cards.
  const ease = (v) => 1 - Math.pow(1 - Math.min(Math.max(v, 0), 1), 3);
  const clock = () => performance.now() / 1000;
  let turnedAt = -9; // when the icon last turned, in seconds
  function flyingStar(g, x, y, len, alpha, width) { // heads down and to the left, the tail behind it
    const dx = len * .86, dy = -len * .5, grad = g.createLinearGradient(x, y, x + dx, y + dy);
    grad.addColorStop(0, `rgba(255,255,255,${alpha})`); grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = grad; g.lineWidth = width || 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke();
    g.fillStyle = `rgba(255,255,255,${alpha})`; g.beginPath(); g.arc(x, y, (width || 1.6) * .9, 0, 7); g.fill();
  }
  // Heroicons sun, with its eight rays as separate lines so they can shine, and Heroicons moon.
  const SKY_SUN = `<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.75"/><g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<g transform="rotate(${i * 45} 12 12)"><path d="M12 5.25V3"/></g>`).join('')}</g></svg>`;
  const SKY_MOON = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z"/></svg>';
  function skyButton() {
    const dark = App.theme() === 'dark';
    const btn = UI.navButton({ icon: 'moon', round: true, title: dark ? 'Dark. Switch to light' : 'Light. Switch to dark', onTap: () => turnSky(btn) });
    btn.classList.add('ss-skybtn', dark ? 'is-moon' : 'is-sun');
    if (clock() - turnedAt < .3) btn.classList.add('turn');
    btn.innerHTML = SKY_SUN + SKY_MOON;
    return btn;
  }
  function turnSky(btn) {
    const mode = App.theme() === 'dark' ? 'light' : 'dark';
    const page = btn.closest('.page'), screen = btn.closest('.screen'), sr = screen.getBoundingClientRect(), k = sr.width / screen.offsetWidth, br = btn.getBoundingClientRect();
    const at = { x: (br.left + br.width / 2 - sr.left) / k, y: (br.top + br.height / 2 - sr.top) / k };
    const apply = () => { turnedAt = clock(); setAppearance(mode); };
    if (reduceMotion()) { apply(); return; }
    const after = () => { if (mode === 'dark') starsFly(screen, page); };
    if (!document.startViewTransition) { apply(); after(); return; }
    screen.style.viewTransitionName = 'phone';
    document.documentElement.classList.add('ss-sky-change');
    const vt = document.startViewTransition(async () => { apply(); await Promise.resolve(); await Promise.resolve(); });
    vt.ready.then(() => {
      const far = Math.hypot(Math.max(at.x, screen.offsetWidth - at.x), Math.max(at.y, screen.offsetHeight - at.y)) * k;
      document.documentElement.animate({ clipPath: [`circle(${22 * k}px at ${at.x * k}px ${at.y * k}px)`, `circle(${far}px at ${at.x * k}px ${at.y * k}px)`] },
        { duration: 700, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'both', pseudoElement: '::view-transition-new(phone)' });
    }).catch(() => {});
    vt.finished.finally(() => { screen.style.viewTransitionName = ''; document.documentElement.classList.remove('ss-sky-change'); after(); });
  }
  function skyLayer(host, before, w, h, seconds, draw) {
    document.querySelectorAll('.ss-skyfx').forEach((e) => e.remove());
    const cv = document.createElement('canvas'), dpr = window.devicePixelRatio || 1, t0 = clock();
    cv.className = 'ss-skyfx'; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    host.insertBefore(cv, before);
    const frame = () => {
      const t = clock() - t0; if (t > seconds || !cv.isConnected) { cv.remove(); return; }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); draw(g, t); requestAnimationFrame(frame);
    };
    frame();
  }
  // Stars fly across the page behind the cards, so the text stays readable.
  function starsFly(phone, page) {
    if (!page) return;
    const w = phone.offsetWidth, h = phone.offsetHeight, rnd = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
    skyLayer(page, page.firstChild, w, h, 3.4, (g, t) => {
      const fade = Math.min(t / .4, 1) * Math.min((3.4 - t) / .9, 1);
      for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(238,241,246,${(fade * (.35 + .35 * Math.sin(t * 4 + i * 1.7))).toFixed(3)})`; g.beginPath(); g.arc(rnd(i, 1) * w, rnd(i, 2) * h, .6 + rnd(i, 3) * .8, 0, 7); g.fill(); }
      for (let i = 0; i < 9; i++) {
        const p = (t - i * .24) / (.75 + rnd(i, 4) * .35); if (p <= 0 || p >= 1) continue;
        const x0 = w * (.35 + .85 * rnd(i, 5)), y0 = h * (-.05 + .62 * rnd(i, 6)), go = 330 * ease(p) * .9;
        flyingStar(g, x0 - go * .86, y0 + go * .5, 50 + 45 * Math.sin(p * Math.PI), Math.sin(p * Math.PI) * .95);
      }
    });
  }

  // ======================================================================
  // Account
  // ======================================================================
  App.register('settings-account', {
    title: 'Account',
    live: true,
    render(params, ctx) {
      const u = S().user || {};
      const signed = !!u.signedIn;
      const email = signed && u.email && u.email !== accountTitle() ? u.email : '';
      const html = `<div class="ss-page">
        <div class="ss-profile">
          <span style="position:relative;cursor:pointer" data-act="photo" role="button" aria-label="Choose photo">
            ${avatarHtml(84, 42, true)}
            <span class="ss-cam">${ic('camera', 14, { sw: 2 })}</span>
          </span>
          <div class="ss-name ss-display">${esc(signed ? accountTitle() : 'Not signed in')}</div>
          ${email ? `<div class="ss-mail">${esc(email)}</div>` : ''}
        </div>
        ${signed ? `
          <div class="ss-group">${row({ title: 'Sign Out', center: true, red: true, act: 'signout' })}</div>
          <div class="ss-foot">Your expenses are stored on this iPhone and in your own iCloud. Signing out doesn't delete them.</div>
          <div class="ss-group" style="margin-top:34px">${row({ title: 'Delete Account', center: true, red: true, act: 'delete' })}</div>
          <div class="ss-foot">Deletes your Cenzio account and all your data on this iPhone and in iCloud, on every device. This can't be undone.</div>
        ` : `
          <div class="ss-apple pressable" data-act="signin" role="button"><svg width="16" height="19" viewBox="0 0 17 20" fill="currentColor" aria-hidden="true"><path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.9 3.4-.9s2 .9 3.4.8c1.4 0 2.3-1.3 3.1-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-2.9-4.2zM11.6 3c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>Sign in with Apple</div>
          <div class="ss-foot">Cenzio works fully without an account. Signing in only turns on iCloud sync between your devices.</div>
        `}
      </div>`;
      return mount(html, {
        photo: (t) => {
          const items = [{ label: 'Choose photo', icon: 'photo', onTap: () => App.present('settings-crop', {}, { style: 'cover' }) }];
          if (u.photo) items.push({ label: 'Remove photo', icon: 'trash', destructive: true, onTap: () => Store.setUser({ photo: null }) });
          menu(t, items, { center: true });
        },
        signin: () => Store.setUser({ signedIn: true, name: u.name || 'Aziz Karimov', email: u.email || 'aziz.k@icloud.com' }),
        signout: () => App.alert({
          title: 'Sign out of Cenzio?',
          message: 'Your expenses stay on this iPhone, and you can keep using Cenzio without an account.',
          actions: [{ label: 'Cancel', style: 'cancel' }, { label: 'Sign Out', style: 'destructive', onTap: () => { App.pop(); setTimeout(() => Store.setUser({ signedIn: false }), 350); } }],
        }),
        delete: (t) => App.alert({
          title: 'Delete your account?',
          message: "All expenses, categories, budgets and settings will be deleted from this iPhone and from iCloud on all your devices. This can't be undone.",
          actions: [{ label: 'Cancel', style: 'cancel' }, {
            label: 'Delete', style: 'destructive', onTap: () => faceID(t, () => {
              Store.clearAll();
              cats().slice().forEach((c) => Store.deleteCategory(c.id));
              Store.setSetting('spendingGoals', []); Store.setSetting('salaries', {}); Store.setSetting('salary', 0);
              Store.setUser({ signedIn: false, photo: null });
              App.pop();
            }),
          }],
        }),
      });
    },
  });

  // Profile photo crop: a sample photo inside a circle; drag to move, wheel or pinch to zoom.
  const SAMPLE_PHOTO = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
      <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A4A"/><stop offset=".6" stop-color="#E9845C"/><stop offset="1" stop-color="#F6C57B"/></linearGradient></defs>
      <rect width="600" height="800" fill="url(#s)"/>
      <circle cx="430" cy="250" r="60" fill="#FFE2A8" opacity=".85"/>
      <path d="M0 620 L90 540 L160 590 L250 500 L340 580 L420 520 L520 600 L600 560 L600 800 L0 800Z" fill="#2A2238" opacity=".7"/>
      <circle cx="300" cy="400" r="92" fill="#3A2A26"/><circle cx="300" cy="420" r="80" fill="#C98E6B"/>
      <path d="M220 395 Q300 300 380 395 Q370 340 300 330 Q230 340 220 395Z" fill="#241815"/>
      <path d="M150 800 Q160 560 300 540 Q440 560 450 800Z" fill="#05070D"/>
      <circle cx="272" cy="425" r="6" fill="#241815"/><circle cx="328" cy="425" r="6" fill="#241815"/>
      <path d="M280 462 Q300 476 320 462" stroke="#241815" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`);

  App.register('settings-crop', {
    title: '',
    chrome: false,
    statusBar: 'light',
    render(params, ctx) {
      const root = mount(`<div class="ss-crop"><img src="${SAMPLE_PHOTO}" alt="" draggable="false"><div class="ss-mask"></div><div class="ss-crop-hint">Move and Scale</div>
        <div class="ss-crop-bar"><button data-act="cancel">Cancel</button><button data-act="use" class="ss-bold">Choose</button></div></div>`, {
        cancel: () => App.dismiss(),
        use: () => {
          let url = SAMPLE_PHOTO;
          try {
            const c = document.createElement('canvas'); c.width = c.height = 256;
            const g = c.getContext('2d');
            const k = (256 / D) * (base * st.scale);
            g.translate(128 + st.x * (256 / D), 128 + st.y * (256 / D));
            g.drawImage(img, -300 * k, -400 * k, 600 * k, 800 * k);
            url = c.toDataURL('image/jpeg', 0.85);
          } catch (e) { /* keep the sample as is */ }
          Store.setUser({ photo: url });
          App.dismiss();
        },
      });
      const box = root.firstElementChild;
      const img = box.querySelector('img');
      const mask = box.querySelector('.ss-mask');
      const st = { scale: 1, x: 0, y: 0 };
      let D = 340, base = 340 / 600;
      const apply = () => {
        const k = base * st.scale;
        const maxX = Math.max(0, (600 * k - D) / 2), maxY = Math.max(0, (800 * k - D) / 2);
        st.x = Math.max(-maxX, Math.min(maxX, st.x)); st.y = Math.max(-maxY, Math.min(maxY, st.y));
        img.style.width = 600 * k + 'px'; img.style.height = 800 * k + 'px';
        img.style.transform = `translate(calc(-50% + ${st.x}px), calc(-50% + ${st.y}px))`;
      };
      const layout = () => {
        const w = box.clientWidth || 393;
        D = Math.min(w - 40, 340); base = D / 600;
        Object.assign(mask.style, { width: D + 'px', height: D + 'px', marginLeft: -D / 2 + 'px', marginTop: -D / 2 + 'px' });
        apply();
      };
      requestAnimationFrame(layout);
      const pts = new Map(); let last = null, pinch0 = null;
      box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; box.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; });
      box.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) {
          const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (pinch0) { st.scale = Math.max(1, Math.min(5, pinch0.s * d / pinch0.d)); } else pinch0 = { d, s: st.scale };
        } else if (last) { st.x += e.clientX - last[0]; st.y += e.clientY - last[1]; last = [e.clientX, e.clientY]; }
        apply();
      });
      const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; last = null; };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
      box.addEventListener('wheel', (e) => { e.preventDefault(); st.scale = Math.max(1, Math.min(5, st.scale * (e.deltaY < 0 ? 1.08 : 0.93))); apply(); }, { passive: false });
      return root;
    },
  });

  // ======================================================================
  // Currency
  // ======================================================================
  let curQuery = '';
  App.register('settings-currency', {
    title: 'Currency',
    render(params, ctx) {
      const sel = set().currency || 'UZS';
      const curRow = (code) => `<div class="ss-row pressable ss-noicon" data-act="pick" data-id="${code}" role="button">
          <span class="ss-flag">${flag(code)}</span><span class="ss-t">${esc(CUR_NAMES[code])}</span><span class="ss-d">${code}</span>
          <span class="ss-check ${code === sel ? '' : 'off'}">${ic('check', 18, { sw: 2.4 })}</span></div>`;
      const root = mount(`<div class="ss-page">
        <div class="search-field ss-search">${ic('magnifying-glass', 17)}<input type="search" placeholder="Search currencies" value="${esc(curQuery)}" aria-label="Search currencies"></div>
        <div class="ss-list"></div></div>`, {
        pick: (t) => {
          const code = t.dataset.id;
          root.querySelectorAll('.ss-check').forEach((c) => c.classList.add('off'));
          const c = t.querySelector('.ss-check'); if (c) c.classList.remove('off');
          Store.setSetting('currency', code);
          setTimeout(() => App.pop(), 180);
        },
      });
      const list = root.querySelector('.ss-list');
      const input = root.querySelector('input');
      const paint = () => {
        const q = curQuery.trim().toLowerCase();
        if (!q) {
          list.innerHTML = `<div class="ss-sec-h">Selected</div><div class="ss-group">${curRow(sel)}</div>` + REGIONS.map(([name, codes]) => `<div class="ss-sec-h">${name}</div><div class="ss-group">${codes.split(' ').filter((c) => c !== sel).map(curRow).join('')}</div>`).join('');
        } else {
          const hits = Object.keys(CUR_NAMES).filter((c) => c.toLowerCase().includes(q) || CUR_NAMES[c].toLowerCase().includes(q));
          list.innerHTML = hits.length ? `<div class="ss-group" style="margin-top:12px">${hits.map(curRow).join('')}</div>` : `<div class="ss-empty"><b>No Results</b>Check the spelling or try a new search.</div>`;
        }
      };
      input.addEventListener('input', () => { curQuery = input.value; paint(); });
      paint();
      return root;
    },
  });

  // ======================================================================
  // Categories (list + editor sheet)
  // ======================================================================
  App.register('settings-categories', {
    title: 'Categories',
    largeTitle: true,
    live: true,
    navRight: () => UI.navButton({ icon: 'plus', round: true, title: 'Add category', onTap: () => App.present('settings-category-edit', { id: null }, { style: 'sheet', detents: ['large'] }) }),
    render(params, ctx) {
      const list = cats();
      const root = mount(`<div class="ss-page"><div class="ss-group" style="margin-top:8px"></div></div>`);
      const group = root.querySelector('.ss-group');
      if (!list.length) {
        group.innerHTML = '<div class="ss-row ss-static ss-noicon"><span class="ss-t" style="color:var(--fg-2)">No categories yet</span></div>';
        return root;
      }
      list.forEach((c) => {
        const front = mount(row({ titleHtml: esc(c.name), chevron: true }), null).firstElementChild;
        front.insertAdjacentHTML('afterbegin', `<span class="ss-ic ss-cat" style="--c:${esc(catColor(c))}">${ic(catIcon(c), 18)}</span>`);
        front.classList.remove('ss-noicon');
        front.addEventListener('click', () => App.present('settings-category-edit', { id: c.id }, { style: 'sheet', detents: ['large'] }));
        const askDelete = () => App.actionSheet({
          title: c.name,
          actions: [{ label: 'Delete', style: 'destructive', onTap: () => Store.deleteCategory(c.id) }, { label: 'Cancel', style: 'cancel' }],
        });
        group.appendChild(swipe(front, [{ label: 'Delete', bg: 'var(--red)', onTap: askDelete }], { fullSwipe: true }));
      });
      return root;
    },
  });

  let catEdit = null; let catSaveBtn = null;
  function catEditInit(id) {
    const c = id ? cats().find((x) => x.id === id) : null;
    const colorName = c ? (Object.keys(PRESET_COLORS).find((k) => PRESET_COLORS[k].toLowerCase() === String(c.color).toLowerCase()) || null) : 'systemBlue';
    return { id, name: c ? c.name : '', icon: c ? catIcon(c) : 'tag', color: c ? (colorName ? PRESET_COLORS[colorName] : c.color) : PRESET_COLORS.systemBlue };
  }
  App.register('settings-category-edit', {
    title: (params) => (params && params.id ? 'Edit Category' : 'New Category'),
    navLeft: () => navBtn('Cancel', () => App.dismiss()),
    navRight: (params) => {
      catEdit = catEdit && catEdit.id === (params && params.id) ? catEdit : catEditInit(params && params.id);
      catSaveBtn = navBtn(catEdit.id ? 'Save' : 'Add', () => {
        const name = catEdit.name.trim(); if (!name) return;
        const dup = cats().some((x) => x.name.toLowerCase() === name.toLowerCase() && x.id !== catEdit.id);
        if (dup) { App.alert({ title: 'Invalid Name', message: 'Please enter a unique category name.', actions: [{ label: 'OK', style: 'cancel' }] }); return; }
        if (catEdit.id) Store.updateCategory(catEdit.id, { name, icon: catEdit.icon, color: catEdit.color });
        else Store.addCategory({ id: uid(), name, icon: catEdit.icon, color: catEdit.color, budget: 0 });
        App.dismiss();
      }, { bold: true, disabled: !catEdit.name.trim() });
      return catSaveBtn;
    },
    render(params, ctx) {
      catEdit = catEdit && catEdit.id === (params && params.id) ? catEdit : catEditInit(params && params.id);
      const e = catEdit;
      const root = mount(`<div class="ss-page">
        <div class="ss-group" style="margin-top:12px"><div class="ss-row ss-static ss-catprev"><span class="ss-cicon ss-ptile"></span><input class="ss-input" placeholder="Category name" value="${esc(e.name)}" autocapitalize="words" aria-label="Category name"></div></div>
        <div class="ss-sec-h">Icon</div>
        <div class="ss-group"><div class="ss-grid">${PRESET_ICONS.map((n) => `<button data-act="icon" data-n="${n}" aria-label="${n.replace(/-/g, ' ')}">${ic(n, 22)}</button>`).join('')}</div></div>
        <div class="ss-sec-h">Color</div>
        <div class="ss-group"><div class="ss-colors">${Object.entries(PRESET_COLORS).map(([k, v]) => `<button data-act="color" data-c="${v}" style="background:${v}" aria-label="${k.replace('system', '')}"></button>`).join('')}</div></div>
      </div>`, {
        icon: (t) => { e.icon = t.dataset.n; paint(); },
        color: (t) => { e.color = t.dataset.c; paint(); },
      });
      const input = root.querySelector('input');
      input.addEventListener('input', () => { e.name = input.value; if (catSaveBtn) catSaveBtn.disabled = !e.name.trim(); });
      const tile = root.querySelector('.ss-ptile');
      function paint() {
        tile.style.setProperty('--c', e.color); tile.innerHTML = ic(e.icon, 18);
        root.querySelectorAll('[data-act=icon]').forEach((b) => { b.classList.toggle('on', b.dataset.n === e.icon); });
        root.querySelectorAll('[data-act=color]').forEach((b) => { const on = b.dataset.c.toLowerCase() === String(e.color).toLowerCase(); b.classList.toggle('on', on); b.style.boxShadow = on ? `0 0 0 2px var(--card), 0 0 0 4px ${b.dataset.c}` : ''; b.innerHTML = on ? ic('check', 16, { sw: 3 }) : ''; });
      }
      paint();
      return root;
    },
    onHide() { catEdit = null; catSaveBtn = null; },
  });

  // iOS compact date picker look: a capsule with "Nov 13, 2026"; the native picker opens on tap.
  const dateLabel = (v) => (v ? new Date(v + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
  const datePill = (key, v, min) => `<label class="ss-date"><span>${esc(dateLabel(v))}</span><input type="date" data-d="${key}" value="${esc(v)}" ${min ? `min="${esc(min)}"` : ''} aria-label="${key === 'start' ? 'Start date' : 'End date'}"></label>`;
  function wireDatePills(root) {
    root.querySelectorAll('.ss-date input').forEach((i) => {
      const lab = i.previousElementSibling;
      const upd = () => { lab.textContent = dateLabel(i.value); };
      i.addEventListener('input', upd); i.addEventListener('change', upd);
      i.addEventListener('click', () => { try { i.showPicker(); } catch (e) { /* not supported */ } });
    });
  }

  // ======================================================================
  // Export (+ share sheet)
  // ======================================================================
  const EXPORT_TYPES = [['expenses', 'Expenses', 'list-bullet'], ['recurring', 'Recurring Expenses', 'arrow-path'], ['budgets', 'Budgets', 'target'], ['goals', 'Spending Goals', 'flag'], ['salaries', 'Monthly Salaries', 'calendar'], ['all', 'All Data', 'document-text']];
  const FORMATS = [['CSV', 'table-cells'], ['JSON', 'document-text'], ['PDF', 'document-text']];
  let exportState = null; let exportBtn = null;
  const exportInit = () => ({ types: new Set(['expenses']), format: 'CSV', range: false, start: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), end: new Date().toISOString().slice(0, 10), busy: false });
  App.register('settings-export', {
    title: 'Export',
    navRight: () => {
      exportState = exportState || exportInit();
      exportBtn = navBtn('Export', (b) => {
        const s = exportState; if (!s.types.size || s.busy) return;
        s.busy = true; b.disabled = true; b.style.color = 'transparent'; b.insertAdjacentHTML('beforeend', '<span class="ss-spin"></span>');
        setTimeout(() => {
          s.busy = false; b.disabled = false; b.style.color = ''; const sp = b.querySelector('.ss-spin'); if (sp) sp.remove();
          const n = now();
          const label = s.types.has('all') ? 'All' : (EXPORT_TYPES.find((t) => s.types.has(t[0])) || [0, 'Expenses'])[1].replace(/ /g, '');
          App.present('settings-share', { file: `Cenzio-${label}-${n.getFullYear()}-${pad2(n.getMonth() + 1)}-${pad2(n.getDate())}.${s.format.toLowerCase()}`, format: s.format }, { style: 'sheet', detents: ['medium', 'large'] });
        }, 1200);
      });
      exportBtn.disabled = !exportState.types.size;
      return exportBtn;
    },
    render(params, ctx) {
      const s = exportState = exportState || exportInit();
      const root = mount(`<div class="ss-page">
        <div class="ss-sec-h">Data to export</div>
        <div class="ss-group">${EXPORT_TYPES.map(([k, l, i]) => `<div class="ss-row pressable" data-act="type" data-id="${k}"><span class="ss-ic">${ic(i, 18)}</span><span class="ss-t">${l}</span><span class="ss-check" data-chk="${k}">${ic('check', 18, { sw: 2.4 })}</span></div>`).join('')}</div>
        <div class="ss-sec-h">Export format</div>
        <div class="ss-group">${FORMATS.map(([f, i]) => `<div class="ss-row pressable" data-act="fmt" data-id="${f}"><span class="ss-ic">${ic(i, 18)}</span><span class="ss-t">${f}</span><span class="ss-radio" data-radio="${f}"></span></div>`).join('')}</div>
        <div class="ss-sec-h">Date range</div>
        <div class="ss-group">
          <div class="ss-row ss-static ss-noicon"><span class="ss-t">Use Date Range</span><input type="checkbox" class="toggle" data-range ${s.range ? 'checked' : ''} aria-label="Use Date Range"></div>
          <div class="ss-dates" style="display:${s.range ? 'block' : 'none'}">
            <div class="ss-row ss-static ss-noicon"><span class="ss-t">Start Date</span>${datePill('start', s.start)}</div>
            <div class="ss-row ss-static ss-noicon"><span class="ss-t">End Date</span>${datePill('end', s.end, s.start)}</div>
          </div>
        </div>
      </div>`, {
        type: (t) => {
          const k = t.dataset.id, ind = EXPORT_TYPES.filter((x) => x[0] !== 'all').map((x) => x[0]);
          if (k === 'all') { if (s.types.has('all')) s.types.clear(); else s.types = new Set(EXPORT_TYPES.map((x) => x[0])); }
          else if (s.types.has(k)) { s.types.delete(k); s.types.delete('all'); }
          else { s.types.add(k); if (ind.every((x) => s.types.has(x))) s.types.add('all'); }
          paint();
        },
        fmt: (t) => { s.format = t.dataset.id; paint(); },
      });
      const range = root.querySelector('[data-range]'), dates = root.querySelector('.ss-dates');
      range.addEventListener('change', () => { s.range = range.checked; dates.style.display = s.range ? 'block' : 'none'; });
      wireDatePills(root);
      root.querySelectorAll('[data-d]').forEach((i) => i.addEventListener('change', () => {
        s[i.dataset.d] = i.value;
        if (i.dataset.d === 'start') { const e = root.querySelector('[data-d=end]'); e.min = i.value; if (s.end < i.value) { s.end = i.value; e.value = i.value; e.dispatchEvent(new Event('input')); } }
      }));
      function paint() {
        root.querySelectorAll('[data-chk]').forEach((c) => c.classList.toggle('off', !s.types.has(c.dataset.chk)));
        root.querySelectorAll('[data-radio]').forEach((r) => r.classList.toggle('on', r.dataset.radio === s.format));
        if (exportBtn) exportBtn.disabled = !s.types.size;
      }
      paint();
      return root;
    },
    onHide() { /* keep choices while the share sheet is up */ },
  });

  App.register('settings-share', {
    title: '',
    render(params) {
      const p = params || {};
      const kb = Math.max(2, Math.round(((S().expenses || []).length * 72) / 1024));
      const apps = [['AirDrop', '', 'airdrop'], ['Messages', 'var(--green)', 'chat'], ['Mail', '', 'envelope'], ['Notes', 'var(--taxi)', 'notes'], ['Telegram', '', 'plane']];
      return mount(`<div>
        <div class="ss-share-head"><span class="ss-file">${esc((p.format || 'CSV'))}</span><span style="flex:1;min-width:0"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.file || 'Cenzio-Expenses.csv')}</b><small>${esc(p.format || 'CSV')} document · ${kb} KB</small></span>
          <button class="ss-navbtn ss-close" data-act="close" aria-label="Close" style="width:30px;height:30px;justify-content:center;border-radius:var(--r-pill);background:var(--fill);padding:0">${ic('x-mark', 13, { sw: 2.2 })}</button></div>
        <div class="ss-apps">${apps.map(([n, bg, g]) => `<div class="ss-app" data-act="app" data-id="${n}"><i class="${bg ? '' : 'ss-neutral'}" style="${bg ? `background:${bg}` : ''}">${ic(g, 30, { sw: 1.6 })}</i>${n}</div>`).join('')}</div>
        <div class="ss-page" style="padding-top:0">
          <div class="ss-group">
            ${row({ title: 'Copy', act: 'act', data: 'Copied', right: `<span class="ss-trail">${ic('copy', 22)}</span>` })}
            ${row({ title: 'Save to Files', act: 'act', data: 'Saved to Files', right: `<span class="ss-trail">${ic('arrow-down-tray', 22)}</span>` })}
            ${row({ title: 'Print', act: 'act', data: 'Sent to printer', right: `<span class="ss-trail">${ic('printer', 22)}</span>` })}
          </div>
        </div></div>`, {
        close: () => App.dismiss(),
        app: (t) => { App.dismiss(); App.toast('Shared to ' + t.dataset.id); },
        act: (t) => { App.dismiss(); App.toast(t.dataset.id); },
      });
    },
  });

  // ======================================================================
  // Import (+ CSV format guide)
  // ======================================================================
  let importState = null;
  const SAMPLE_CSV = [
    ['Date', 'Title', 'Amount', 'Category'],
    ['2026-11-24', 'Lunch', '45000', 'Food'],
    ['2026-11-25', 'Taxi', '28000', 'Transport'],
    ['2026-11-26', 'Korzinka groceries', '186000', 'Groceries'],
  ];
  const IMPORT_ROWS = [['Lunch', 45000, 'Food'], ['Taxi', 28000, 'Transport'], ['Korzinka groceries', 186000, 'Groceries'], ['Coffee', 22000, 'Food'], ['Metro', 3000, 'Transport'], ['Pharmacy', 64000, 'Health'], ['Plov with friends', 120000, 'Food'], ['Mobile top-up', 50000, 'Bills'], ['Yandex Go', 34000, 'Transport'], ['Book', 89000, 'Shopping'], ['Somsa', 12000, 'Food'], ['Gym', 250000, 'Health']];
  App.register('settings-import', {
    title: 'Import',
    navRight: () => UI.navButton({ icon: 'information-circle', round: true, title: 'CSV Format Guide', onTap: () => App.push('settings-csv-guide') }),
    render(params, ctx) {
      const s = importState = importState || { file: null, busy: false };
      const html = `<div class="ss-page">
        <div class="ss-import-head"><span style="color:var(--accent)">${ic('arrow-down-tray', 50, { sw: 1.2 })}</span>
          <p>Import your expenses from a CSV file</p>
          <p class="ss-note">CSV import adds expenses. Budgets, goals, and app settings need to be set up separately.</p></div>
        ${s.file ? `
          <div class="ss-box" style="display:flex;align-items:center;gap:12px"><span class="ss-ic">${ic('document-text', 18)}</span><span style="flex:1;min-width:0"><b class="ss-fname">${esc(s.file)}</b><br><small class="caption">File Selected</small></span><button class="ss-link" data-act="change">Change</button></div>
          <div class="ss-box"><div style="display:flex;justify-content:space-between;align-items:baseline"><h4>Preview</h4><span class="caption">${esc(fmtF('Total Rows: %d', IMPORT_ROWS.length))}</span></div>
            <p>Detected Columns</p><div class="ss-chips" style="margin-bottom:12px">${SAMPLE_CSV[0].map((h) => `<span class="ss-chip">${h}</span>`).join('')}</div>
            <p>Sample Data (First 3 Rows)</p>
            <div class="ss-prev">${SAMPLE_CSV.slice(1).map((r) => `<div><span><b>${esc(r[1])}</b><small>${esc(r[3])} · ${esc(new Date(r[0] + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</small></span><span>${esc(fmt(+r[2]))}</span></div>`).join('')}</div></div>
          <div class="ss-cta ${s.busy ? 'ss-busy' : ''}" data-act="import">${s.busy ? '<span class="ss-spin"></span>' : ic('arrow-down-tray', 18)}${s.busy ? 'Importing...' : 'Import Expenses'}</div>
        ` : `
          <div class="ss-drop" data-act="pick"><span style="color:var(--accent)">${ic('doc-plus', 40, { sw: 1.2 })}</span><b>Select CSV File</b><small>Choose a CSV file containing your expenses</small></div>
          <div class="ss-box"><h4>How to Import</h4><p>1. Prepare your CSV file with expense data</p><p>2. Tap 'Select CSV File' to choose your file</p><p style="margin:0">3. Review the preview and tap Import</p></div>
        `}
      </div>`;
      return mount(html, {
        pick: () => App.actionSheet({ title: 'Choose a file', actions: [
          { label: 'cenzio-expenses.csv', onTap: () => { s.file = 'cenzio-expenses.csv'; ctx.rerender(); } },
          { label: 'Cancel', style: 'cancel' },
        ] }),
        change: () => { s.file = null; ctx.rerender(); },
        import: () => App.alert({
          title: 'Confirm Import',
          message: 'This will add all the expenses from the CSV file to your existing data.',
          actions: [{ label: 'Cancel', style: 'cancel' }, {
            label: fmtF('Import %d expenses', IMPORT_ROWS.length), onTap: () => {
              s.busy = true; ctx.rerender();
              setTimeout(() => {
                const byName = (n) => (cats().find((c) => c.name.toLowerCase() === n.toLowerCase()) || cats()[0] || {}).id;
                const base = Date.now();
                IMPORT_ROWS.forEach(([t, a, c], i) => Store.addExpense({ id: uid(), title: t, amount: a, categoryId: byName(c), date: new Date(base - i * 864e5 * 2).toISOString(), note: '', source: 'manual' }));
                s.busy = false; s.file = null; ctx.rerender();
                App.alert({ title: 'Import Status', message: fmtF('Successfully imported %d expenses', IMPORT_ROWS.length), actions: [{ label: 'OK', style: 'cancel', onTap: () => App.pop() }] });
              }, 1300);
            },
          }],
        }),
      });
    },
  });

  App.register('settings-csv-guide', {
    title: 'CSV Format Guide',
    largeTitle: true,
    render() {
      const fields = [['Title', 'Title, Name, Description'], ['Amount', 'Amount, Price, Cost'], ['Date', 'Date'], ['Category', 'Category, Type']];
      const tips = [['document-text', 'Column names are case-insensitive'], ['calendar', 'Dates can be in various formats (MM/DD/YYYY, YYYY-MM-DD, etc.)'], ['tag', 'Unknown categories will be auto-assigned'], ['banknotes', 'Currency symbols in amounts will be ignored']];
      return mount(`<div class="ss-page ss-info">
        <p>Learn how to format your CSV file for import</p>
        <div class="ss-sec-h">Cenzio format</div><p>The standard format with exact column names:</p>
        <table class="ss-sheet-tbl"><tr><td>Date</td><td>Title</td><td>Amount</td><td>Category</td></tr><tr><td>2026-11-24</td><td>Lunch</td><td>12000</td><td>Food</td></tr><tr><td>2026-11-25</td><td>Taxi</td><td>28000</td><td>Transport</td></tr></table>
        <div class="ss-code">Date,Title,Amount,Category</div>
        <div class="ss-sec-h">Custom format</div><p>Flexible column names that Cenzio will detect:</p>
        <div class="ss-group" style="padding:0">${fields.map(([f, n]) => `<div class="ss-row ss-static ss-noicon"><span class="ss-t">${f}</span><span class="ss-d ss-d-sm">${n}</span></div>`).join('')}</div>
        <div class="ss-code">Description,Price,Date,Type</div>
        <div class="ss-sec-h">Tips</div>
        <div class="ss-group" style="padding:0">${tips.map(([i, t]) => `<div class="ss-row ss-static"><span class="ss-ic">${ic(i, 18)}</span><span class="ss-t" style="white-space:normal;padding:8px 0">${t}</span></div>`).join('')}</div>
      </div>`);
    },
  });

  // ======================================================================
  // Clear data
  // ======================================================================
  const PARTS = [['expenses', 'Expenses'], ['deletedExpenses', 'Recently deleted'], ['categories', 'Categories'], ['budgetsAndGoals', 'Budgets and goals'], ['salaries', 'Monthly income'], ['recurring', 'Recurring expenses'], ['suggestions', 'Smart suggestions and streaks'], ['settings', 'Currency and preferences']];
  let clearSel = new Set(); let clearErr = null;
  function partCount(k) {
    const st = S();
    switch (k) {
      case 'expenses': return (st.expenses || []).length;
      case 'deletedExpenses': return (st.deleted || []).length;
      case 'categories': return (st.categories || []).length;
      case 'budgetsAndGoals': return cats().filter((c) => limitOf(c) > 0).length + goals().length;
      case 'salaries': { const m = Object.keys(set().salaries || {}).length; return m || (+set().salary > 0 ? 1 : 0); }
      case 'recurring': return (st.recurring || []).length;
      default: return null;
    }
  }
  function clearParts(parts) {
    if (PARTS.every(([k]) => parts.has(k))) { Store.clearAll(); return; }
    const st = S();
    if (parts.has('expenses')) (st.expenses || []).slice().forEach((e) => { Store.deleteExpense(e.id); Store.purgeDeleted(e.id); });
    if (parts.has('deletedExpenses')) { try { Store.purgeDeleted(); } catch (e) { (st.deleted || []).slice().forEach((d) => Store.purgeDeleted(d.id)); } }
    if (parts.has('categories')) (st.categories || []).slice().forEach((c) => Store.deleteCategory(c.id));
    if (parts.has('budgetsAndGoals')) { cats().forEach((c) => limitOf(c) > 0 && Store.updateCategory(c.id, { budget: 0 })); Store.setSetting('spendingGoals', []); }
    if (parts.has('salaries')) { Store.setSetting('salaries', {}); Store.setSetting('salary', 0); }
    if (parts.has('recurring')) (st.recurring || []).slice().forEach((r) => Store.deleteRecurring(r.id));
    if (parts.has('settings')) { Store.setSetting('currency', 'UZS'); Store.setSetting('language', 'en'); setAppearance('system'); }
  }
  App.register('settings-clear', {
    title: 'Clear data',
    render(params, ctx) {
      const root = mount(`<div class="ss-page">
        <div class="ss-group" style="margin-top:12px"><div class="ss-row ss-static ss-noicon"><span class="ss-t">Select all</span><input type="checkbox" class="toggle" data-all aria-label="Select all"></div></div>
        <div class="ss-sec-h">Choose what to delete</div>
        <div class="ss-group">${PARTS.map(([k, l]) => { const n = partCount(k); return `<div class="ss-row ss-static ss-noicon"><span class="ss-t">${l}</span>${n != null ? `<span class="ss-d">${n}</span>` : ''}<input type="checkbox" class="toggle" data-part="${k}" aria-label="${l}"></div>`; }).join('')}</div>
        <div class="ss-foot">Data already synced to iCloud stays in iCloud and on your other devices.</div>
        <div class="ss-err"></div>
        <div class="ss-group" style="margin-top:28px"><div class="ss-row ss-center ss-red ss-noicon pressable" data-act="go">Delete selected</div></div>
      </div>`, {
        go: (t) => App.alert({
          title: 'Delete selected data?',
          message: "This can't be undone on this iPhone. Face ID or your passcode is needed to delete.",
          actions: [{ label: 'Cancel', style: 'cancel' }, { label: 'Delete', style: 'destructive', onTap: () => faceID(t, () => { const p = new Set(clearSel); clearSel = new Set(); clearParts(p); App.pop(); App.toast('Data deleted'); }) }],
        }),
      });
      const all = root.querySelector('[data-all]'), parts = root.querySelectorAll('[data-part]'), go = root.querySelector('[data-act=go]');
      const err = root.querySelector('.ss-err');
      if (clearErr) err.innerHTML = `<div class="ss-group" style="margin-top:22px"><div class="ss-row ss-static ss-noicon" style="color:var(--status-red)">${esc(clearErr)}</div></div>`;
      const sync = () => {
        parts.forEach((p) => { p.checked = clearSel.has(p.dataset.part); });
        all.checked = clearSel.size === PARTS.length;
        go.classList.toggle('ss-disabled', !clearSel.size);
      };
      all.addEventListener('change', () => { clearSel = all.checked ? new Set(PARTS.map((p) => p[0])) : new Set(); sync(); });
      parts.forEach((p) => p.addEventListener('change', () => { if (p.checked) clearSel.add(p.dataset.part); else clearSel.delete(p.dataset.part); sync(); }));
      sync();
      return root;
    },
  });

  // ======================================================================
  // Rate popup (night theme card, star bump)
  // ======================================================================
  App.register('settings-rate', {
    title: '',
    render() {
      let stars = 0;
      const root = mount(`<div class="ss-rate">
        <div><h2 class="ss-display">Enjoying Cenzio?</h2><p>Tap a star to rate the app.</p></div>
        <div class="ss-stars">${[1, 2, 3, 4, 5].map((i) => `<button data-act="star" data-i="${i}" aria-label="${i}">${ic('star', 30, { sw: 1.6 })}</button>`).join('')}</div>
        <div class="ss-submit off" data-act="submit" role="button">Submit</div>
        <button class="ss-notnow" data-act="later">Not now</button>
      </div>`, {
        star: (t) => {
          stars = +t.dataset.i;
          root.querySelectorAll('[data-act=star]').forEach((b) => {
            const on = +b.dataset.i <= stars;
            b.classList.toggle('on', on);
            b.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none');
            b.classList.remove('ss-bump');
          });
          void t.offsetWidth; t.classList.add('ss-bump');
          root.querySelector('.ss-submit').classList.toggle('off', !stars);
        },
        submit: () => { App.dismiss(); App.toast(stars >= 4 ? 'Opens the App Store review page' : 'Opens Mail: Cenzio feedback (' + stars + ' stars)'); },
        later: () => App.dismiss(),
      });
      return root;
    },
  });

  // ======================================================================
  // Privacy policy (with the data map)
  // ======================================================================
  const LEAVES = [
    ['Your records', 'Your iCloud', 'solid', "Synced to the private iCloud of the account on this iPhone. Cenzio's developer cannot read it."],
    ['Voice recordings', 'Never', 'muted', 'Turned into text on this iPhone, then deleted.'],
    ['Text for AI drafts', 'Only with your OK', 'plain', "The spoken text, category names, currency and date go through Cenzio's server to OpenRouter/OpenAI. The server does not store them."],
    ['Your Apple name and email', 'Never', 'muted', "Kept in this iPhone's Keychain."],
    ['Exports', 'When you share', 'plain', 'Made only when you ask. You choose where they go.'],
    ['Tracking, ads, analytics', 'None', 'muted', 'No third-party ads or analytics. Your data is never sold.'],
  ];
  const POLICY = [
    ['wallet', 'What Cenzio stores', 'Cenzio stores the expenses, categories, budgets, spending goals, monthly salary values, recurring expenses, archived expenses, learned suggestions, and preferences you add or create in the app.'],
    ['device-phone-mobile', 'Stored on this iPhone', "Your Cenzio records are saved locally in Apple App Group storage on your device and shared only with Cenzio's own widgets."],
    ['cloud', 'iCloud sync', "Your records are copied to the private iCloud database of the iCloud account signed in on this iPhone, so your other devices with the same account stay up to date. Apple stores this data under its iCloud terms; Cenzio's developer cannot read it. Remove it in the Settings app under your name > iCloud > Manage Storage."],
    ['microphone', 'Voice recording', "Recording starts only after you hold and pull the + button, or tap a microphone, and grant permission. Audio is kept in a temporary protected file on this iPhone, transcribed locally after Stop, and deleted after transcription or cancellation. The first use may download an Apple speech model. Recorded audio is not uploaded. Keyboard dictation follows your iPhone's own settings."],
    ['arrow-up-tray', 'AI expense drafts', "The first time you use AI expense preparation, the app asks permission to send recognized text, current category names and IDs, currency, reference date and timezone through Cenzio's server to OpenRouter/OpenAI. After you agree, stopping a recording automatically sends this context for an AI draft. Past expenses, salary, budgets and audio are not sent. Provider retention policies apply; this is not a zero-retention guarantee. Cenzio's server does not store or log this text. Nothing is saved until you review and tap Save."],
    ['lock-closed', 'No keys on your iPhone', "The AI provider key stays on Cenzio's server. The app stores no AI credential and sends no account or device identifier with the request."],
    ['arrow-down-tray', 'Imports and exports', "CSV imports are read and processed on your device. Export files are created in Cenzio's local app storage only when you request an export. You decide if and where an export is shared."],
    ['user', 'Sign in with Apple', "You can use Cenzio without signing in. Signing in only syncs your expenses through your own iCloud; they stay on your devices. If you sign in, Cenzio keeps only Apple's anonymous user ID and, if you share them, your name and email, stored in this iPhone's Keychain. They are not sent to Cenzio's developer. Stop using your Apple ID with Cenzio in the Settings app under your name > Sign-In & Security."],
    ['shield-check', 'No tracking or ads', 'Cenzio does not track you across apps or websites, sell your data, show third-party ads, or include third-party analytics in the current build.'],
    ['trash', 'Delete your data', 'Clear All Data removes Cenzio records from this iPhone and resets app preferences. Copies already in your iCloud and on your other devices stay there, and exports you saved elsewhere are not deleted.', true],
  ];

  // The night street as a map of your data (simplified from PrivacyDataMap: 353 x 236 box, 16.2 s loop).
  function privacyMap() {
    const anim = !reduceMotion();
    const lit = [1, 3, 4, 6, 9, 10, 12, 15, 17, 18, 21, 23, 26, 28, 30];
    const win = (i) => ({ x: 34 + (i % 4) * 17, y: 62 + Math.floor(i / 4) * 16 });
    let wins = '';
    for (let i = 0; i < 32; i++) {
      const p = win(i);
      const on = lit.includes(i);
      const story = i === 13 || i === 19;
      wins += `<rect x="${p.x}" y="${p.y}" width="10" height="9" rx="1.5" style="fill:${on || (story && !anim) ? 'var(--window)' : 'var(--fill)'}"/>`;
      if (story && anim) wins += `<rect x="${p.x}" y="${p.y}" width="10" height="9" rx="1.5" style="fill:var(--window)" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${i === 13 ? '.36;.39;.9' : '.74;.77;.9'};1" dur="16.2s" repeatCount="indefinite"/></rect>`;
    }
    const chip = (label, x, y, toX, toY, t0) => anim ? `<g opacity="0"><rect x="-26" y="-9" width="52" height="18" rx="9" style="fill:var(--accent)"/><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="600" style="fill:var(--accent-fg)">${label}</text>
        <animateMotion dur="16.2s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;${t0};${(t0 + 0.05).toFixed(3)};1" calcMode="linear" path="M${x},${y} Q${(x + toX) / 2},${Math.min(y, toY) - 40} ${toX},${toY}"/>
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${(t0 - 0.02).toFixed(3)};${t0};${(t0 + 0.045).toFixed(3)};${(t0 + 0.06).toFixed(3)};1" dur="16.2s" repeatCount="indefinite"/></g>` : '';
    const w13 = win(13), w19 = win(19);
    const tag = (x, y, t, s, tick) => `<g transform="translate(${x},${y})">${tick ? '<rect x="0" y="15" width="14" height="1" style="fill:var(--fg-2)" opacity=".7"/>' : ''}<rect x="${tick ? 22 : 0}" y="0" width="${Math.max(t.length, s.length) * 6.4 + 16}" height="34" rx="8" style="fill:var(--card);stroke:var(--separator)"/><text x="${tick ? 30 : 8}" y="14" font-size="12" font-weight="600" style="fill:var(--fg)">${t}</text><text x="${tick ? 30 : 8}" y="28" font-size="11.5" style="fill:var(--fg-2)">${s}</text></g>`;
    return `<svg viewBox="0 0 353 236" role="img" aria-label="Your iPhone keeps every record, your iCloud syncs them, Cenzio keeps no copy">
      <rect x="0" y="206" width="353" height="1.5" style="fill:var(--fg-3)"/>
      <!-- tower: your iPhone -->
      <rect x="26" y="50" width="78" height="156" rx="3" style="fill:var(--card-2);stroke:var(--separator)"/>
      ${wins}
      <rect x="57" y="188" width="16" height="18" rx="2" style="fill:var(--window)" opacity=".85"/>
      <!-- cloud with lock: your iCloud -->
      <g transform="translate(118,10)"><path d="M14 34 a12 12 0 0 1 2-23 a16 16 0 0 1 30-2 a11 11 0 0 1 8 25 Z" style="fill:var(--card-2);stroke:var(--separator)"/>
        <g transform="translate(26,15)"><rect x="0" y="6" width="12" height="9" rx="2" style="fill:var(--fg)">${anim ? '<animate attributeName="opacity" values="1;1;.2;1;.2;1;1;.2;1;.2;1;1" keyTimes="0;.33;.345;.36;.375;.39;.72;.735;.75;.765;.78;1" dur="16.2s" repeatCount="indefinite"/>' : ''}</rect><path d="M2.5 6 v-2 a3.5 3.5 0 0 1 7 0 v2" style="fill:none;stroke:var(--fg)" stroke-width="1.6"/></g></g>
      <path d="M90 50 Q110 30 128 40" style="fill:none;stroke:var(--fg-3)" stroke-dasharray="3 3"/>
      <!-- somsa stall -->
      <g transform="translate(176,168)"><rect x="0" y="12" width="36" height="26" style="fill:var(--card-2);stroke:var(--separator)"/><path d="M-4 12 L40 12 L34 2 L2 2 Z" style="fill:var(--orange)" opacity=".85"/><circle cx="18" cy="6" r="2" style="fill:var(--window)"/></g>
      <!-- dark house: Cenzio -->
      <g transform="translate(268,150)"><path d="M0 22 L30 0 L60 22 Z" style="fill:var(--card-2);stroke:var(--separator)"/><rect x="6" y="22" width="48" height="34" style="fill:var(--card-2);stroke:var(--separator)"/><rect x="24" y="38" width="12" height="18" style="fill:var(--fill)"/><rect x="12" y="30" width="8" height="7" style="fill:var(--fill)"/><rect x="40" y="30" width="8" height="7" style="fill:var(--fill)"/></g>
      ${anim ? `<!-- taxi -->
      <g><rect x="0" y="0" width="40" height="13" rx="4" style="fill:var(--taxi)"/><rect x="9" y="-6" width="20" height="8" rx="3" style="fill:var(--taxi)"/><circle cx="9" cy="14" r="3.5" style="fill:var(--fg)"/><circle cx="31" cy="14" r="3.5" style="fill:var(--fg)"/>
        <animateTransform attributeName="transform" type="translate" dur="16.2s" repeatCount="indefinite" values="380,188;380,188;220,188;220,188;90,188;90,188;-60,188;-60,188" keyTimes="0;.38;.5;.57;.7;.84;.95;1"/></g>
      <!-- walker -->
      <g><circle cx="0" cy="-17" r="3.4" style="fill:var(--fg)"/><rect x="-2.6" y="-13" width="5.2" height="10" rx="2.4" style="fill:var(--fg)"/><rect x="-2" y="-3" width="1.6" height="7" style="fill:var(--fg)"/><rect x=".6" y="-3" width="1.6" height="7" style="fill:var(--fg)"/>
        <animateTransform attributeName="transform" type="translate" dur="16.2s" repeatCount="indefinite" values="65,204;65,204;170,204;170,204;65,204;65,204" keyTimes="0;.012;.26;.57;.82;1"/>
        <animate attributeName="opacity" values="0;1;1;0;0;1;1;0;0" keyTimes="0;.02;.56;.57;.71;.73;.82;.83;1" dur="16.2s" repeatCount="indefinite"/></g>` : ''}
      ${chip('Food', 192, 166, w13.x + 5, w13.y + 4, 0.32)}
      ${chip('Transport', 110, 172, w19.x + 5, w19.y + 4, 0.716)}
      ${tag(104, 66, 'Your iPhone', 'Every record lives here', true)}
      ${tag(190, 14, 'Your iCloud', 'Synced to your devices', false)}
      ${tag(250, 110, 'Cenzio', 'Keeps no copy', false)}
    </svg>`;
  }

  App.register('settings-privacy', {
    title: 'Privacy',
    largeTitle: true,
    render() {
      const html = `<div class="ss-page ss-priv">
        <p class="ss-lead">Your spending stays on your iPhone and in your own iCloud. Here is exactly what leaves, and when.</p>
        <div class="ss-map">${privacyMap()}</div>
        <div class="ss-sec-h ss-h">What leaves your iPhone</div>
        <div class="ss-group">${LEAVES.map(([t, s, st, d]) => `<div class="ss-leave"><div class="ss-r1"><b>${esc(t)}</b><span class="ss-status ${st}">${esc(s)}</span></div><p>${esc(d)}</p></div>`).join('')}</div>
        <div class="ss-sec-h ss-h">The full policy</div>
        <div class="ss-group">${POLICY.map(([i, t, x, destr], n) => `<div class="ss-pol ${destr ? 'ss-destr' : ''}"><div class="ss-pol-h" data-act="tog" role="button" aria-expanded="false"><span class="ss-pi">${ic(i, 18)}</span><span class="ss-t">${esc(t)}</span><span class="ss-rot">${ic('chevron-right', 13)}</span></div><div class="ss-pol-b"><div><p>${esc(x)}</p></div></div></div>`).join('')}</div>
        <div class="ss-sec-h ss-h">Questions</div>
        <p class="ss-foot ss-qtext">Write to Cenzio support about this policy or your data. Your email provider handles the message; it is used only to answer you.</p>
        <div class="ss-mailbtn pressable" data-act="mail">${ic('envelope', 18)}<span>umidjon.muydinov@icloud.com</span></div>
        <div class="ss-eff">Effective Oct 27, 2026. Covers the current version of Cenzio.</div>
      </div>`;
      return mount(html, {
        tog: (t) => { const p = t.parentElement; p.classList.toggle('open'); t.setAttribute('aria-expanded', p.classList.contains('open')); },
        mail: () => App.toast('Opens Mail to umidjon.muydinov@icloud.com'),
      });
    },
  });

  // ======================================================================
  // AI tools (MCP). The app has this view but no entry point from Settings; registered for completeness.
  // ======================================================================
  let mcpPlan = null;
  App.register('settings-mcp', {
    title: 'AI tools (MCP)',
    navRight: () => navBtn('Done', () => App.dismiss(), { bold: true }),
    render(params, ctx) {
      const ex = (S().expenses || []).slice(0, 2);
      const html = `<div class="ss-page">
        <div class="ss-group" style="margin-top:12px"><div class="ss-row ss-static"><span class="ss-ic">${ic('arrow-up-tray', 18)}</span><span class="ss-t">Manual file exchange</span></div>
          <div class="ss-row ss-static ss-noicon"><span class="ss-sub">Share an expense snapshot with your private Cenzio MCP server. Review its changes here before applying them.</span></div></div>
        <div class="ss-foot">This does not connect ChatGPT or enable live sync. Nothing is uploaded automatically.</div>
        <div class="ss-sec-h">Share with your AI</div>
        <div class="ss-group">${row({ icon: 'arrow-up-tray', title: 'Export snapshot', act: 'export' })}</div>
        <div class="ss-foot">The JSON includes expense titles, amounts, dates, categories and archived expenses. Share it only with a server or AI you trust. It does not include income, budgets or goals.</div>
        <div class="ss-group" style="margin-top:22px">${row({ icon: 'arrow-down-tray', title: 'Review AI changes', act: 'review' })}</div>
        <div class="ss-foot">Choose the operations JSON from your MCP server. Changed or duplicate records are checked before anything is saved.</div>
        ${mcpPlan ? `<div class="ss-sec-h">Changes to apply</div><div class="ss-group">
          ${mcpPlan.map((c) => `<div class="ss-row ss-static ss-noicon" style="flex-direction:column;align-items:flex-start;gap:3px;padding:10px 16px"><small style="color:${c.kind === 'Archive' ? 'var(--orange)' : 'var(--fg-2)'}">${c.kind}</small><b>${esc(c.title)}</b><span class="ss-d">${esc(fmt(c.amount))}</span></div>`).join('')}
          </div><div class="ss-cta" data-act="apply">${esc(`Apply ${mcpPlan.length} changes`)}</div>` : ''}
      </div>`;
      return mount(html, {
        export: () => App.present('settings-share', { file: 'Cenzio-MCP-snapshot.json', format: 'JSON' }, { style: 'sheet', detents: ['medium'] }),
        review: () => { mcpPlan = ex.map((e, i) => ({ kind: i ? 'Archive' : 'Update', title: e.title, amount: e.amount })); ctx.rerender(); },
        apply: () => App.actionSheet({ title: 'Apply the reviewed AI changes?', actions: [{ label: 'Apply changes', onTap: () => { const n = mcpPlan.length; mcpPlan = null; ctx.rerender(); App.alert({ title: 'AI file exchange', message: `Applied ${n} changes. Export a fresh snapshot to acknowledge them to your MCP server.`, actions: [{ label: 'OK', style: 'cancel' }] }); } }, { label: 'Cancel', style: 'cancel' }] }),
      });
    },
  });
})();
