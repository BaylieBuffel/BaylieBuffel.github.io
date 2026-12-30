const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

function press(group, button) {
  for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', b === button);
}

// Run a frame loop only while the element is on screen and motion isn't paused.
let paused = false;
const loops = [];
function whileVisible(el, frame) {
  let id = 0, visible = false;
  const loop = (t) => { frame(t); id = requestAnimationFrame(loop); };
  const update = () => {
    cancelAnimationFrame(id);
    if (visible && !paused) id = requestAnimationFrame(loop);
  };
  loops.push(update);
  new IntersectionObserver((entries) => { visible = entries.at(-1).isIntersecting; update(); }).observe(el);
}

// Pause button for the visualizer and belts. Reduced motion never starts them.
if (!calm) {
  const button = $('#motion');
  const show = () => {
    const label = paused ? 'Play animations' : 'Pause animations';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${paused ? 'M2 0l11 7-11 7z' : 'M1 0h4v14H1zM9 0h4v14H9z'}"/></svg>`;
  };
  try { paused = localStorage.getItem('paused') === 'true'; } catch {}
  button.onclick = () => {
    paused = !paused;
    show();
    for (const update of loops) update();
    try { localStorage.setItem('paused', paused); } catch {}
  };
  show();
  button.hidden = false;
}

