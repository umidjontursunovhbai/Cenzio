/* The people of the app, drawn on a canvas. Feet at y 0, facing right, a person is 49 units tall.
   Same shapes as the widgets (widget-sun-2.html). The walk is computed: the planted foot stays where it is. */
const Cast = (() => {
  const P = {}, path = d => P[d] || (P[d] = new Path2D(d)), RAD = Math.PI / 180, TAU = Math.PI * 2;
  const COLORS = {
    dark: { skin: '#E2A781', hair: '#8A5644', coat1: '#A9B6F5', coat1far: '#7F8FDC', coat2: '#F2D7BE', coat2far: '#D2AD90', pants: '#F1F3F8', far: '#B4BDDD', shoe: '#7F8FDC', metal: '#DCE2F5' },
    light: { skin: '#C07F5C', hair: '#33202B', coat1: '#2A62BF', coat1far: '#1D4A99', coat2: '#A23F5C', coat2far: '#7E2C47', pants: '#0C2454', far: '#3D5286', shoe: '#081736', metal: '#0C2454' }
  };
  const fill = (g, d, c) => { g.fillStyle = c; g.fill(path(d)); };
  const wire = (g, d, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path(d)); };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const at = (g, x, y, deg, f) => { g.save(); g.translate(x, y); g.rotate(deg * RAD); f(); g.restore(); };
  const shadow = (g, w, x = 0) => { g.fillStyle = 'rgba(10,15,44,.22)'; g.beginPath(); g.ellipse(x, -.2, w, 1.1, 0, 0, TAU); g.fill(); };

  // ---- limbs
  const L1 = 10.3, L2 = 8.6, S = 6.5, STANCE = .6, CYCLE = 2 * S / STANCE; // CYCLE: units walked in two steps
  function leg(g, hx, hy, ax, ay, foot, col, shoe) { // from the hip to the ankle, the knee bends forward
    const dx = ax - hx, dy = ay - hy, d = Math.min(Math.hypot(dx, dy), L1 + L2 - .05), t = -Math.atan2(dx, dy);
    const up = t - Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), low = t + Math.acos((L2 * L2 + d * d - L1 * L1) / (2 * L2 * d));
    at(g, hx, hy, up / RAD, () => {
      fill(g, 'M-2.5 -1L2.7 -1L2.1 11Q0 12.3 -1.9 11Z', col);
      at(g, 0, L1, (low - up) / RAD, () => {
        fill(g, 'M-1.95 -.5Q0 -1.8 2.1 -.5L1.5 8.8L-1.3 8.8Z', col);
        at(g, 0, L2, foot - low / RAD, () => fill(g, 'M-1.7 -.7L1.5 -.7Q4.7 0 5.2 1.8Q5.2 2.3 4.7 2.3L-1.7 2.3Q-2.2 .8 -1.7 -.7Z', shoe));
      });
    });
  }
  const mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  function step(u) { // where the ankle is and how the foot is turned, u 0...1
    u = (u % 1 + 1) % 1;
    let x, lift = 0, a;
    if (u < STANCE) { x = S - 2 * S * u / STANCE; a = u < .1 ? mix(-14, 0, u / .1) : u < .4 ? 0 : 32 * ease((u - .4) / (STANCE - .4)); }
    else { const k = (u - STANCE) / (1 - STANCE); x = mix(-S, S, ease(k)); lift = Math.sin(k * Math.PI) * 1.8; a = mix(32, -14, ease(k)); }
    const p = a > 0 ? 4.4 : -1.7, r = a * RAD; // turns on the toe, or on the heel
    return [x + p - p * Math.cos(r) + 2.3 * Math.sin(r), -lift - p * Math.sin(r) - 2.3 * Math.cos(r), a];
  }
  function arm(g, x, up, fore, col, skin, held) {
    at(g, x, -33.6, up, () => {
      fill(g, 'M-1.9 .2Q0 -2.2 1.9 .2L1.5 7.6Q0 8.7 -1.5 7.6Z', col);
      at(g, 0, 7, fore, () => { fill(g, 'M-1.5 -.3Q0 -1.5 1.5 -.3L1.15 5.9L-1.15 5.9Z', col); dot(g, .1, 7.1, 1.55, skin); if (held) held(); });
    });
  }
  function bag(g, w, h, front, side, mark) {
    wire(g, `M${-w * .28} 4.6Q${-w * .26} .3 0 .3Q${w * .26} .3 ${w * .28} 4.6`, .9, side);
    fill(g, `M${-w / 2} 4.4H${w / 2 - 1.8}V${4.4 + h}H${-w / 2 + .4}Z`, front); fill(g, `M${w / 2 - 1.8} 4.4L${w / 2 + .6} 5.2V${3.6 + h}L${w / 2 - 1.8} ${4.4 + h}Z`, side);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-w / 2, 4.4, w - 1.8, 1.3); dot(g, -.8, 4.9 + h * .54, w * .15, mark);
  }
  const kraft = g => bag(g, 9.6, 10.5, '#E0AC6B', '#A9733B', '#A9733B'), cream = g => bag(g, 8.6, 9.5, '#F6EDDD', '#C9B697', '#FF6242');
  const bun = g => at(g, 0, 9.8, 150, () => {
    fill(g, 'M-3.4 2.4Q-3 -2.3 .8 -2.3Q4.3 -2 4.2 2Q.5 3.7 -3.4 2.4Z', '#E9A94F'); fill(g, 'M-3.3 1.7Q.5 2.9 4.2 1.4L4.2 2.3Q.5 3.9 -3.4 2.5Z', '#B8722C');
    dot(g, -.6, -.5, .45, '#FFF1C4'); dot(g, 1.5, -.7, .45, '#FFF1C4');
  });

  // ---- body
  function head(g, c, knot) {
    fill(g, 'M-1.5 -39.5H1.7L1.9 -35.5H-1.7Z', c.skin); fill(g, 'M-1.5 -38.9H1.7L1.75 -37.9Q.2 -37.5 -1.55 -38.3Z', 'rgba(10,15,44,.2)');
    fill(g, 'M-3.3 -43.2Q-3.1 -47.2 .7 -47.2Q4.3 -47.1 4.4 -43.4L5.2 -42.1Q5.2 -41.6 4.4 -41.5Q4.2 -38.5 1.7 -38.5Q-2.7 -38.7 -3.3 -43.2Z', c.skin);
    if (knot) { dot(g, -4.3, -46.3, 2.2, c.hair); fill(g, 'M4.5 -44.4Q4.4 -48.9 .3 -48.9Q-4.3 -48.7 -4.3 -44.1Q-4.3 -40.9 -2.4 -39.6Q-1 -41 -.9 -43.3Q2.4 -43.5 3 -45.6Q3.5 -44.7 4.5 -44.4Z', c.hair); }
    else fill(g, 'M4.7 -44.8Q4.9 -49 .4 -49Q-4.2 -48.9 -4.1 -44Q-4 -41.8 -2.7 -40.6L-1.7 -40.9Q-1.6 -42.3 -.9 -43.3Q-.3 -45 1.6 -45Q3.4 -44.9 4.7 -44.8Z', c.hair);
  }
  function jacket(g, c) {
    fill(g, 'M-3.6 -36.2Q0 -37.5 3.4 -36.2Q5.1 -35.3 5 -31.5L4.9 -19.6Q0 -18.3 -4.9 -19.6L-5 -31.5Q-5.1 -35.3 -3.6 -36.2Z', c.coat1);
    fill(g, 'M-3.6 -36.2Q-5.1 -35.3 -5 -31.5L-4.9 -19.6Q-3.3 -19.1 -1.7 -19Q-2.9 -27 -1.4 -36.8Z', 'rgba(10,15,44,.2)'); wire(g, 'M2.7 -36.2L3 -19.2', .6, 'rgba(10,15,44,.3)');
  }
  function longcoat(g, c, sway) { // the hem follows the step
    const a = 6.5 + sway, b = -6.3 - sway;
    fill(g, `M-3.3 -36.2Q0 -37.5 3.1 -36.2Q4.8 -35.3 4.5 -30.5Q4.3 -27.8 4.7 -25L${a.toFixed(1)} -11.9Q0 -10.2 ${b.toFixed(1)} -11.9L-4.7 -25Q-4.2 -27.8 -4.5 -30.5Q-4.8 -35.3 -3.3 -36.2Z`, c.coat2);
    fill(g, `M-3.3 -36.2Q-4.8 -35.3 -4.5 -30.5Q-4.2 -27.8 -4.7 -25L${b.toFixed(1)} -11.9Q-4.4 -11.3 -2.2 -11.1Q-3 -24 -1.3 -36.8Z`, 'rgba(10,15,44,.18)'); wire(g, 'M-4.5 -26.6Q0 -25.5 4.6 -26.6', 1.1, 'rgba(10,15,44,.35)');
  }

  /* o: walked (units, or null when standing), t (seconds, for breath and bites), bags 0-2, eat, reach 0-1, shade */
  function person(g, c, o = {}) {
    const walks = o.walked != null, u = walks ? (o.walked / CYCLE % 1 + 1) % 1 : 0, s = Math.cos(u * TAU), t = o.t || 0, knot = !!o.coat || !!o.bags;
    const breath = walks ? 0 : Math.sin(t * 1.7) * .18, hy = walks ? -20.35 + .5 * Math.cos(2 * u * TAU) : -20.95, dy = hy + 21 + breath, col = knot ? c.coat2far : c.coat1far;
    const A = walks ? step(u) : [1.7, -2.3, 0], B = walks ? step(u + .5) : [-1.8, -2.3, 0];
    const swing = (k, sign) => knot ? [(sign > 0 ? 13 : -15) + 5 * k * sign, -8] : [-1 + 27 * k * sign, -25 + 9 * k * sign];
    const still = [[12, -30], [-9, -8]], [n, f] = walks ? [swing(s, 1), swing(s, -1)] : still;
    const hang = (a, d, k) => () => at(g, .1, 7.6, -(a[0] + a[1]) + (walks ? 4 * Math.sin(u * TAU + d) : 0), () => k(g));
    shadow(g, walks ? 10 : 8);
    const up = draw => { g.save(); g.translate(0, dy); draw(); g.restore(); };
    up(() => arm(g, 1.4, f[0], f[1], col, c.skin, o.bags > 1 ? hang(f, 2, cream) : null));
    leg(g, 0, hy, B[0], B[1], B[2], c.far, c.shoe); leg(g, 0, hy, A[0], A[1], A[2], c.pants, c.shoe);
    up(() => {
      knot ? longcoat(g, c, walks ? .5 * Math.abs(s) : 0) : jacket(g, c); head(g, c, knot);
      if (o.eat) { const k = ease(Math.min(1, Math.max(0, 1.6 * Math.sin(t * 1.5) + .75))); arm(g, .2, mix(-16, -36, k), mix(-72, -127, k), col, c.skin, () => bun(g)); }
      else if (o.reach) arm(g, .2, mix(n[0], -58, o.reach), mix(n[1], -26, o.reach), col, c.skin, o.bags ? hang([mix(n[0], -58, o.reach), mix(n[1], -26, o.reach)], 0, kraft) : null);
      else arm(g, -.6, n[0], n[1], col, c.skin, o.bags ? hang(n, 0, kraft) : null);
    });
  }

  function cyclist(g, c, walked) {
    const a = (walked || 0) / 7.2, p = a / 2 + 1.1; shadow(g, 19);
    for (const x of [-11.5, 11.5]) {
      g.strokeStyle = c.metal; g.lineWidth = 1.5; g.beginPath(); g.arc(x, -8, 7.2, 0, TAU); g.stroke();
      g.globalAlpha *= .6; g.lineWidth = .5; g.beginPath(); for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3, k = Math.cos(q) * 6.5, s = Math.sin(q) * 6.5; g.moveTo(x - k, -8 - s); g.lineTo(x + k, -8 + s); } g.stroke(); g.globalAlpha /= .6; dot(g, x, -8, 1.2, c.metal);
    }
    const pedal = q => [-.8 + Math.cos(q) * 3.2, -8 + Math.sin(q) * 3.2], foot = (q, col) => { const [x, y] = pedal(q); leg(g, -6, -24, x - 1.6, y - 2.3, 8 + 10 * Math.cos(q), col, c.shoe); };
    foot(p + Math.PI, c.far);
    wire(g, 'M-11.5 -8L-6 -20.5L7.6 -20.5L-.8 -8ZM-.8 -8L-7 -23M11.5 -8L7 -23.5L10.6 -24.8', 1.5, '#F2C230'); wire(g, 'M-9.7 -23.3L-4.3 -23.3', 2, c.metal);
    const [x, y] = pedal(p), [x2, y2] = pedal(p + Math.PI); g.strokeStyle = c.metal; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    foot(p, c.pants);
    fill(g, 'M-8.7 -24.2Q-7.8 -32.5 -.3 -37.5Q3.3 -38.3 4.4 -35.7Q4.7 -33.7 2.7 -31.7Q-1.7 -27.3 -2.3 -22.6Q-6 -21.6 -8.7 -24.2Z', c.coat1); fill(g, 'M-8.7 -24.2Q-7.8 -32.5 -.3 -37.5Q-4 -31 -5.3 -22.5Q-7.3 -22.8 -8.7 -24.2Z', 'rgba(10,15,44,.2)');
    g.save(); g.translate(4.2, 1.6); head(g, c); g.restore();
    wire(g, 'M1.9 -34L5 -28.2L9.5 -25.9', 3, c.coat1far); dot(g, 10.5, -25.4, 1.5, c.skin);
  }

  function taxi(g, walked = 0, beam = true) {
    if (beam) { const l = g.createLinearGradient(45, 0, 110, 0); l.addColorStop(0, 'rgba(255,220,150,.38)'); l.addColorStop(1, 'rgba(255,220,150,0)'); fill(g, 'M45 -10L110 -17V0L45 -7Z', l); }
    shadow(g, 23, 23);
    fill(g, 'M1.5 -4Q0 -4.5 0 -7.5Q.2 -12.3 3.2 -13L10 -14L14.8 -20Q15.6 -21 17 -21H29.5Q31 -21 32 -20L37 -14L43.5 -12.7Q46 -12 46 -8V-6Q46 -4 44.5 -4Z', '#F5C637'); fill(g, 'M.1 -8.4H46V-6Q46 -4 44.5 -4H1.5Q0 -4.5 .1 -8.4Z', '#D49A1B');
    fill(g, 'M13 -14L16.5 -18.6Q16.9 -19.1 17.6 -19.1H22.6V-14ZM24.2 -14V-19.1H29.3Q30 -19.1 30.5 -18.6L34 -14Z', '#1A2440'); fill(g, 'M15.7 -14L19.3 -19.1H21L17.4 -14ZM27 -14L30.2 -18.7L31.3 -17.5L28.9 -14Z', 'rgba(255,255,255,.28)');
    box(g, 18.5, -24.2, 10, 3.4, 1.2, '#FFF1C4'); for (const x of [14, 18, 22, 26, 30]) box(g, x, -10.8, 2, 1.6, 0, '#1A2440'); box(g, 43.6, -11.4, 2.4, 2.6, .8, '#FFF6D8'); box(g, 0, -11.4, 1.9, 2.6, .6, '#FF5C48');
    for (const x of [10.5, 35.5]) { dot(g, x, -4, 4, '#101833'); dot(g, x, -4, 1.9, '#A9B3D6'); g.strokeStyle = '#101833'; g.lineWidth = .6; g.beginPath(); for (let i = 0; i < 2; i++) { const q = walked / 4 + i * Math.PI / 2; g.moveTo(x - Math.cos(q) * 1.9, -4 - Math.sin(q) * 1.9); g.lineTo(x + Math.cos(q) * 1.9, -4 + Math.sin(q) * 1.9); } g.stroke(); }
  }

  function lamp(g, metal) {
    const l = g.createLinearGradient(0, -36.5, 0, 0); l.addColorStop(0, 'rgba(255,196,92,.62)'); l.addColorStop(1, 'rgba(255,196,92,.06)'); fill(g, 'M9.3 -36.5H14.7L24 0H0Z', l);
    g.fillStyle = 'rgba(255,213,138,.75)'; g.beginPath(); g.ellipse(12, -.7, 12, 1.3, 0, 0, TAU); g.fill();
    fill(g, 'M-3.6 0V-1.8H-2.6L-1.9 -6.5H1.9L2.6 -1.8H3.6V0Z', metal); fill(g, 'M-1.2 -6L-.7 -44H.7L1.2 -6Z', metal); for (const y of [-7.5, -26, -43]) box(g, -1.9, y, 3.8, 1.3, .6, metal);
    wire(g, 'M0 -43Q.3 -50.5 6.5 -50.5Q11.5 -50.5 12 -45.6', 1.4, metal); wire(g, 'M.3 -40Q4.2 -41 4.6 -45.3Q4.5 -47.4 2.9 -47', .9, metal);
    fill(g, 'M8.6 -43.4L10.4 -45.8H13.6L15.4 -43.4Z', metal); fill(g, 'M9 -43.4H15L14.2 -36.9H9.8Z', '#FFE3A1'); fill(g, 'M10.8 -42.5H13.2L12.9 -37.8H11.1Z', '#FFB53D'); wire(g, 'M9 -43.4L9.8 -36.9H14.2L15 -43.4', .7, metal); dot(g, 12, -36, .9, metal);
  }

  /* sits on a bench, seen from behind, with popcorn; the seat is at y -10 */
  function viewer(g, c, t = 0) {
    const chew = Math.max(0, Math.sin(t * 1.3)) ** 3;
    box(g, -15, -10.5, 34, 2.4, 1, c.metal); box(g, -12, -8.5, 1.8, 8.5, .5, c.metal); box(g, 14.200, -8.5, 1.8, 8.5, .5, c.metal);
    fill(g, 'M-4.6 -26.500Q0 -28.200 4.600 -26.500Q6.600 -25.600 6.500 -21.500L6 -10.200H-6L-6.500 -21.500Q-6.600 -25.600 -4.600 -26.500Z', c.coat1); fill(g, 'M-4.6 -26.5Q-6.6 -25.6 -6.5 -21.5L-6 -10.2H-3.200Q-4.200 -19 -2.600 -27.200Z', 'rgba(10,15,44,.2)');
    box(g, -1.7, -30, 3.4, 4, 1, c.skin); dot(g, 0, -33.6, 4.3, c.skin); fill(g, 'M-4.700 -33.200Q-5 -38.800 0 -38.900Q5 -38.800 4.700 -33.200Q4 -30.200 0 -30Q-4 -30.200 -4.700 -33.200Z', c.hair);
    fill(g, 'M8.800 -20H15.200L14.400 -11H9.600Z', '#F6EDDD'); fill(g, 'M10.400 -20H11.700L11.700 -11H10.800ZM13 -20H14.200L13.500 -11H12.600Z', '#FF6242'); for (const [x, y] of [[9.8, -20.6], [12, -21.4], [14.2, -20.6], [11, -20.2], [13.2, -20.300]]) dot(g, x, y, 1.4, '#FFF1C4');
    wire(g, `M5.200 -24L${mix(9, 8.6, chew)} ${mix(-19.500, -23, chew)}L${mix(11, 4.6, chew)} ${mix(-21.500, -30.500, chew)}`, 3, c.coat1far); dot(g, mix(11, 4.6, chew), mix(-22, -31, chew), 1.5, c.skin);
  }

  // ---- what the app draws today (StreetCast.swift), a person is 27 units tall
  const Old = {
    line(g, a, b, c, d, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); },
    person(g, col, o) {
      const L = (...a) => Old.line(g, ...a, col), ph = o.ph || 0, sw = o.walk ? Math.sin(ph) * .5 : 0;
      for (const a of [sw, -sw]) L(0, -10, Math.sin(a) * 10, -10 + Math.cos(a) * 10, 2.6);
      L(0, -11, 0, -18.5, 4.6); dot(g, .6, -22.4, 3, col);
      if (o.eat) { const k = (Math.sin(ph * .45) + 1) / 2, x = 3.2 + k * .8, y = -12 - k * 8; L(.5, -17.5, x, y, 2); g.fillStyle = '#D99A4A'; g.beginPath(); g.ellipse(x + 1.6, y - .5, 2.4, 1.6, -.4, 0, TAU); g.fill(); L(0, -17.5, -Math.sin(sw) * 6, -11, 2); }
      else if (o.bags) for (const [x, c] of [[2.5, '#B48A5A'], [-2, '#8F6C45']]) { L(0, -17.5, x, -11, 2); g.fillStyle = c; g.fillRect(x - 3, -11, 6, 7); g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.arc(x, -11, 1.8, Math.PI, 0); g.stroke(); }
      else for (const a of [-sw, sw]) L(0, -17.5, Math.sin(a) * 6, -11, 2);
    },
    cyclist(g, col, ph) {
      const L = (...a) => Old.line(g, ...a, col);
      for (const x of [-7, 7]) { g.strokeStyle = col; g.lineWidth = 1.4; g.beginPath(); g.arc(x, -4.5, 4.3, 0, TAU); g.stroke(); const a = Math.cos(ph) * 4, b = Math.sin(ph) * 4; L(x - a, -4.5 - b, x + a, -4.5 + b, .7); }
      for (const f of [[-7, -4.5, -1, -4.5, 1.4], [-1, -4.5, 4, -11, 1.4], [-1, -4.5, -3, -12, 1.4], [4, -11, 7, -4.5, 1.4], [-4.5, -12, -1.5, -12, 1.6], [-2, -12, 1, -19, 4.4], [.5, -17.5, 5, -12, 2]]) L(...f);
      const x = -1 + Math.cos(ph) * 2.6, y = -4.5 + Math.sin(ph) * 2.6, kx = (x - 2) / 2 + 1.5, ky = (y - 12) / 2 - 1; L(-2, -12, kx, ky, 2.4); L(kx, ky, x, y, 2.4); dot(g, 2.2, -22.6, 3, col);
    },
    lamp(g, col) { const r = g.createRadialGradient(5, -31, 0, 5, -31, 14); r.addColorStop(0, 'rgba(255,200,120,.55)'); r.addColorStop(1, 'rgba(255,200,120,0)'); dot(g, 5, -31, 14, r); Old.line(g, 0, 0, 0, -34, 1.8, col); Old.line(g, 0, -34, 5, -34, 1.6, col); box(g, 2.5, -33, 5, 2.6, 1, '#FFD696'); },
    taxi(g) {
      const l = g.createLinearGradient(44, 0, 110, 0); l.addColorStop(0, 'rgba(255,220,150,.35)'); l.addColorStop(1, 'rgba(255,220,150,0)'); fill(g, 'M44 -9L110 -16V0L44 -5Z', l);
      box(g, 0, -13, 46, 9, 3, '#F2C230'); fill(g, 'M10 -13L15 -20H31L37 -13Z', '#F2C230'); fill(g, 'M13 -13.5L16.5 -18.5H22.5V-13.5ZM24 -13.5V-18.5H30L34 -13.5Z', '#1A2440'); box(g, 19, -23, 9, 3, 0, '#FFF1C4'); box(g, 43, -11, 3, 2.4, 0, '#FFF6D8'); box(g, 0, -11, 2, 2.4, 0, '#FF5C48'); dot(g, 10, -3.5, 3.6, '#05070D'); dot(g, 36, -3.5, 3.6, '#05070D');
    },
    viewer(g, col) { box(g, -14, -9, 30, 2.4, 0, col); box(g, -12, -7, 2, 7, 0, col); box(g, 12, -7, 2, 7, 0, col); box(g, -4, -21, 10, 13, 4, col); dot(g, 1, -24.5, 3.4, col); box(g, 8, -15, 5, 6, 0, '#E8E4DC'); box(g, 9.2, -15, 1.2, 6, 0, '#FF5C48'); box(g, 11.4, -15, 1.2, 6, 0, '#FF5C48'); g.fillStyle = '#FFF1C4'; g.beginPath(); g.arc(10.5, -15.5, 2.2, Math.PI, 0); g.fill(); }
  };
  return { COLORS, person, cyclist, taxi, lamp, viewer, Old, ease, mix, CYCLE };
})();
