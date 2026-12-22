/* Cenzio mockup: onboarding ("Night Tashkent") and the sign-in gate.
   Port of SmartSpend/Views/Onboarding/NightCityView.swift, Views/Theme/StreetCast.swift and
   Views/SignInGateView.swift. The city is drawn on a <canvas> in the same 390 x 500 design space,
   every motion is a function of time since the last page change, like the SwiftUI TimelineView. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ text (Localizable.xcstrings, en)
  var T = {
    welcome_line: 'Know where your money goes.',
    add_title: 'Add it\nin a second', add_body: 'Type it, say it, or scan a receipt. Cenzio fills in the rest.',
    voice_title: 'Say several\nat once', voice_body: 'One sentence, three expenses. Cenzio splits them for you.',
    smart_title: 'Categories\nthat learn you', smart_body: 'After about 10 expenses, Cenzio picks the category for you.',
    budget_title: 'See where\nit goes', budget_body: 'Set a monthly budget. Insights show what changed and why.',
    private_title: 'Only you can see it', private_body: 'No ads, no tracking. Sign in to sync between your devices.',
    budget_left: 'of this month’s budget left', daily_limit: 'Daily limit',
    tag_cinema: 'Cinema', tag_expense: 'Expense', chip_fun: 'Fun', tag_taxi_work: 'Taxi to work', tag_expense_added: 'Expense added',
    tag_groceries: 'Groceries', chip_food: 'Food', tag_iphone: 'This iPhone', tag_icloud: 'and your own iCloud',
    tag_coffee: 'Coffee', tag_taxi: 'Taxi', tag_lunch: 'Lunch', voice_line: 'coffee, taxi and lunch',
    sign_food: 'Food', sign_transport: 'Transport', sign_health: 'Health',
    sign_in: 'Sign in with Apple',
    // PRODUCT.md: "Continue without account must be as available as Sign in with Apple"
    no_account: 'Continue without account',
    sign_in_failed: "Sign in with Apple didn't complete. Please try again."
  };
  // states the mockup cannot reach by tapping: ?signin=fail (Apple returns an error), ?voice=0 (the remote
  // voice switch is off, FeatureFlags.voiceEnabled, so the voice page is not there)
  var query = new URLSearchParams(location.search);

  // ------------------------------------------------------------------ city model
  var W = 390, H = 500, HY = 380;
  var BASE = [[0, 34, 110], [30, 44, 170], [70, 30, 135], [96, 52, 220], [144, 36, 150], [176, 58, 256],
    [230, 34, 180], [260, 48, 212], [304, 30, 140], [330, 40, 186], [366, 30, 116]];
  var WEEK_TOWERS = [1, 3, 4, 5, 6, 7, 9];
  var WEEK_HEIGHTS = [112, 72, 144, 96, 212, 168, 56];
  var LIMIT = 160;
  var WIN_TAXI = { t: 5, c: 3, r: 14 }, WIN_COFFEE = { t: 3, c: 2, r: 9 }, WIN_LUNCH = { t: 7, c: 2, r: 11 };
  var SKY = {
    night: [[5, 9, 22], [13, 26, 62], [34, 58, 118]],
    dusk: [[16, 26, 70], [96, 72, 130], [244, 146, 96]],
    storm: [[8, 12, 24], [22, 32, 58], [50, 64, 98]],
    day: [[78, 130, 200], [150, 185, 222], [250, 214, 170]]
  };
  function hash(a, b, c) { var s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); }
  function fmod(a, b) { return a - b * Math.trunc(a / b); }
  var STARS = [], CLOUDS = [], DROPS = [];
  for (var i = 0; i < 90; i++) STARS.push([hash(i, 1, 2) * W, 30 + hash(i, 3, 4) * (HY - 170), 0.6 + hash(i, 5, 6) * 1.1, hash(i, 7, 8) * 6]);
  for (i = 0; i < 5; i++) CLOUDS.push([hash(i, 9, 1) * (W + 160), 70 + hash(i, 2, 9) * 110, 30 + hash(i, 4, 2) * 40]);
  for (i = 0; i < 150; i++) DROPS.push([hash(i, 6, 3), hash(i, 8, 5)]);
  function winXY(t, c, r) { return { x: t.x + 5 + c * 8, y: HY - 34 - r * 10 }; }
  function wkey(w) { return w.t + ',' + w.c + ',' + w.r; }

  var SPEC = {
    welcome: { sky: 'dusk', lit: 0.5, env: { stars: 0.35, clouds: 0.45, sun: 0.14 } },
    add: { sky: 'night', lit: 0.42, env: { stars: 1, moon: 1 } },
    voice: { sky: 'storm', lit: 0.38, env: { rain: 1, clouds: 0.8 } },
    smart: { sky: 'night', lit: 0.48, env: { stars: 1, moon: 1 } },
    budget: { sky: 'night', lit: 0.92, env: { stars: 0.6, clouds: 0.4 }, week: true },
    privacy: { sky: 'day', lit: 0, env: { clouds: 0.35, sun: 0.62 }, day: 1 }
  };
  function env(e) { return { stars: e.stars || 0, rain: e.rain || 0, clouds: e.clouds || 0, sun: e.sun || 0, moon: e.moon || 0 }; }

  // the typed voice line and the moments its three parts finish
  var VOICE = (function () {
    var text = T.voice_line, lower = text.toLowerCase(), ends = [], from = 0;
    [T.tag_coffee, T.tag_taxi, T.tag_lunch].forEach(function (w) {
      var k = lower.indexOf(w.toLowerCase(), from);
      if (k >= 0) { ends.push(k + w.length); from = k + w.length; }
    });
    if (ends.length !== 3) { var n = text.length; ends = [Math.floor(n / 3), Math.floor(2 * n / 3), n]; }
    ends[2] = text.length;
    var charT = 0.045, startDelay = 0.5, pause = 0.35;
    function doneTime(i) { return startDelay + ends[i] * charT + i * pause; }
    return {
      text: text, ends: ends,
      lightTimes: [0, 1, 2].map(function (i) { return doneTime(i) + 0.08; }),
      typed: function (t) {
        var shown = 0, start = startDelay, prev = 0;
        for (var i = 0; i < 3; i++) {
          var len = ends[i] - prev;
          var k = Math.floor(Math.max(0, (t - start) / charT));
          shown = prev + Math.min(len, k);
          if (k < len) return shown;
          start += len * charT + pause;
          prev = ends[i];
        }
        return shown;
      }
    };
  })();

  function glows(page) {
    if (page === 'add') return [[WIN_TAXI, 0.7]];
    if (page === 'voice') return [[WIN_COFFEE, VOICE.lightTimes[0]], [WIN_TAXI, VOICE.lightTimes[1]], [WIN_LUNCH, VOICE.lightTimes[2]]];
    if (page === 'privacy') return [[WIN_TAXI, 0]];
    return [];
  }

  function target(page) {
    var p = SPEC[page];
    var towers = BASE.map(function (b) { return { x: b[0], w: b[1], h: b[2], lit: p.lit }; });
    if (p.week) {
      towers.forEach(function (t, i) { if (WEEK_TOWERS.indexOf(i) < 0) t.h = 0; });
      WEEK_TOWERS.forEach(function (ti, d) { towers[ti] = { x: 18 + d * 52, w: 42, h: WEEK_HEIGHTS[d], lit: 0.95 }; });
    }
    return { towers: towers, sky: SKY[p.sky], week: p.week ? 1 : 0, dawn: p.day || 0, env: env(p.env) };
  }
  function mix(a, b, k) {
    function m(x, y) { return x + (y - x) * k; }
    return {
      towers: a.towers.map(function (t, i) { var u = b.towers[i]; return { x: m(t.x, u.x), w: m(t.w, u.w), h: m(t.h, u.h), lit: m(t.lit, u.lit) }; }),
      sky: a.sky.map(function (c, i) { return c.map(function (v, j) { return m(v, b.sky[i][j]); }); }),
      week: m(a.week, b.week), dawn: m(a.dawn, b.dawn),
      env: { stars: m(a.env.stars, b.env.stars), rain: m(a.env.rain, b.env.rain), clouds: m(a.env.clouds, b.env.clouds), sun: m(a.env.sun, b.env.sun), moon: m(a.env.moon, b.env.moon) }
    };
  }
  function darkened(s) { s.towers.forEach(function (t) { t.lit = 0; }); return s; }

  function Change(from, to, page, start, duration, prevPage, prevElapsed) {
    this.from = from; this.to = to; this.page = page; this.start = start; this.duration = duration;
    this.prevPage = prevPage; this.prevElapsed = prevElapsed;
  }
  Change.first = function (page, now, reduce) {
    var from = target(page);
    if (page === 'welcome' && !reduce) darkened(from);
    return new Change(from, target(page), page, now, reduce ? 0 : 1.1, null, 0);
  };
  Change.prototype.state = function (now) {
    if (this.duration <= 0) return this.to;
    var x = Math.min(1, Math.max(0, (now - this.start) / this.duration));
    return mix(this.from, this.to, 1 - Math.pow(1 - x, 3));
  };
  Change.prototype.next = function (page, now, reduce) {
    var from = this.state(now);
    if (page === 'welcome' && !reduce) from = darkened(from);
    return new Change(from, target(page), page, now, reduce ? 0 : 1.1, this.page, now - this.start);
  };

  function frameAt(change, now, reduce) {
    var f = { page: change.page, s: change.state(now), reduce: reduce };
    f.t = reduce ? 1000 : Math.max(0, now - change.start);
    f.m = reduce ? 0 : fmod(now, 10000);
    var g = {};
    function ramp(dt) { return dt <= 0 ? 0 : (reduce ? 1 : 1 - Math.exp(-5 * dt)); }
    if (change.prevPage && !reduce) {
      var fade = Math.exp(-5 * f.t);
      glows(change.prevPage).forEach(function (w) { g[wkey(w[0])] = ramp(change.prevElapsed - w[1]) * fade; });
    }
    glows(change.page).forEach(function (w) { var k = wkey(w[0]); g[k] = Math.max(g[k] || 0, ramp(f.t - w[1])); });
    f.glow = g;
    var sceneT = reduce ? 0 : f.t;
    f.walker = null;
    if (f.s.week <= 0.5) {
      if (change.page === 'welcome') {
        var tw = f.s.towers[5];
        if (tw.h >= 150) f.walker = { x: tw.x + tw.w / 2 - 6 + 92, y: HY - 12 };
      } else if (change.page === 'smart') {
        f.walker = { x: W + 30 - fmod(110 + sceneT * 22, W + 60), y: HY - 34 };
      }
    }
    return f;
  }

  // ------------------------------------------------------------------ drawing helpers
  var INK = 'rgb(2,4,9)';
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : Math.max(0, Math.min(1, a))) + ')'; }
  function line(ctx, ax, ay, bx, by, w, color) {
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.stroke();
  }
  function circle(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }

  // StreetCast (Views/Theme/StreetCast.swift)
  var Cast = {};
  Cast.person = function (ctx, x, y, o, color, reduce) {
    var sc = o.scale || 1.2;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(o.dir < 0 ? -sc : sc, sc);
    ctx.globalAlpha *= Math.max(0, o.alpha == null ? 1 : o.alpha);
    var ph = reduce ? 0 : (o.ph || 0);
    var sw = o.walk ? Math.sin(ph) * 0.5 : 0;
    [sw, -sw].forEach(function (a) { line(ctx, 0, -10, Math.sin(a) * 10, -10 + Math.cos(a) * 10, 2.6, color); });
    line(ctx, 0, -11, 0, -18.5, 4.6, color);
    circle(ctx, 0.6, -22.4, 3, color);
    if (o.eat) {
      var k = (Math.sin(ph * 0.45) + 1) / 2;
      var hx = 3.2 + k * 0.8, hy = -12 - k * 8;
      line(ctx, 0.5, -17.5, hx, hy, 2, color);
      ctx.save(); ctx.translate(hx + 1.6, hy - 0.5); ctx.rotate(-0.4);
      ctx.beginPath(); ctx.ellipse(0, 0, 2.4, 1.6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgb(217,154,74)'; ctx.fill();
      ctx.restore();
      line(ctx, 0, -17.5, -Math.sin(sw) * 6, -11, 2, color);
    } else if (o.bags) {
      [[2.5, 'rgb(180,138,90)'], [-2.0, 'rgb(143,108,69)']].forEach(function (b) {
        line(ctx, 0, -17.5, b[0], -11, 2, color);
        ctx.fillStyle = b[1]; ctx.fillRect(b[0] - 3, -11, 6, 7);
        ctx.beginPath(); ctx.arc(b[0], -11, 1.8, Math.PI, 0); ctx.lineWidth = 1; ctx.strokeStyle = b[1]; ctx.stroke();
      });
    } else {
      [-sw, sw].forEach(function (a) { line(ctx, 0, -17.5, Math.sin(a) * 6, -11, 2, color); });
    }
    ctx.restore();
  };
  Cast.taxi = function (ctx, x, y, wheel, rims) {
    ctx.save();
    ctx.translate(x, y);
    var g = ctx.createLinearGradient(44, 0, 110, 0);
    g.addColorStop(0, 'rgba(255,220,150,.35)'); g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.beginPath(); ctx.moveTo(44, -9); ctx.lineTo(110, -16); ctx.lineTo(110, 0); ctx.lineTo(44, -5); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    var yellow = 'rgb(242,194,48)';
    ctx.beginPath(); ctx.roundRect(0, -13, 46, 9, 3); ctx.fillStyle = yellow; ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -13); ctx.lineTo(15, -20); ctx.lineTo(31, -20); ctx.lineTo(37, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgb(26,36,64)';
    ctx.beginPath(); ctx.moveTo(13, -13.5); ctx.lineTo(16.5, -18.5); ctx.lineTo(22.5, -18.5); ctx.lineTo(22.5, -13.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24, -13.5); ctx.lineTo(24, -18.5); ctx.lineTo(30, -18.5); ctx.lineTo(34, -13.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgb(255,241,196)'; ctx.fillRect(19, -23, 9, 3);
    ctx.fillStyle = 'rgb(255,246,216)'; ctx.fillRect(43, -11, 3, 2.4);
    ctx.fillStyle = 'rgb(255,92,72)'; ctx.fillRect(0, -11, 2, 2.4);
    [10, 36].forEach(function (cx) {
      circle(ctx, cx, -3.5, 3.6, wheel);
      if (rims) { ctx.beginPath(); ctx.arc(cx, -3.5, 3.6, 0, Math.PI * 2); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgb(58,69,96)'; ctx.stroke(); }
    });
    ctx.restore();
  };
  Cast.lamp = function (ctx, color) {
    var g = ctx.createRadialGradient(5, -31, 0, 5, -31, 14);
    g.addColorStop(0, 'rgba(255,200,120,.55)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(5, -31, 14, 0, Math.PI * 2); ctx.fill();
    line(ctx, 0, 0, 0, -34, 1.8, color);
    line(ctx, 0, -34, 5, -34, 1.6, color);
    ctx.beginPath(); ctx.roundRect(2.5, -33, 5, 2.6, 1); ctx.fillStyle = 'rgb(255,214,150)'; ctx.fill();
  };
  window.StreetCast = Cast;

  // ------------------------------------------------------------------ city drawing
  function draw(ctx, f) {
    var s = f.s, m = f.m, night = 1 - s.dawn;
    // sky
    var sky = ctx.createLinearGradient(0, 0, 0, HY);
    sky.addColorStop(0, rgb(s.sky[0])); sky.addColorStop(0.62, rgb(s.sky[1])); sky.addColorStop(1, rgb(s.sky[2]));
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HY);
    skyFx(ctx, f);
    // water
    ctx.fillStyle = 'rgb(5,7,13)'; ctx.fillRect(0, HY, W, H - HY);
    var water = ctx.createLinearGradient(0, HY, 0, H);
    water.addColorStop(0, rgb(s.sky[2], 0.55 * 0.55)); water.addColorStop(1, rgb(s.sky[0], 0.55));
    ctx.fillStyle = water; ctx.fillRect(0, HY, W, H - HY);
    towers(ctx, f);
    // street line
    ctx.fillStyle = rgb([201, 211, 224], 0.35 + s.dawn * 0.4); ctx.fillRect(0, HY, W, 1);
    lamps(ctx, f, night);
    scene(ctx, f);
    // ripples
    ctx.fillStyle = rgb(s.sky[1], 0.18);
    ctx.beginPath();
    for (var y = HY + 5; y < H; y += 5) { var off = Math.sin(m * 0.8 + y * 0.35) * 18; ctx.rect(off - 20, y, W + 40, 1); }
    ctx.fill();
    var fade = ctx.createLinearGradient(0, H - 70, 0, H);
    fade.addColorStop(0, 'rgba(5,7,13,0)'); fade.addColorStop(1, 'rgb(5,7,13)');
    ctx.fillStyle = fade; ctx.fillRect(0, H - 70, W, 70);
    rain(ctx, f);
  }

  function skyFx(ctx, f) {
    var e = f.s.env, m = f.m, s = f.s;
    if (e.sun > 0.01) {
      var sunY = HY + 24 - e.sun * 230, sunX = 92;
      var g = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 120);
      g.addColorStop(0, 'rgba(255,214,150,.75)'); g.addColorStop(1, 'rgba(255,170,110,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, HY);
      circle(ctx, sunX, sunY, 16, 'rgba(255,232,190,.95)');
    }
    if (e.stars > 0.01) {
      STARS.forEach(function (st) {
        ctx.fillStyle = 'rgba(230,236,255,' + Math.max(0, e.stars * (0.45 + 0.45 * Math.sin(m * 1.6 + st[3]))) + ')';
        ctx.fillRect(st[0], st[1], st[2], st[2]);
      });
    }
    if (e.moon > 0.01) {
      var mg = ctx.createRadialGradient(322, 92, 6, 322, 92, 50);
      mg.addColorStop(0, 'rgba(220,228,245,' + (0.18 * e.moon) + ')'); mg.addColorStop(1, 'rgba(220,228,245,0)');
      ctx.fillStyle = mg; ctx.fillRect(260, 30, 130, 130);
      ctx.save();
      ctx.beginPath(); ctx.arc(322, 92, 11, 0, Math.PI * 2); ctx.clip();
      ctx.beginPath(); ctx.rect(300, 70, 44, 44); ctx.moveTo(338, 87); ctx.arc(328, 87, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(232,236,246,' + e.moon + ')'; ctx.fill('evenodd');
      ctx.restore();
    }
    if (e.clouds > 0.01) {
      ctx.fillStyle = rgb([s.sky[1][0] + 30, s.sky[1][1] + 30, s.sky[1][2] + 34], 0.5 * e.clouds);
      CLOUDS.forEach(function (c) {
        var x = fmod(c[0] + m * 7, W + 160) - 80, y = c[1], r = c[2];
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2);
        ctx.moveTo(x + r * 0.5 + r * 0.55, y - r * 0.18); ctx.ellipse(x + r * 0.5, y - r * 0.18, r * 0.55, r * 0.3, 0, 0, Math.PI * 2);
        ctx.moveTo(x - r * 0.45 + r * 0.5, y + 2); ctx.ellipse(x - r * 0.45, y + 2, r * 0.5, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function towers(ctx, f) {
    var s = f.s, night = 1 - s.dawn;
    var col = [7 + 23 * s.dawn, 10 + 27 * s.dawn, 20 + 32 * s.dawn];
    var limitY = HY - LIMIT;
    var overWarm = [242 + 13 * s.week, 169 - 77 * s.week, 59 + 13 * s.week];
    var amber = [242, 169, 59];
    ctx.fillStyle = rgb(col);
    s.towers.forEach(function (t) { if (t.h >= 2) ctx.fillRect(t.x, HY - t.h, t.w, t.h); });
    ctx.fillStyle = rgb(col, 0.5);
    s.towers.forEach(function (t) { if (t.h >= 2) ctx.fillRect(t.x, HY, t.w, Math.min(t.h * 0.35, H - HY)); });
    var lit = {}, litRefl = {}, gl = [];
    var dark = new Path2D();
    var shopAlpha = 0.5 * night * (1 - s.week);
    s.towers.forEach(function (t, ti) {
      if (t.h < 2) return;
      if (shopAlpha > 0.01 && t.h >= 30) {
        var g = ctx.createLinearGradient(0, HY - 26, 0, HY);
        g.addColorStop(0, rgb(amber, 0)); g.addColorStop(1, rgb(amber, shopAlpha));
        ctx.fillStyle = g; ctx.fillRect(t.x + 1, HY - 26, t.w - 2, 26);
      }
      var cols = Math.floor((t.w - 8) / 8), rows = Math.floor((t.h - 40) / 10);
      if (cols <= 0 || rows <= 0) return;
      for (var c = 0; c < cols; c++) {
        for (var r = 0; r < rows; r++) {
          var p = winXY(t, c, r);
          var on = Math.max(0, Math.min(1, (t.lit - hash(ti, c, r)) * 9));
          var g2 = f.glow[ti + ',' + c + ',' + r] || 0;
          var over = s.week > 0.01 && p.y < limitY;
          dark.rect(p.x, p.y, 4, 5);
          var a = Math.max(on * 0.85, g2);
          if (a > 0.01) {
            var key = Math.round(a * 16) * 2 + (over ? 1 : 0);
            (lit[key] || (lit[key] = new Path2D())).rect(p.x, p.y, 4, 5);
            var ry = HY + (HY - p.y) * 0.35;
            if (ry < H) (litRefl[key] || (litRefl[key] = new Path2D())).rect(p.x, ry, 4, 7);
          }
          if (g2 > 0.05) gl.push([p, g2]);
        }
      }
    });
    ctx.fillStyle = rgb([30, 42, 74], 0.55 * (1 - s.dawn * 0.6));
    ctx.fill(dark);
    Object.keys(lit).forEach(function (k) {
      k = +k;
      var a = Math.floor(k / 2) / 16, c = k % 2 === 1 ? overWarm : amber;
      ctx.fillStyle = rgb(c, a); ctx.fill(lit[k]);
      if (litRefl[k]) { ctx.fillStyle = rgb(c, a * 0.22); ctx.fill(litRefl[k]); }
    });
    gl.forEach(function (item) {
      var p = item[0], g3 = item[1];
      var rg = ctx.createRadialGradient(p.x + 2, p.y + 2.5, 1, p.x + 2, p.y + 2.5, 14);
      rg.addColorStop(0, rgb(amber, 0.55 * g3)); rg.addColorStop(1, rgb(amber, 0));
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 2.5, 14, 14.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgb([255, 214, 150], g3); ctx.fillRect(p.x - 1, p.y - 1, 6, 7);
    });
  }

  function lamps(ctx, f, night) {
    var a = 1 - f.s.week;
    if (a <= 0.01) return;
    [44, 138, 232, 326].forEach(function (x) {
      var g = ctx.createRadialGradient(x + 5, HY - 30, 1, x + 5, HY - 30, 34);
      g.addColorStop(0, 'rgba(255,200,120,' + (0.55 * night * a) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 30, HY - 64, 70, 64);
      ctx.fillStyle = 'rgba(2,4,9,' + a + ')';
      ctx.fillRect(x, HY - 30, 1.5, 30); ctx.fillRect(x, HY - 31, 7, 1.5);
      ctx.fillStyle = 'rgba(255,214,150,' + ((0.3 + 0.7 * night) * a) + ')';
      ctx.fillRect(x + 5, HY - 30, 3, 2);
    });
  }

  function rain(ctx, f) {
    var a = f.s.env.rain;
    if (a <= 0.01) return;
    ctx.beginPath();
    DROPS.forEach(function (d) {
      var x = fmod(d[0] * W + f.m * 70, W), y = fmod(d[1] * H + f.m * 560, H);
      ctx.moveTo(x, y); ctx.lineTo(x - 2.5, y + 10);
    });
    ctx.lineWidth = 1; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(190,205,235,' + (0.35 * a) + ')'; ctx.stroke();
  }

  function scene(ctx, f) {
    if (f.s.week > 0.5) return;
    var st = f.reduce ? 0 : f.t, t = f.t;
    if (f.page === 'welcome') movie(ctx, f);
    else if (f.page === 'add') {
      var L = f.reduce ? 1.9 : fmod(t, 6.4);
      var cx = L < 1.6 ? -120 + 250 * (1 - Math.pow(1 - L / 1.6, 3)) : 130;
      if (L > 2.9) { var k = Math.min(1, (L - 2.9) / 1.5); cx = 130 + 420 * k * k; }
      var px = Math.max(178, 262 - 44 * L);
      if (L < 2.3) Cast.person(ctx, px, HY, { walk: px > 178, ph: L * 9, dir: -1, alpha: Math.min(L / 0.35, L > 1.95 ? 1 - (L - 1.95) / 0.35 : 1) }, INK, f.reduce);
      Cast.taxi(ctx, cx, HY, INK);
    } else if (f.page === 'voice') {
      var x = fmod(60 + st * 26, W + 60) - 30;
      Cast.person(ctx, x, HY, { walk: true, ph: st * 7, dir: 1, eat: true }, INK, f.reduce);
    } else if (f.page === 'smart' && f.walker) {
      Cast.person(ctx, f.walker.x, HY, { walk: true, ph: st * 6, dir: -1, bags: true }, INK, f.reduce);
    }
  }

  // a wall screen on tower 5 plays a "movie"; a viewer on a bench watches with popcorn
  function movie(ctx, f) {
    var tw = f.s.towers[5];
    if (tw.h < 150) return;
    var tt = f.reduce ? 0 : f.t;
    var x = tw.x + 5, y = HY - 132, w = tw.w - 10, h = 30;
    var scenes = [[70, 130, 210], [230, 150, 70], [90, 190, 175], [210, 90, 110]];
    var c = scenes[Math.floor(tt / 1.8) % 4];
    var fl = f.reduce ? 1 : 0.85 + 0.15 * Math.sin(tt * 23) * Math.sin(tt * 7);
    var g = ctx.createLinearGradient(0, y + h, 0, HY);
    g.addColorStop(0, rgb(c, 0.22 * fl)); g.addColorStop(1, rgb(c, 0));
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w + 24, HY); ctx.lineTo(x - 24, HY); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = INK; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = rgb(c.map(function (v) { return v * fl; })); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = rgb(c.map(function (v) { return Math.min(255, v * 1.5); }), 0.9); ctx.fillRect(x, y + h * 0.62, w, h * 0.38);
    var shadowX = x + fmod(tt * 14, w + 10) - 5;
    var sx0 = Math.max(x, shadowX), sw = Math.min(5, x + w - shadowX);
    if (sw > 0) { ctx.fillStyle = 'rgba(10,12,20,.8)'; ctx.fillRect(sx0, y + h * 0.4, sw, h * 0.3); }
    var bx = tw.x + tw.w / 2 - 6;
    ctx.fillStyle = INK;
    ctx.fillRect(bx - 14, HY - 9, 30, 2.4); ctx.fillRect(bx - 12, HY - 7, 2, 7); ctx.fillRect(bx + 12, HY - 7, 2, 7);
    ctx.beginPath(); ctx.roundRect(bx - 4, HY - 21, 10, 13, 4); ctx.fill();
    circle(ctx, bx + 1, HY - 24.5, 3.4, INK);
    ctx.fillStyle = 'rgb(232,228,220)'; ctx.fillRect(bx + 8, HY - 15, 5, 6);
    ctx.fillStyle = 'rgb(255,92,72)'; ctx.fillRect(bx + 9.2, HY - 15, 1.2, 6); ctx.fillRect(bx + 11.4, HY - 15, 1.2, 6);
    ctx.beginPath(); ctx.arc(bx + 10.5, HY - 15.5, 2.2, Math.PI, 0); ctx.fillStyle = 'rgb(255,241,196)'; ctx.fill();
  }

  // ------------------------------------------------------------------ overlay (tags, signs, labels), drawn unscaled for sharp text
  var FG = '#EEF1F6', AMBER = 'rgb(242,169,59)', SILVER = 'rgb(201,211,224)', INK_UI = '5,7,13';
  var SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
  var DISPLAY = '"Big Shoulders Display", system-ui, sans-serif';
  var MIC = new Path2D('M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z');

  function fadeIn(f, at, dur) { return f.reduce ? 1 : Math.max(0, Math.min(1, (f.t - at) / (dur || 0.5))); }

  // a tag box; returns its size. (x, y) is the top-left corner.
  function tagSize(ctx, title, sub, chip) {
    ctx.font = '600 13px ' + SANS; var w1 = ctx.measureText(title).width;
    ctx.font = '400 13px ' + SANS; var w2 = ctx.measureText(sub).width;
    var w3 = 0;
    if (chip) { ctx.font = '600 12px ' + SANS; w3 = ctx.measureText(chip).width + 12; }
    // SF line heights: 13 pt = 15.5, 12 pt = 14.3
    return { w: Math.ceil(Math.max(w1, w2, w3)) + 16, h: 10 + 31 + (chip ? 3 + 16.3 : 0) };
  }
  function tagBox(ctx, x, y, title, sub, chip, chipOn, alpha) {
    if (alpha <= 0.001) return;
    var sz = tagSize(ctx, title, sub, chip);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(' + INK_UI + ',.86)';
    ctx.beginPath(); ctx.roundRect(x, y, sz.w, sz.h, 8); ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.font = '600 13px ' + SANS; ctx.fillStyle = FG; ctx.fillText(title, x + 8, y + 5 + 8);
    ctx.font = '400 13px ' + SANS; ctx.fillStyle = AMBER; ctx.fillText(sub, x + 8, y + 5 + 15.5 + 8);
    if (chip && chipOn > 0) {
      ctx.globalAlpha = alpha * chipOn;
      ctx.font = '600 12px ' + SANS;
      var cw = ctx.measureText(chip).width + 12, cy = y + 5 + 31 + 3 + 4 * (1 - chipOn);
      ctx.fillStyle = AMBER; ctx.beginPath(); ctx.roundRect(x + 8, cy, cw, 16.3, 6); ctx.fill();
      ctx.fillStyle = 'rgb(' + INK_UI + ')'; ctx.fillText(chip, x + 14, cy + 8.5);
    }
    ctx.restore();
    return sz;
  }
  // lift > 0 moves the box up (and < 0 down) while the tick stays on the window, so two tags
  // on neighbouring windows can sit one above the other instead of covering each other
  function anchored(ctx, f, win, title, sub, at, sx, sy, lift) {
    var tower = f.s.towers[win.t];
    var p = winXY(tower, win.c, win.r);
    var left = p.x > 200;
    var a = fadeIn(f, at);
    if (a <= 0) return;
    var sz = tagSize(ctx, title, sub);
    var cy = (p.y + 2.5) * sy;
    var by = cy - sz.h / 2 - (lift || 0);
    var rowW = 16 + 8 + sz.w;
    var x0 = left ? (p.x - 4) * sx - rowW : (p.x + 8) * sx;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(201,211,224,.7)';
    if (left) { tagBox(ctx, x0, by, title, sub, null, 0, a); ctx.globalAlpha = a; ctx.fillRect(x0 + sz.w + 8, cy - 0.5, 16, 1); }
    else { ctx.fillRect(x0, cy - 0.5, 16, 1); tagBox(ctx, x0 + 24, by, title, sub, null, 0, a); }
    ctx.restore();
  }
  function floating(ctx, f, title, sub, chip, at, chipAt, sx, sy) {
    var w = f.walker;
    if (!w) return;
    var chipOn = f.reduce ? 1 : Math.max(0, Math.min(1, (f.t - chipAt) / 0.4));
    var x = Math.max(52, Math.min(W - 52, w.x));
    var follow = Math.max(0, 1 - Math.abs(w.x - x) / 30);
    var sz = tagSize(ctx, title, sub, chip);
    tagBox(ctx, x * sx - sz.w / 2, (w.y - 6) * sy - sz.h, title, sub, chip, chipOn, fadeIn(f, at) * follow);
  }
  function flicker(f, at) {
    if (f.reduce) return 1;
    var k = f.t - at;
    if (k < 0) return 0;
    var seq = [1, 0.2, 1, 0.4, 1];
    return seq[Math.min(seq.length - 1, Math.floor(k / 0.07))];
  }
  function overlay(ctx, f, sx, sy) {
    if (f.page === 'welcome') floating(ctx, f, T.tag_cinema, T.tag_expense, T.chip_fun, 1.4, 2.2, sx, sy);
    else if (f.page === 'add') anchored(ctx, f, WIN_TAXI, T.tag_taxi_work, T.tag_expense_added, 0.7, sx, sy);
    else if (f.page === 'voice') {
      // Coffee and Lunch windows are 20 pt apart, so their tags overlapped: Coffee sits low, Lunch high
      [[T.tag_coffee, WIN_COFFEE, -13], [T.tag_taxi, WIN_TAXI, 0], [T.tag_lunch, WIN_LUNCH, 13]].forEach(function (wd, i) {
        anchored(ctx, f, wd[1], wd[0], T.tag_expense, VOICE.lightTimes[i], sx, sy, wd[2]);
      });
      var shown = VOICE.typed(f.t);
      var ty = 446 * sy - 9;
      ctx.save();
      ctx.translate(24 * sx, ty + 1);
      ctx.scale(16 / 24 * 1.15, 16 / 24 * 1.15);
      ctx.strokeStyle = AMBER; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.stroke(MIC);
      ctx.restore();
      ctx.font = '400 15px ' + SANS; ctx.fillStyle = FG; ctx.textBaseline = 'middle';
      ctx.fillText(VOICE.text.slice(0, shown), 24 * sx + 28, ty + 10);
    } else if (f.page === 'smart') {
      [[3, T.sign_food], [5, T.sign_transport], [7, T.sign_health]].forEach(function (it, i) {
        var tower = f.s.towers[it[0]];
        var a = flicker(f, 0.5 + i * 0.26);
        if (a <= 0) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = '600 14px ' + DISPLAY;
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0.6px';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgb(255,215,154)';
        var tx = (tower.x + tower.w / 2) * sx, ty2 = (HY - tower.h - 14) * sy;
        ctx.shadowColor = 'rgba(242,169,59,.5)'; ctx.shadowBlur = 16; ctx.fillText(it[1].toUpperCase(), tx, ty2);
        ctx.shadowColor = 'rgba(242,169,59,.9)'; ctx.shadowBlur = 6; ctx.fillText(it[1].toUpperCase(), tx, ty2);
        ctx.restore();
      });
      floating(ctx, f, T.tag_groceries, T.tag_expense, T.chip_food, 0.4, 1.5, sx, sy);
    } else if (f.page === 'budget') {
      var a2 = fadeIn(f, 0.6);
      ctx.save();
      ctx.globalAlpha = a2;
      ctx.textBaseline = 'alphabetic';
      ctx.font = '800 46px ' + DISPLAY; ctx.fillStyle = FG;
      ctx.fillText('62%', 24 * sx, 84 * sy + 46 * 0.984); // font ascent 1968 / 2000
      ctx.font = '400 14px ' + SANS; ctx.fillStyle = SILVER;
      ctx.fillText(T.budget_left, 24 * sx, 84 * sy + 46 * 1.197 + 2 + 13.3);
      ctx.restore();
    } else if (f.page === 'privacy') anchored(ctx, f, WIN_TAXI, T.tag_iphone, T.tag_icloud, 1.2, sx, sy);
  }

  // dashed daily limit line and day names (week page), drawn unscaled so the text stays sharp
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function weekMarks(ctx, f, sx, sy) {
    var s = f.s;
    if (s.week <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = s.week;
    var limitY = (HY - LIMIT) * sy;
    ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(201,211,224,.7)';
    ctx.beginPath(); ctx.moveTo(12 * sx, limitY + 0.5); ctx.lineTo((W - 12) * sx, limitY + 0.5); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '400 12px ' + SANS; ctx.fillStyle = 'rgba(201,211,224,.85)'; ctx.textBaseline = 'bottom';
    ctx.fillText(T.daily_limit, 14 * sx, limitY - 4);
    ctx.font = '600 12px ' + SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    WEEK_TOWERS.forEach(function (ti, i) {
      var t = s.towers[ti];
      ctx.fillStyle = i === 4 ? 'rgb(255,138,122)' : 'rgba(201,211,224,.8)';
      ctx.fillText(DAYS[i], (t.x + t.w / 2) * sx, (HY + 16) * sy);
    });
    ctx.restore();
  }

  // A still city without its labels, for the Settings and Account backgrounds by day
  // (NightCityView(page:, reduceMotion: true, showsOverlay: false)). `width` in points, height follows 390 x 500.
  window.NightCity = {
    still: function (page, width) {
      var cv = document.createElement('canvas'), k = width / W;
      cv.width = Math.round(width); cv.height = Math.round(H * k); // drawn blurred, so 1x is enough
      cv.style.cssText = 'display:block;width:' + width + 'px;height:' + (H * k) + 'px';
      var c = cv.getContext('2d');
      c.scale(k, k);
      draw(c, frameAt(Change.first(page, 0, true), 0, true));
      return cv;
    }
  };

  // ------------------------------------------------------------------ the gate screen
  var STEPS = ['welcome', 'add', 'voice', 'smart', 'budget', 'privacy'].filter(function (p) { return p !== 'voice' || query.get('voice') !== '0'; });
  var COPY = {
    welcome: ['Cenzio', T.welcome_line], add: [T.add_title, T.add_body], voice: [T.voice_title, T.voice_body],
    smart: [T.smart_title, T.smart_body], budget: [T.budget_title, T.budget_body], privacy: [T.private_title, T.private_body]
  };
  var APPLE = 'M16.37 12.73c-.03-2.65 2.17-3.93 2.27-3.99-1.24-1.81-3.16-2.06-3.84-2.09-1.63-.17-3.19.96-4.02.96-.83 0-2.11-.94-3.47-.91-1.78.03-3.43 1.04-4.35 2.63-1.86 3.22-.48 7.98 1.33 10.6.89 1.28 1.94 2.71 3.32 2.66 1.33-.05 1.84-.86 3.45-.86 1.61 0 2.06.86 3.47.83 1.43-.03 2.34-1.3 3.22-2.59 1.02-1.48 1.43-2.92 1.45-2.99-.03-.01-2.78-1.07-2.83-4.25zM13.74 4.95c.73-.89 1.23-2.12 1.09-3.35-1.05.04-2.33.7-3.09 1.59-.68.78-1.27 2.04-1.11 3.24 1.17.09 2.37-.6 3.11-1.48z';

  var CSS = [
    '.ob{position:absolute;inset:0;display:flex;flex-direction:column;background:#05070D;color:#EEF1F6;overflow:hidden;touch-action:none;cursor:default}',
    '.ob-city{position:relative;flex:none;overflow:hidden}',
    '.ob-city canvas{position:absolute;left:0;bottom:0;display:block}',
    '.ob-copy{position:relative;flex:1;min-height:0;overflow:hidden;padding-top:20px}',
    '.ob-track{display:flex;height:100%;will-change:transform}',
    '.ob-page{flex:none;height:100%;display:flex;flex-direction:column;padding:0 28px;box-sizing:border-box}',
    '.ob-title{font-family:var(--font-display);font-weight:800;font-size:42px;line-height:normal;letter-spacing:0;color:#EEF1F6;margin:0;white-space:pre-line}',
    '.ob-page.welcome .ob-title{font-size:76px;letter-spacing:.8px}',
    '.ob-body{font-size:17px;line-height:24.3px;color:#C3CBDA;max-width:320px;margin-top:12px;text-wrap:pretty}',
    '.ob-page.welcome .ob-body{margin-top:8px}',
    '.ob-spacer{flex:1;min-height:12px}',
    '.ob-apple{display:flex;align-items:center;justify-content:center;gap:6px;height:52px;width:100%;border-radius:14px;background:#fff!important;color:#000!important;font-size:19px;font-weight:500;transition:opacity 150ms;flex:none}',
    '.ob-apple:active,.ob-skip:active{opacity:.6;transition-duration:0ms}',
    '.ob-skip{display:flex;align-items:center;justify-content:center;height:44px;width:100%;margin:6px 0 0;color:#C9D3E0!important;font-size:17px;font-weight:600;transition:opacity 150ms;flex:none}',
    '.ob-err{flex:none;margin-bottom:6px;font-size:13px;line-height:1.38;text-align:center;color:#FF4245}',
    '.ob-err:empty{display:none}',
    '.ob-top{position:absolute;left:0;right:0;top:0;height:70px;background:linear-gradient(rgba(5,7,13,.35),rgba(5,7,13,0));opacity:0;transition:opacity 550ms ease-in-out;pointer-events:none}',
    '.ob.day .ob-top{opacity:1}',
    '.ob-apple svg{margin-top:-3px}',
    '.ob-dots{flex:none;display:flex;justify-content:center;gap:8px;padding:12px 0 calc(10px + 34px)}',
    '.ob-dots i{display:block;height:7px;width:7px;border-radius:4px;background:#3A4560;transition:width 350ms ease-out,background-color 350ms ease-out}',
    '.ob-dots i.on{width:20px;background:#EEF1F6}'
  ].join('\n');
  function injectCSS() {
    if (document.getElementById('ob-css')) return;
    var st = document.createElement('style'); st.id = 'ob-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  function now() { return performance.now() / 1000; }

  function build(ctx) {
    injectCSS();
    // one Reduce Motion source for the whole mockup (core.js): pager still follows the finger
    var reduce = App.reduceMotion ? App.reduceMotion() : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var root = document.createElement('div');
    root.className = 'ob';
    var cityBox = document.createElement('div'); cityBox.className = 'ob-city';
    var canvas = document.createElement('canvas');
    cityBox.appendChild(canvas);
    // a light scrim under the status bar so white 9:41 stays readable on the day sky (privacy page)
    var topScrim = document.createElement('div'); topScrim.className = 'ob-top';
    cityBox.appendChild(topScrim);
    var copy = document.createElement('div'); copy.className = 'ob-copy';
    var track = document.createElement('div'); track.className = 'ob-track';
    copy.appendChild(track);
    var dots = document.createElement('div'); dots.className = 'ob-dots';
    root.appendChild(cityBox); root.appendChild(copy); root.appendChild(dots);

    // the account state changes first, then the city fades out over the app (0.35 s, SmartSpendApp)
    function leave(change) {
      if (window.Store) change();
      stop();
      ctx.dismiss();
    }

    STEPS.forEach(function (step) {
      var pg = document.createElement('div');
      pg.className = 'ob-page ' + step;
      pg.innerHTML = '<h2 class="ob-title">' + COPY[step][0] + '</h2><div class="ob-body">' + COPY[step][1] + '</div><div class="ob-spacer"></div>';
      if (step === 'privacy') {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'ob-apple';
        b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + APPLE + '"/></svg><span>' + T.sign_in + '</span>';
        var err = document.createElement('div'); err.className = 'ob-err';
        b.addEventListener('click', function () {
          if (query.get('signin') === 'fail') { err.textContent = T.sign_in_failed; return; }
          leave(function () { Store.signIn(); });
        });
        pg.appendChild(err);
        pg.appendChild(b);
        var skip = document.createElement('button');
        skip.type = 'button'; skip.className = 'ob-skip';
        skip.textContent = T.no_account;
        skip.addEventListener('click', function () {
          leave(function () { Store.continueWithoutAccount(); });
        });
        pg.appendChild(skip);
      }
      track.appendChild(pg);
      dots.appendChild(document.createElement('i'));
    });

    var page = 0, dragX = 0, width = 393, cityH = 504, cityFull = 504;
    var change = Change.first(STEPS[0], now(), reduce);
    var raf = 0, running = true, dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    var c2d = canvas.getContext('2d');

    function layout() {
      kick();
      // re-read every time: the window can move to a screen with another pixel ratio
      dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
      width = root.clientWidth || 393;
      var fullH = root.clientHeight || 852;
      cityFull = width * 500 / 390;
      cityH = Math.min(cityFull, fullH * (fullH < 740 ? 0.5 : 0.6)); // short phones keep room for the buttons
      cityBox.style.height = cityH + 'px';
      canvas.style.width = width + 'px';
      canvas.style.height = cityFull + 'px';
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(cityFull * dpr);
      [].forEach.call(track.children, function (pg) {
        pg.style.width = width + 'px';
        pg.style.position = reduce ? 'absolute' : '';
      });
      place(false);
    }
    // animated: timingCurve(.2, .8, .2, 1, duration: .55), also after a swipe
    function place(animated) {
      var tr = animated ? 'transform 550ms cubic-bezier(.2,.8,.2,1)' : 'none';
      if (reduce) {
        // Reduce Motion: no sliding copy, the pages crossfade in place
        [].forEach.call(track.children, function (pg, i) {
          var on = i === page, was = pg.style.opacity;
          pg.style.opacity = on ? '1' : '0';
          pg.style.pointerEvents = on ? '' : 'none';
          if (animated && was !== '' && was !== pg.style.opacity) pg.animate([{ opacity: was }, { opacity: pg.style.opacity }], { duration: 300, easing: 'ease-in-out' });
        });
      } else {
        track.style.transition = tr;
        track.style.transform = 'translateX(' + (-page * width + dragX) + 'px)';
      }
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === page); });
      root.classList.toggle('day', STEPS[page] === 'privacy');
    }
    function go(target) {
      var next = Math.max(0, Math.min(STEPS.length - 1, target));
      dragX = 0;
      if (next !== page) {
        page = next;
        if (reduce) fadeOldCity();
        change = change.next(STEPS[page], now(), reduce);
        kick();
      }
      place(true);
    }
    function fadeOldCity() {
      var old = document.createElement('canvas');
      old.width = canvas.width; old.height = canvas.height;
      old.style.cssText = canvas.style.cssText;
      old.getContext('2d').drawImage(canvas, 0, 0);
      cityBox.insertBefore(old, topScrim);
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-in-out', fill: 'forwards' }).onfinish = function () { old.remove(); };
    }
    function kick() { if (!raf && running) raf = requestAnimationFrame(frame); }

    function frame() {
      raf = 0;
      if (!running || !root.isConnected) { running = false; return; }
      var f = frameAt(change, reduce ? change.start : now(), reduce);
      var sx = width / W, sy = cityFull / H;
      c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2d.clearRect(0, 0, width, cityFull);
      c2d.save(); c2d.scale(sx, sy); draw(c2d, f); c2d.restore();
      weekMarks(c2d, f, sx, sy);
      overlay(c2d, f, sx, sy);
      // Reduce Motion: every frame is the same, so draw once per page change (kick) and stop
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    function stop() {
      running = false; if (raf) cancelAnimationFrame(raf); raf = 0;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', layout);
      listening = false;
    }

    // swipe between pages: left goes forward, right goes back; past the ends the copy stretches at 30%
    var drag = null;
    root.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      var p = UI.local(e);
      drag = { id: e.pointerId, x0: p.x, y0: p.y, on: false, pts: [{ x: p.x, t: performance.now() }] };
    });
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = UI.local(e);
      var dx = p.x - drag.x0, dy = p.y - drag.y0;
      drag.pts.push({ x: p.x, t: performance.now() });
      while (drag.pts.length > 2 && performance.now() - drag.pts[0].t > 100) drag.pts.shift();
      if (!drag.on) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) < Math.abs(dy)) { drag = null; return; }
        drag.on = true;
        UI.gesture.claim('onboarding');
      }
      var edge = (page === 0 && dx > 0) || (page === STEPS.length - 1 && dx < 0);
      dragX = reduce ? 0 : (edge ? dx * 0.3 : dx);
      if (!reduce) place(false);
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.on) return;
      var a = d.pts[0], b = d.pts[d.pts.length - 1];
      var v = performance.now() - b.t > 80 ? 0 : (b.x - a.x) / Math.max(8, b.t - a.t); // px per ms
      var dx = b.x - d.x0;
      // SignInGateView.swipe: 50 pt dragged, or 160 pt predicted (iOS adds about a quarter second of the speed)
      var predicted = dx + v * 250;
      if ((dx < -50 || predicted < -160) && page < STEPS.length - 1) go(page + 1);
      else if ((dx > 50 || predicted > 160) && page > 0) go(page - 1);
      else if (!reduce) {
        dragX = 0;
        // .spring(response: 0.4, dampingFraction: 0.8)
        track.style.transition = 'transform 700ms linear(0,0.062,0.202,0.366,0.526,0.664,0.776,0.861,0.922,0.964,0.99,1.005,1.012,1.015,1.015,1.013,1.01,1.008,1.006,1.004,1.002,1.001,1.001,1,1,1,1,1,1)';
        track.style.transform = 'translateX(' + (-page * width) + 'px)';
      }
    }
    function key(e) {
      if (!root.isConnected) { stop(); return; }
      if (e.key === 'ArrowRight') go(page + 1);
      if (e.key === 'ArrowLeft') go(page - 1);
    }

    var listening = false;
    root._start = function () {
      running = true;
      layout();
      if (!listening) {
        listening = true;
        window.addEventListener('pointermove', move, true);
        window.addEventListener('pointerup', up, true);
        window.addEventListener('pointercancel', up, true);
        document.addEventListener('keydown', key);
        window.addEventListener('resize', layout);
      }
      kick();
    };
    root._stop = stop;
    // start once the element is in the document and has a size
    requestAnimationFrame(function () { root._start(); });
    if (document.fonts && document.fonts.load) document.fonts.load('800 46px "Big Shoulders Display"').catch(function () {});
    return root;
  }

  App.register('onboarding', {
    title: 'Welcome',
    chrome: false,
    statusBar: 'light',
    render: function (params, ctx) { return build(ctx); },
    onShow: function (el) { var r = el.querySelector('.ob'); if (r && r._start) r._start(); },
    onHide: function (el) { var r = el.querySelector('.ob'); if (r && r._stop) r._stop(); }
  });
})();