/* ---------- Wallpaper, bar and visualizer ---------- */
{
  // Colours are described at the top of style.css.
  const WALLPAPERS = [
    { name: 'Dunes', wash: '#ff9f87', accent: '#ffb199', deep: '#35152b', shades: ['#35152b', '#7c2b4b', '#d9535a', '#ff9f87', '#ffd9a8'],
      art: '<path fill="#ff9f87" d="M0 0h160v90H0z"/><circle cx="112" cy="34" r="17" fill="#ffe3b5"/><path fill="#d9535a" d="M0 50Q40 28 84 50T160 42V90H0z"/><path fill="#7c2b4b" d="M0 66Q50 44 92 66T160 60V90H0z"/><path fill="#35152b" d="M0 82Q60 62 160 80V90H0z"/>' },
    { name: 'Tide', wash: '#7fd0f5', accent: '#7ee0ff', deep: '#0a2547', shades: ['#0a2547', '#125a92', '#2a94c9', '#7fd0f5', '#f3fbff'],
      art: '<path fill="#f3fbff" d="M0 0h160v90H0z"/><path fill="#7fd0f5" d="M0 26q20-14 40 0t40 0 40 0 40 0V90H0z"/><path fill="#2a94c9" d="M-10 44q20-14 40 0t40 0 40 0 40 0 40 0V90H-10z"/><path fill="#125a92" d="M0 60q20-14 40 0t40 0 40 0 40 0V90H0z"/><path fill="#0a2547" d="M-10 77q20-14 40 0t40 0 40 0 40 0 40 0V90H-10z"/>' },
    { name: 'Peaks', wash: '#cba8ff', accent: '#d9b8ff', deep: '#21124d', shades: ['#21124d', '#4c2f96', '#8a5be0', '#cba8ff', '#ffd6f4'],
      art: '<path fill="#8a5be0" d="M0 0h160v90H0z"/><circle cx="42" cy="26" r="12" fill="#ffd6f4"/><path fill="#cba8ff" d="M0 68l34-26 22 16 38-42 30 34 14-12 22 22v30H0z"/><path fill="#4c2f96" d="M0 78l26-18 26 16 34-28 30 26 20-14 24 18v12H0z"/><path fill="#21124d" d="M0 90l40-14 34 8 44-16 42 14v8z"/>' },
    { name: 'Moss', wash: '#c5e36b', accent: '#d3f06f', deep: '#11301f', shades: ['#11301f', '#256a3c', '#5fa845', '#c5e36b', '#f7ffd0'],
      art: '<path fill="#c5e36b" d="M0 0h160v90H0z"/><circle cx="24" cy="78" r="40" fill="#5fa845"/><circle cx="132" cy="20" r="26" fill="#f7ffd0"/><circle cx="92" cy="88" r="38" fill="#256a3c"/><circle cx="150" cy="84" r="30" fill="#5fa845"/><circle cx="50" cy="104" r="34" fill="#11301f"/><circle cx="124" cy="106" r="30" fill="#11301f"/>' },
  ];
  const svg = (w) => `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${w.art}</svg>`;
  const root = document.documentElement;
  const groups = document.querySelectorAll('.papers');
  const setWallpaper = (i) => {
    const w = WALLPAPERS[i];
    for (const k of ['wash', 'accent', 'deep']) root.style.setProperty(`--${k}`, w[k]);
    w.shades.forEach((c, n) => root.style.setProperty(`--s${n}`, c));
    $('meta[name="theme-color"]').content = w.deep;
    for (const walls of document.querySelectorAll('.walls')) {
      while (walls.children.length > 1) walls.firstChild.remove();
      walls.insertAdjacentHTML('beforeend', svg(w));
    }
    for (const g of groups) press(g, g.children[i]);
  };
  let current = 0;
  // Storage can be blocked, and then the choice just isn't remembered.
  try { current = Math.max(0, WALLPAPERS.findIndex((w) => w.name === localStorage.getItem('wallpaper'))); } catch {}
  for (const g of groups) WALLPAPERS.forEach((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = svg(w);
    b.title = w.name;
    b.setAttribute('aria-label', w.name);
    b.onclick = () => {
      if (i === current) return;
      current = i;
      setWallpaper(i);
      try { localStorage.setItem('wallpaper', w.name); } catch {}
    };
    g.append(b);
  });
  setWallpaper(current);

  const clock = () => {
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    for (const el of document.querySelectorAll('.clock')) el.textContent = now;
  };
  clock();
  setInterval(clock, 1000);

  for (const cava of document.querySelectorAll('.cava')) {
    const bars = Array.from({ length: 40 }, () => cava.appendChild(document.createElement('i')));
    const dance = (t) => bars.forEach((b, i) => {
      const v = Math.sin(t / 310 + i * 0.55) + Math.sin(t / 190 - i * 0.9) + Math.sin(t / 530 + i * 0.21);
      b.style.transform = `scaleY(${0.12 + 0.13 * (v + 3)})`;
    });
    dance(900);
    if (!calm) whileVisible(cava, dance);
  }

  // Highlight the workspace that crosses the middle of the screen.
  const links = [...document.querySelectorAll('#spaces a')];
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      for (const a of links) {
        if (a.hash === `#${e.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-45% 0px -54% 0px' });
  for (const a of links) seen.observe($(a.hash));
}

/* ---------- Keyboard ---------- */
// [label, name, x, y, width, height], taken from the womier-sk80 layout data.
const KEYS = [["Esc","escape",72,29,28,28],["F1","f1",127,29,28,28],["F2","f2",168,29,28,28],["F3","f3",209,29,28,28],["F4","f4",250,29,28,28],["F5","f5",304,29,28,28],["F6","f6",345,29,28,28],["F7","f7",386,29,28,28],["F8","f8",427,29,28,28],["F9","f9",482,29,28,28],["F10","f10",523,29,28,28],["F11","f11",564,29,28,28],["F12","f12",605,29,28,28],["`","grave",72,79,28,28],["1","1",113,79,28,28],["2","2",154,79,28,28],["3","3",194,79,28,28],["4","4",235,79,28,28],["5","5",275,79,28,28],["6","6",315,79,28,28],["7","7",356,79,28,28],["8","8",397,79,28,28],["9","9",437,79,28,28],["0","0",478,79,28,28],["-","minus",518,79,28,28],["=","equal",559,79,28,28],["Back","backspace",600,79,68,28],["Ins","insert",700,79,28,28],["Tab","tab",72,120,50,28],["Q","q",133,120,28,28],["W","w",174,120,28,28],["E","e",214,120,28,28],["R","r",255,120,28,28],["T","t",295,120,28,28],["Y","y",336,120,28,28],["U","u",376,120,28,28],["I","i",417,120,28,28],["O","o",458,120,28,28],["P","p",498,120,28,28],["[","lbracket",538,120,28,28],["]","rbracket",579,120,28,28],["\\","backslash",619,120,50,28],["Del","delete",700,120,28,28],["Caps","capslock",72,159,55,28],["A","a",143,159,28,28],["S","s",183,159,28,28],["D","d",224,159,28,28],["F","f",264,159,28,28],["G","g",304,159,28,28],["H","h",345,159,28,28],["J","j",385,159,28,28],["K","k",425,159,28,28],["L","l",466,159,28,28],[";","semicolon",507,159,28,28],["'","quote",548,159,28,28],["Enter","enter",588,159,80,28],["PgUp","pageup",700,159,28,28],["Shift","lshift",72,200,77,28],["Z","z",164,200,28,28],["X","x",205,200,28,28],["C","c",245,200,28,28],["V","v",285,200,28,28],["B","b",326,200,28,28],["N","n",367,200,28,28],["M","m",407,200,28,28],[",","comma",447,200,28,28],[".","dot",488,200,28,28],["/","slash",528,200,28,28],["Shift","rshift",569,200,58,28],["↑","up",648,210,28,28],["PgDn","pagedown",700,200,28,28],["Ctrl","lctrl",72,241,37,28],["Win","lwin",124,241,37,28],["Alt","lalt",174,241,37,28],["","space",225,241,236,28],["Alt","ralt",476,241,28,28],["Fn","fn",517,241,28,28],["Ctrl","rctrl",559,241,28,28],["←","left",607,252,28,28],["↓","down",648,252,28,28],["→","right",689,252,28,28]];

{
  const board = $('#board');
  const pad = 16;
  const x0 = Math.min(...KEYS.map((k) => k[2])) - pad;
  const y0 = Math.min(...KEYS.map((k) => k[3])) - pad;
  const w = Math.max(...KEYS.map((k) => k[2] + k[4])) + pad - x0;
  const h = Math.max(...KEYS.map((k) => k[3] + k[5])) + pad - y0;
  board.style.setProperty('--bw', w);
  board.style.setProperty('--bh', h);

  const byName = {};
  for (const [label, name, x, y, kw, kh] of KEYS) {
    const el = document.createElement('span');
    el.className = 'key';
    el.textContent = label;
    // Driver rects leave wide gaps, so grow each cap a little.
    el.style.cssText = `left:${(x - 4 - x0) / w * 100}%;top:${(y - 4 - y0) / h * 100}%;width:${(kw + 8) / w * 100}%;height:${(kh + 8) / h * 100}%`;
    board.append(el);
    byName[name] = el;
  }

  const colours = { 'Wallpaper colour': 'var(--accent)', Pink: '#f546ff', Amber: '#ffaa00', Blue: '#3db3ff', Green: '#3ddc97', White: '#ffffff' };
  let colour = colours['Wallpaper colour'];
  const swatches = $('#swatches');
  for (const [name, value] of Object.entries(colours)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', value === colour);
    b.style.setProperty('--c', value);
    b.onclick = () => { colour = value; press(swatches, b); };
    swatches.append(b);
  }

  const paint = (el, c = colour) => { el.style.setProperty('--c', c); el.classList.add('lit'); };
  $('#clear').onclick = () => { for (const el of board.children) el.classList.remove('lit'); };

  // Drag to paint. Interpolate so fast strokes don't skip keys.
  let last = null;
  const at = (x, y) => {
    const el = document.elementFromPoint(x, y);
    if (el && el.classList.contains('key')) paint(el);
  };
  board.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; at(...last); });
  addEventListener('pointermove', (e) => {
    if (!last) return;
    const steps = Math.ceil(Math.hypot(e.clientX - last[0], e.clientY - last[1]) / 8) || 1;
    for (let i = 1; i <= steps; i++) {
      at(last[0] + (e.clientX - last[0]) * i / steps, last[1] + (e.clientY - last[1]) * i / steps);
    }
    last = [e.clientX, e.clientY];
  });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { last = null; });

  // Match physical keys by position, so any language layout works.
  const codes = {
    Escape: 'escape', Backquote: 'grave', Minus: 'minus', Equal: 'equal', Backspace: 'backspace', Tab: 'tab',
    BracketLeft: 'lbracket', BracketRight: 'rbracket', Backslash: 'backslash', CapsLock: 'capslock',
    Semicolon: 'semicolon', Quote: 'quote', Enter: 'enter', ShiftLeft: 'lshift', ShiftRight: 'rshift',
    Comma: 'comma', Period: 'dot', Slash: 'slash', ControlLeft: 'lctrl', ControlRight: 'rctrl',
    AltLeft: 'lalt', AltRight: 'ralt', MetaLeft: 'lwin', Space: 'space', ArrowUp: 'up', ArrowDown: 'down',
    ArrowLeft: 'left', ArrowRight: 'right', Delete: 'delete', Insert: 'insert', PageUp: 'pageup',
    PageDown: 'pagedown', Home: 'home', End: 'end',
  };
  const find = (code) => byName[codes[code] || code.replace(/^(Key|Digit)/, '').toLowerCase()];
  // With the keyboard focused, keys that would scroll the page or open the browser's search only paint.
  const captured = /^(Space|Arrow.*|Page.*|Home|End|Quote|Slash)$/;
  board.addEventListener('keydown', (e) => {
    if (captured.test(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
  });
  addEventListener('keydown', (e) => { const el = find(e.code); if (el) { paint(el); el.classList.add('down'); } });
  addEventListener('keyup', (e) => find(e.code)?.classList.remove('down'));
  addEventListener('blur', () => { for (const el of board.children) el.classList.remove('down'); });

  // On load, the keyboard types its owner's name.
  [...'baylie'].forEach((ch, i) => {
    const el = byName[ch];
    if (!el) return;
    if (calm) return paint(el);
    setTimeout(() => {
      paint(el);
      el.classList.add('down');
      setTimeout(() => el.classList.remove('down'), 130);
    }, 500 + i * 190);
  });
}

/* ---------- Cooler screen ---------- */
{
  const lcd = $('#lcd');
  let layout = 'dashboard';
  const two = (n) => String(n).padStart(2, '0');
  const text = (x, y, size, str, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${str}</text>`;
  const mid = 'text-anchor="middle"';
  const bar = (y, label, part) => text(16, y + 5, 15, label) +
    `<rect x="152" y="${y - 6}" width="152" height="12" rx="6" fill="#262b3a"/><rect x="152" y="${y - 6}" width="${152 * part}" height="12" rx="6" fill="var(--s3)"/>`;
  const gauge = (cx, cy, part, value, label, colour) => {
    const r = 58, c = 2 * Math.PI * r;
    const arc = (p, col) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="11" stroke-dasharray="${c * 0.75 * p} ${c}" transform="rotate(135 ${cx} ${cy})"/>`;
    return arc(1, '#262b3a') + arc(part, colour) + text(cx, cy + 11, 32, value, mid) + text(cx, cy + 54, 14, label, `${mid} class="dim"`);
  };
  const layouts = {
    dashboard: (t, s, d) => text(14, 28, 17, 'TUF LC III 360', 'style="fill:var(--accent)"') +
      text(136, 96, 54, t, mid) + text(218, 92, 30, s, 'style="fill:var(--s3)"') + text(160, 131, 17, d, `${mid} class="dim"`) +
      [['CPU', '57°', 'var(--s4)'], ['Load', '31%', 'var(--accent)'], ['GPU', '46°', 'var(--s4)']].map(([l, v, c], i) =>
        `<rect x="${14 + i * 100}" y="150" width="92" height="76" rx="9" fill="#1a1f2b"/>` +
        text(24 + i * 100, 172, 14, l, 'class="dim"') + text(24 + i * 100, 209, 30, v, `style="fill:${c}"`)).join('') +
      bar(254, 'RAM 9.4 GB', 0.3) + bar(284, 'VRAM 6.2 GB', 0.52),
    gauges: () => gauge(83, 84, 0.57, '57°', 'CPU', 'var(--s4)') + gauge(237, 84, 0.46, '46°', 'GPU', 'var(--s4)') +
      gauge(83, 238, 0.31, '31%', 'Load', 'var(--accent)') + gauge(237, 238, 0.29, '29%', 'RAM', 'var(--s3)'),
    clock: (t, s, d) => text(160, 138, 98, t, mid) +
      `<rect x="30" y="168" width="260" height="4" fill="#262b3a"/><rect x="30" y="168" width="${260 * s / 60}" height="4" fill="var(--s3)"/>` +
      text(160, 208, 21, d, `${mid} class="dim"`) +
      text(90, 252, 15, 'CPU', `${mid} class="dim"`) + text(90, 284, 30, '57°', `${mid} style="fill:var(--s4)"`) +
      text(230, 252, 15, 'GPU', `${mid} class="dim"`) + text(230, 284, 30, '46°', `${mid} style="fill:var(--s4)"`),
    music: () => '<rect width="320" height="238" fill="#1a1f2b"/><g fill="var(--accent)"><ellipse cx="124" cy="166" rx="19" ry="15"/><ellipse cx="194" cy="152" rx="19" ry="15"/><path d="M134 72l79-15v95h-9V78l-61 12v76h-9z"/></g><rect y="238" width="320" height="4" fill="var(--accent)"/>' +
      text(16, 274, 24, 'Song title') + text(16, 301, 17, 'Baylie Buffel', 'class="dim"'),
  };
  const draw = () => {
    const now = new Date();
    const date = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '');
    lcd.innerHTML = `<svg viewBox="0 0 320 320" aria-hidden="true">${layouts[layout](`${two(now.getHours())}:${two(now.getMinutes())}`, two(now.getSeconds()), date)}</svg>`;
  };
  $('#layouts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    layout = b.dataset.layout;
    press(e.currentTarget, b);
    draw();
  });
  draw();
  setInterval(draw, 1000);
}

/* ---------- Belts ---------- */
{
  const svg = $('#belts');
  const NS = 'http://www.w3.org/2000/svg';
  const add = (tag, attrs, str) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (str) el.textContent = str;
    svg.append(el);
    return el;
  };
  // Items per minute for Satisfactory's conveyor belts, Mk.1 to Mk.6.
  const RATES = [60, 120, 270, 480, 780, 1200];
  const TINTS = ['#7d84a8', '#5ee0ff', '#ff8a5c', '#c79bff', '#4df0a5', '#ff7ae0'];
  const EXITS = [70, 200, 330];
  const paths = ['M90 200H290', ...EXITS.map((y) => (y === 200 ? 'M290 200H560' : `M290 200V${y}H560`))];
  for (const d of paths) add('path', { d, class: 'base' });

  // One lane per short segment, so an upgrade can travel down the run.
  const segments = [];
  const tracks = paths.map((d, p) => {
    const path = add('path', { d, fill: 'none' });
    const len = path.getTotalLength();
    const n = Math.round(len / 45);
    for (let i = 0; i < n; i++) {
      const pts = [];
      for (let s = 0; s <= 6; s++) {
        const q = path.getPointAtLength((i + s / 6) * len / n);
        pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
      }
      segments.push({ el: add('polyline', { points: pts.join(' '), class: 'lane' }), dist: (p ? 200 : 0) + i * len / n });
    }
    return { path, len };
  });

  const items = Array.from({ length: 18 }, (_, i) => ({
    el: add('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3, class: 'item' }), exit: i % 3, pos: i / 18,
  }));
  const box = (x, y, w, h, label) => {
    add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 8, class: 'box' });
    if (label) add('text', { x, y: y + 6, class: 'box-label' }, label);
  };
  box(64, 200, 92, 92, 'Miner');
  box(290, 200, 56, 56);
  for (const y of EXITS) box(580, y, 104, 76, 'Smelter');

  const longest = tracks[0].len + Math.max(...tracks.slice(1).map((t) => t.len));
  let mark = 0, last = 0, timers = [];
  const place = () => {
    for (const it of items) {
      const branch = tracks[it.exit + 1];
      // Every item covers the longest route's distance, so spacing stays even on
      // the shared belt. On the short branch it waits hidden behind the smelter.
      const s = Math.min(it.pos * longest, tracks[0].len + branch.len);
      const q = s < tracks[0].len ? tracks[0].path.getPointAtLength(s) : branch.path.getPointAtLength(s - tracks[0].len);
      it.el.setAttribute('transform', `translate(${q.x} ${q.y})`);
    }
  };
  const marks = $('#marks');
  const setMark = (m) => {
    mark = m;
    timers.forEach(clearTimeout);
    timers = segments.map((s) => setTimeout(() => { s.el.style.stroke = TINTS[m]; }, calm ? 0 : s.dist * 1.8));
    $('#rate').textContent = `Mk.${m + 1} belts carry ${RATES[m]} items a minute.`;
  };
  RATES.forEach((_, m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `Mk.${m + 1}`;
    b.setAttribute('aria-pressed', m === 0);
    b.onclick = () => { press(marks, b); setMark(m); };
    marks.append(b);
  });
  setMark(0);
  place();
  if (!calm) whileVisible(svg, (t) => {
    const dt = Math.min(t - last, 50) / 1000;
    last = t;
    // Square root keeps Mk.6 readable while still clearly faster.
    const speed = 0.05 * Math.sqrt(RATES[mark] / 60);
    for (const it of items) it.pos = (it.pos + dt * speed) % 1;
    place();
  });
}

/* ---------- Deskflow ---------- */
{
  const svg = $('#flow-demo');
  const pointer = $('#pointer');
  const pc = $('#scr-pc'), deck = $('#scr-deck');
  const A = { x: 36, y: 72, w: 294, h: 182 }, B = { x: 424, y: 178, w: 148, h: 88 };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const move = (x, y) => {
    const onDeck = x > 377;
    const s = onDeck ? B : A;
    pointer.setAttribute('transform', `translate(${clamp(x, s.x + 3, s.x + s.w - 24)} ${clamp(y, s.y + 3, s.y + s.h - 34)}) scale(${onDeck ? 0.8 : 1})`);
    pc.classList.toggle('on', !onDeck);
    deck.classList.toggle('on', onDeck);
  };
  move(190, 150);
  const follow = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    move(p.x, p.y);
  };
  svg.addEventListener('pointermove', follow);
  svg.addEventListener('pointerdown', follow);
}

/* ---------- Dotfiles ---------- */
{
  const desk = $('#desk'), tiles = $('#tiles');

  const bind = (keys, what) => `<p class="bind"><span>${what}</span><em>${keys}</em></p>`;
  const APPS = [
    '<div><p><em>~/Dotfiles</em> ./install.sh</p><p class="big">Dotfiles</p><p><em>Device</em> desktop</p><p><em>OS</em> Arch Linux</p><p><em>Desktop</em> Hyprland</p><p><em>Shell</em> Quickshell</p></div>',
    `<div>${bind('Super Return', 'Open terminal')}${bind('Super Q', 'Close window')}${bind('Super Space', 'Start menu')}${bind('Super Shift W', 'Wallpaper picker')}${bind('Super A', 'Quick access menu')}${bind('Super /', 'Keybinds')}</div>`,
    `<div class="shades">${[0, 1, 2, 3, 4].map((i) => `<i style="background:var(--s${i})"></i>`).join('')}</div>`,
    '<div><p><em>Modules</em></p><p>Keyboard lighting</p><p>Mouse lighting</p><p>Case fans</p><p>Cooler screen</p><p>Deskflow</p></div>',
  ];

  // Dwindle: each new window takes half of the last one, along its longer side.
  let open = [];
  const layout = () => {
    let x = 0, y = 0, w = 100, h = 100;
    const ratio = tiles.clientWidth / tiles.clientHeight;
    open.forEach(({ el }, i) => {
      let tw = w, th = h, nx = x, ny = y;
      if (i < open.length - 1) {
        if (w * ratio >= h) { tw = w /= 2; nx += tw; } else { th = h /= 2; ny += th; }
      }
      Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${tw}%`, height: `${th}%` });
      x = nx; y = ny;
    });
    // Not the disabled property, which would drop keyboard focus.
    $('#win-open').setAttribute('aria-disabled', open.length === APPS.length);
    $('#win-close').setAttribute('aria-disabled', !open.length);
  };
  const focus = (win) => { for (const o of open) o.el.classList.toggle('focus', o === win); };
  const openWindow = () => {
    const app = APPS.findIndex((_, i) => !open.some((o) => o.app === i));
    if (app < 0) return;
    const el = document.createElement('div');
    el.className = 'tile out';
    el.innerHTML = APPS[app];
    const win = { app, el };
    el.onpointerenter = () => focus(win);
    tiles.append(el);
    open.push(win);
    layout();
    focus(win);
    el.offsetWidth; // Start from the small state so it grows in.
    el.classList.remove('out');
  };
  const closeWindow = () => {
    const win = open.find((o) => o.el.classList.contains('focus'));
    if (!win) return;
    open = open.filter((o) => o !== win);
    win.el.classList.add('out');
    setTimeout(() => win.el.remove(), calm ? 0 : 350);
    layout();
    focus(open.at(-1));
  };
  // Windows open one by one the first time the desktop scrolls into view.
  let timers = [];
  const settle = () => { timers.forEach(clearTimeout); timers = []; };
  $('#win-open').onclick = () => { settle(); openWindow(); };
  $('#win-close').onclick = () => { settle(); closeWindow(); };
  new ResizeObserver(layout).observe(tiles);
  const intro = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    intro.disconnect();
    for (let i = 0; i < 3; i++) {
      if (calm) openWindow();
      else timers.push(setTimeout(openWindow, 250 + i * 380));
    }
  }, { threshold: 0.35 });
  intro.observe(desk);
}

/* ---------- Add-ons ---------- */
{
  // Suspend: a 4 second video, cut off at 0.9 seconds unless the plugin waits for it.
  const VIDEO = 4000;
  const demo = $('#suspend-demo'), modes = $('#suspend-modes'), note = $('#suspend-note');
  let run = 0;
  const draw = (t) => {
    $('#suspend-bar').style.transform = `scaleX(${t / VIDEO})`;
    $('#suspend-moon').style.transform = `scale(${1 - 0.8 * t / VIDEO})`;
  };
  const sleepAt = (end) => {
    draw(end);
    demo.classList.add('asleep');
    note.textContent = end < VIDEO ? 'Asleep after 0.9 seconds. The 4 second video was cut off.' : 'Asleep after 4 seconds. The whole video played.';
  };
  [900, VIDEO].forEach((end, i) => {
    const button = modes.children[i];
    button.onclick = () => {
      press(modes, button);
      cancelAnimationFrame(run);
      if (calm) return sleepAt(end);
      demo.classList.remove('asleep');
      note.textContent = 'Playing a 4 second video…';
      const start = performance.now();
      const step = (now) => {
        const t = Math.max(0, now - start);
        if (t >= end) return sleepAt(end);
        draw(t);
        run = requestAnimationFrame(step);
      };
      run = requestAnimationFrame(step);
    };
  });
  draw(0);
}
{
  const glass = $('#glass'), group = $('#backdrops');
  [...group.children].forEach((button, i) => {
    button.onclick = () => { press(group, button); glass.classList.toggle('clear', i === 1); };
  });
  glass.classList.add('clear');
}
{
  // The Intern never picks the same character as Player 1.
  const COLOURS = ['#ffd166', '#7ee0ff', '#ff8fab', '#b8f07a'];
  const group = $('#intern-modes');
  const slot = (x, name, colour) => `<rect class="slot" x="${x}" y="8" width="144" height="164"/><text x="${x + 72}" y="158">${name}</text>`
    + (colour ? `<g class="man" style="--c:${colour}"><circle cx="${x + 72}" cy="42" r="14"/><path d="M${x + 72} 56v42M${x + 46} 76h52M${x + 52} 134l20-36 20 36"/></g>` : '');
  let last = 0;
  const show = (on) => {
    press(group, group.children[+on]);
    if (on) last = 1 + (last + Math.floor(Math.random() * 2)) % 3;
    $('#lobby').innerHTML = slot(8, 'Player 1', COLOURS[0]) + slot(168, on ? 'The Intern' : 'Empty', on && COLOURS[last]);
    $('#intern-note').textContent = on ? 'The Intern joined and picked a character.' : 'Player 2’s slot stays empty.';
  };
  [...group.children].forEach((button, i) => { button.onclick = () => show(i === 1); });
  show(true);
}
