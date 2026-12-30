/* The courtyard. One drawing, lit by the hour: Scene.make(hour, options) returns an SVG string,
   Scene.light(svg, hour) relights it. Hours run from 6 (sunrise) to 18 (sunset). */
const Scene = (() => {
  const KEYS = [6, 7.6, 12, 15.8, 17.3, 18];
  const TONES = {
    top: ['#8fbcc8', '#8ccbdc', '#58b4da', '#8cc3d0', '#3f7186', '#1f4256'],
    mid: ['#f7b29c', '#ffdcb8', '#a5dbec', '#fbdfae', '#ee8259', '#b8495a'],
    low: ['#ffd28f', '#fff1d2', '#e2f4f1', '#ffe7ae', '#ffc25c', '#f58e55'],
    far: ['#b5929a', '#a9c6be', '#86bbb0', '#b7bd94', '#b36d5e', '#6a4353'],
    hill: ['#6d7a6b', '#76a683', '#549e78', '#87a05f', '#7a5a43', '#3d3a42'],
    near: ['#35553f', '#467f55', '#33835a', '#5d7f3b', '#4c4a2d', '#20302d'],
    floor: ['#b2674d', '#dd9068', '#e8a377', '#e0905c', '#b95a3a', '#6a3535'],
    floor2: ['#8a4638', '#b86a4a', '#cd8259', '#b9683f', '#8a3c29', '#45242a'],
    wall: ['#d59a86', '#f8ccae', '#ffe3cd', '#fbc795', '#e89564', '#8a524d'],
    wall2: ['#9a6259', '#cf957c', '#e3b095', '#cc8a64', '#a3543a', '#553139'],
    slab: ['#e3b7a6', '#ffe8d6', '#fff6ec', '#ffe2ba', '#f4ab78', '#9a6462'],
    room: ['#5e3a34', '#5a3c33', '#4d3a33', '#5f3a2a', '#c9702f', '#f0a03c'],
    leafA: ['#1f3d2c', '#24573a', '#1f5f3c', '#355a29', '#33331f', '#14231f'],
    leafB: ['#3a5d3f', '#3f8550', '#3a9156', '#62873a', '#5b5429', '#24372c'],
    leafC: ['#8c8f5e', '#8cc06a', '#7cc46f', '#b3bd58', '#c98a3c', '#5e5a3a'],
    sun: ['#fff0c4', '#fff8df', '#ffffff', '#fff3c9', '#ffe08a', '#ffc15a'],
    halo: ['#ffb35c', '#ffe2a0', '#fff6d8', '#ffdf8f', '#ff9d3c', '#ff7a3c'],
    ink: ['#17402f', '#17402f', '#12382a', '#17402f', '#fff8f3', '#fff8f3']
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`; };
  const at = (list, h) => { h = Math.max(6, Math.min(18, h)); let i = 0; while (i < KEYS.length - 2 && h > KEYS[i + 1]) i++; return [list[i], list[i + 1], (h - KEYS[i]) / (KEYS[i + 1] - KEYS[i])]; };
  const n1 = v => v.toFixed(1);
  let uid = 0;

  function tree(cx, cy, R, rnd) {
    const g = { a: '', b: '', c: '', d: '' };
    const blob = (x, y, r) => { const n = 9, p = []; const o = rnd() * 6; for (let i = 0; i < n; i++) { const t = o + i / n * Math.PI * 2, k = r * (.78 + rnd() * .42); p.push([x + Math.cos(t) * k * 1.25, y + Math.sin(t) * k * .8]); } let d = ''; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (i ? '' : `M${n1((p[n - 1][0] + a[0]) / 2)} ${n1((p[n - 1][1] + a[1]) / 2)}`) + `Q${n1(a[0])} ${n1(a[1])} ${n1(m[0])} ${n1(m[1])}`; } return d + 'Z'; };
    for (let i = 0; i < 46; i++) { const t = rnd() * 6.28, k = Math.sqrt(rnd()) * R; g.a += blob(cx + Math.cos(t) * k * 1.35, cy + Math.sin(t) * k * .68, R * .27); }
    for (let i = 0; i < 90; i++) { const t = rnd() * 6.28, k = Math.sqrt(rnd()) * R * .98, y = Math.sin(t) * k * .66; g.b += blob(cx + Math.cos(t) * k * 1.36, cy + y - R * .07, R * .1); }
    for (let i = 0; i < 120; i++) { const t = rnd() * 6.28, k = Math.sqrt(rnd()) * R, x = Math.cos(t) * k * 1.34, y = Math.sin(t) * k * .62; if (y > R * .2) continue; const s = blob(cx + x, cy + y - R * .13, R * .042); if (x < R * .25) g.c += s; if (x > -R * .25) g.d += s; }
    return g;
  }
  function palm(x, y, s, rnd) {
    let f = ''; for (let i = 0; i < 13; i++) { const a = -Math.PI * (.02 + i / 12 * .96), L = s * (62 + rnd() * 16), dx = Math.cos(a), up = -Math.sin(a), ex = x + dx * L, ey = y - up * L * .75 + Math.abs(dx) * L * .5, qx = x + dx * L * .55, qy = y - up * L * .8 - L * .12;
      const pts = []; for (let j = 1; j <= 12; j++) { const t = j / 12, px = (1 - t) ** 2 * x + 2 * (1 - t) * t * qx + t * t * ex, py = (1 - t) ** 2 * y + 2 * (1 - t) * t * qy + t * t * ey; pts.push([px, py]); const l = s * 17 * Math.sin(Math.PI * (.12 + t * .8)); f += `M${n1(px)} ${n1(py)}l${n1(-l * .35 + dx * l * .5)} ${n1(l)}M${n1(px)} ${n1(py)}l${n1(l * .35 + dx * l * .5)} ${n1(l * .75)}`; }
      f += `M${n1(x)} ${n1(y)}Q${n1(qx)} ${n1(qy)} ${n1(ex)} ${n1(ey)}`; }
    return `<path d="M${x - 3 * s} ${y}Q${x + 7 * s} ${y + 70 * s} ${x - 4 * s} ${y + 150 * s}h${9 * s}Q${x + 13 * s} ${y + 70 * s} ${x + 3 * s} ${y}Z" style="fill:var(--leafA)"/><path d="${f}" style="fill:none;stroke:var(--leafA);stroke-width:${2.5 * s};stroke-linecap:round"/><path d="${f}" transform="translate(${-1.6 * s} ${-2 * s})" style="fill:none;stroke:var(--leafB);stroke-width:${1.1 * s};stroke-linecap:round"/>`;
  }
  function blocks(x, y, cols, rows, s) { // cement breeze blocks: a square frame, a ring and four corner petals
    let holes = '', lit = '', dark = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const X = x + c * s, Y = y + r * s, m = s / 2, e = s * .09, q = s * .36;
      const petal = (a, b, sx, sy) => `M${n1(a)} ${n1(b)}h${n1(sx * q)}Q${n1(a + sx * e * 1.2)} ${n1(b + sy * e * 1.2)} ${n1(a)} ${n1(b + sy * q)}Z`;
      holes += petal(X + e, Y + e, 1, 1) + petal(X + s - e, Y + e, -1, 1) + petal(X + e, Y + s - e, 1, -1) + petal(X + s - e, Y + s - e, -1, -1) + `M${n1(X + m - s * .15)} ${n1(Y + m)}a${n1(s * .15)} ${n1(s * .15)} 0 1 0 ${n1(s * .3)} 0a${n1(s * .15)} ${n1(s * .15)} 0 1 0 ${n1(-s * .3)} 0Z`;
      lit += `M${n1(X + s)} ${n1(Y)}v${s}`; dark += `M${n1(X)} ${n1(Y + s)}h${s}`; }
    return { holes, lines: `<path d="${lit}${dark}" style="fill:none;stroke:var(--wall2);stroke-width:1.4;opacity:.7"/>` };
  }
  const pot = (x, y, s, kind, id) => { let l = ''; if (kind) for (let i = 0; i < 9; i++) { const a = (i - 4) * 6 * s, h = (80 + (i * 37 % 40)) * s; l += `<path d="M${n1(x + a * .35 - 4 * s)} ${y}C${n1(x + a - 7 * s)} ${n1(y - h * .5)} ${n1(x + a * 1.2)} ${n1(y - h * .8)} ${n1(x + a * 1.7)} ${n1(y - h)}C${n1(x + a * 1.4 + 6 * s)} ${n1(y - h * .6)} ${n1(x + a + 6 * s)} ${n1(y - h * .4)} ${n1(x + a * .35 + 4 * s)} ${y}Z" style="fill:var(--leaf${i % 3 === 0 ? 'C' : i % 2 ? 'B' : 'A'})"/>`; }
    else for (let i = 0; i < 11; i++) { const t = -Math.PI * (.08 + i / 10 * .84), L = (58 + (i * 23 % 26)) * s, ex = x + Math.cos(t) * L, ey = y - 8 * s + Math.sin(t) * L; l += `<path d="M${x} ${y}Q${n1(x + Math.cos(t) * L * .3)} ${n1(ey - 6 * s)} ${n1(ex)} ${n1(ey)}Q${n1(x + Math.cos(t) * L * .75)} ${n1(ey + 26 * s)} ${x} ${y}Z" style="fill:var(--leaf${i % 3 === 1 ? 'C' : i % 2 ? 'A' : 'B'})"/>`; }
    return `<ellipse cx="${x}" cy="${n1(y + 62 * s)}" rx="${40 * s}" ry="${7 * s}" fill="#2a0f0c" opacity=".35"/>${l}<path d="M${x - 30 * s} ${y}Q${x - 36 * s} ${y + 42 * s} ${x - 17 * s} ${y + 62 * s}H${x + 17 * s}Q${x + 36 * s} ${y + 42 * s} ${x + 30 * s} ${y}Z" fill="url(#pot${id})"/><path d="M${x - 33 * s} ${y - 7 * s}h${66 * s}v${11 * s}h${-66 * s}Z" fill="url(#pot${id})"/><path d="M${x - 31 * s} ${y + 4 * s}h${62 * s}v${5 * s}h${-62 * s}Z" fill="#3a120c" opacity=".3"/>`; };

  function make(hour, { view = [0, 0, 1440, 900], cls = '', label = '', clear = false } = {}) {
    const id = 'q' + (++uid); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const T = tree(786, 404, 164, rnd), B = blocks(905, 545, 7, 6, 31);
    const mat = (x, y, w, c, c2) => `<path d="M${x + 6} ${y + 9}l${w * .34} -52h${w}l${-w * .34} 52Z" fill="#2a0f0c" opacity=".3"/><path d="M${x} ${y}l${w * .34} -52h${w}l${-w * .34} 52Z" fill="${c}"/><path d="M${x} ${y}h${w}v5h${-w}Z" fill="${c2}"/><path d="M${x + w * .07} ${y - 10}h${w * .97}M${x + w * .29} ${y - 44}h${w * .97}" stroke="#fff8f3" stroke-width="2" opacity=".55"/>`;
    const svg = `<svg class="scene ${cls}" id="${id}" viewBox="${view.join(' ')}" preserveAspectRatio="xMidYMax slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
<defs>
<linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--top)"/><stop offset=".62" style="stop-color:var(--mid)"/><stop offset="1" style="stop-color:var(--low)"/></linearGradient>
<radialGradient id="halo${id}"><stop offset="0" style="stop-color:var(--halo)" stop-opacity=".95"/><stop offset=".25" style="stop-color:var(--halo)" stop-opacity=".45"/><stop offset="1" style="stop-color:var(--halo)" stop-opacity="0"/></radialGradient>
<linearGradient id="hz${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--low)" stop-opacity="0"/><stop offset="1" style="stop-color:var(--low)" stop-opacity=".55"/></linearGradient>
<linearGradient id="fl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--floor)"/><stop offset="1" style="stop-color:var(--floor2)"/></linearGradient>
<linearGradient id="wl${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--wall)"/><stop offset="1" style="stop-color:var(--wall2)"/></linearGradient>
<linearGradient id="un${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d0f0b" stop-opacity=".62"/><stop offset=".3" stop-color="#2d0f0b" stop-opacity=".18"/><stop offset="1" stop-color="#2d0f0b" stop-opacity="0"/></linearGradient>
<linearGradient id="col${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--slab)"/><stop offset=".45" style="stop-color:var(--wall)"/><stop offset="1" style="stop-color:var(--wall2)"/></linearGradient>
<linearGradient id="rm${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--room)"/><stop offset="1" stop-color="#2d1512"/></linearGradient>
<linearGradient id="pot${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e08a5e"/><stop offset=".3" stop-color="#c55f3b"/><stop offset="1" stop-color="#5e2218"/></linearGradient>
<linearGradient id="tr${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a44"/><stop offset=".5" stop-color="#5a3528"/><stop offset="1" stop-color="#2f1a16"/></linearGradient>
<radialGradient id="gl${id}"><stop offset="0" stop-color="#fff0c0"/><stop offset=".2" stop-color="#ffb84a" stop-opacity=".75"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
<filter id="b${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><filter id="c${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
<clipPath id="fc${id}"><path d="M-40 700Q420 668 860 702L1480 690V920H-40Z"/></clipPath>
</defs>
<rect x="-40" y="-200" width="1520" height="920" fill="url(#sky${id})"/>
<g data-sun><circle r="330" fill="url(#halo${id})"/><circle r="46" style="fill:var(--sun)"/></g>
<g filter="url(#c${id})" fill="#fffaf2" opacity=".55"><ellipse cx="380" cy="250" rx="190" ry="17"/><ellipse cx="470" cy="276" rx="130" ry="13"/><ellipse cx="1130" cy="190" rx="210" ry="18"/><ellipse cx="1030" cy="218" rx="120" ry="11"/><ellipse cx="90" cy="380" rx="150" ry="13"/></g>
<path d="M-40 560Q90 470 230 520T520 478 780 520 1040 462 1300 510 1480 470V760H-40Z" style="fill:var(--far)"/>
<path d="M-40 610Q110 540 260 578T560 540 820 590 1120 548 1480 590V780H-40Z" style="fill:var(--hill)"/>
<rect x="-40" y="440" width="1520" height="210" fill="url(#hz${id})"/>
${clear ? '' : palm(150, 548, .8, rnd) + palm(262, 582, .56, rnd) + palm(478, 570, .62, rnd)}
<path d="M-40 664Q70 612 200 640T470 628 700 652 960 640V760H-40Z" style="fill:var(--near)"/>
<path d="M-40 672Q20 640 70 662T190 650 300 668 420 652 560 672 690 656 860 676V730H-40Z" style="fill:var(--leafA)"/><path d="M-40 684Q40 656 96 676T230 668 350 682 490 670 620 686 760 674 860 690V730H-40Z" style="fill:var(--leafB)"/>
<path d="M-40 700Q420 668 860 702L1480 690V920H-40Z" fill="url(#fl${id})"/>
<g clip-path="url(#fc${id})"><path d="M-40 742H1480M-40 800H1480M-40 868H1480M330 690L120 920M560 690L470 920M790 690L830 920M1020 690L1190 920" stroke="#5e2218" stroke-width="2" opacity=".2" fill="none"/>
<g data-shadow filter="url(#b${id})" fill="#3a130e"><path d="M-14 0Q-6 -60 -10 -120H16Q10 -60 18 0Z"/><ellipse cx="0" cy="-190" rx="230" ry="92"/><ellipse cx="-110" cy="-150" rx="110" ry="50"/><ellipse cx="130" cy="-150" rx="110" ry="50"/></g>
<path data-cast="r" d="M860 760H1480V812H900Z" fill="#3a130e" filter="url(#b${id})"/></g>
<path transform="translate(42 0)" d="M722 706Q738 640 716 560Q690 500 640 460L660 452Q716 490 738 540Q746 480 800 430L818 440Q770 500 766 570Q764 640 786 706Q752 716 722 706Z" fill="url(#tr${id})"/>
<path d="${T.a}" style="fill:var(--leafA)"/><path d="${T.b}" style="fill:var(--leafB)"/><path data-am d="${T.c}" style="fill:var(--leafC)"/><path data-pm d="${T.d}" style="fill:var(--leafC)"/>
<path d="M850 735H1480V764H850Z" style="fill:var(--wall2)"/><path d="M836 726H1480V742H836Z" style="fill:var(--slab)"/>
<path d="M888 508H1480V728H888Z" fill="url(#wl${id})"/>
<path d="M1140 540H1348V728H1140Z" fill="url(#rm${id})"/><path d="M1140 690H1348V728H1140Z" fill="#a4553a" opacity=".55"/><g><rect x="1158" y="652" width="16" height="62" rx="8" fill="#c2264b"/><rect x="1177" y="646" width="16" height="68" rx="8" fill="#ffb52e"/><rect x="1196" y="656" width="16" height="58" rx="8" fill="#2f7a58"/><path d="M1162 656v52M1181 652v56M1200 662v46" stroke="#fff" opacity=".35" stroke-width="3" stroke-linecap="round"/></g><path d="M1236 714h84v-8h-84Zm8 0v14m68-14v14" stroke="#3a1a14" stroke-width="5" fill="#7a3f2b"/>
<path d="M1268 540V596" stroke="#2d1512" stroke-width="2"/><path d="M1248 618Q1250 594 1268 594T1288 618Z" fill="#17402f"/><ellipse cx="1268" cy="618" rx="20" ry="4" fill="#ffdf9a"/>
<path d="${B.holes}" fill="url(#rm${id})"/>${B.lines}<path d="${B.holes}" transform="translate(1.6 1.6)" style="fill:none;stroke:var(--slab);stroke-width:1.1;opacity:.75"/>
<path d="M888 508H1480V728H888Z" fill="url(#un${id})"/>
<rect x="1124" y="512" width="17" height="216" fill="url(#col${id})"/><rect x="1346" y="512" width="17" height="216" fill="url(#col${id})"/><rect x="868" y="512" width="17" height="216" fill="url(#col${id})"/>
<path d="M832 486L1480 470V498L832 512Z" style="fill:var(--slab)"/><path d="M832 512L1480 498V514L888 526Z" style="fill:var(--wall2)"/><path d="M832 486L1480 470V474L832 490Z" fill="#fff" opacity=".5"/>
<circle data-lamp cx="1268" cy="620" r="150" fill="url(#gl${id})"/><g data-lamp><ellipse cx="1012" cy="640" rx="150" ry="120" fill="#ff9a2e" opacity=".22" filter="url(#c${id})"/></g>
${pot(866, 700, .82, 1, id)}${pot(1398, 676, .95, 0, id)}
${mat(520, 842, 150, '#c2264b', '#7d1530')}${mat(735, 850, 150, '#ffb52e', '#b9731a')}${mat(950, 842, 150, '#1f5b43', '#0f3324')}
<g data-lamp><circle cx="604" cy="700" r="90" fill="url(#gl${id})"/><path d="M596 696h16v22h-16Z" fill="#fff0c0"/></g><path d="M594 692h20v4h-20ZM594 718h20v5h-20ZM595 696v22M613 696v22M604 692q0 -14 0 0" stroke="#2d1512" stroke-width="2" fill="#2d1512"/>
</svg>`;
    return svg;
  }
  function light(svg, h, span = [150, 1280]) {
    const st = svg.style; for (const k in TONES) { const [a, b, t] = at(TONES[k], h); st.setProperty('--' + k, mix(a, b, t)); }
    const u = (h - 6) / 12, x = span[0] + u * (span[1] - span[0]), y = 590 - Math.sin(Math.PI * u) * 470;
    svg.querySelector('[data-sun]').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const alt = Math.sin(Math.PI * u), sk = -Math.cos(Math.PI * u) * 62, len = .28 + (1 - alt) * .42;
    const s = svg.querySelector('[data-shadow]'); s.setAttribute('transform', `translate(794 708) scale(1 ${-len.toFixed(3)}) skewX(${sk.toFixed(1)})`); s.setAttribute('opacity', (.12 + .4 * Math.min(1, alt * 2.4)).toFixed(2));
    svg.querySelector('[data-cast]').setAttribute('opacity', (.42 * Math.min(1, alt * 2)).toFixed(2));
    svg.querySelector('[data-am]').setAttribute('opacity', Math.max(.12, 1 - u * 1.25).toFixed(2)); svg.querySelector('[data-pm]').setAttribute('opacity', Math.max(.12, u * 1.25 - .25).toFixed(2));
    const g = Math.max(0, Math.min(1, (h - 16.7) / 1)) + Math.max(0, 1 - (h - 6) / .9) * .7;
    svg.querySelectorAll('[data-lamp]').forEach(l => l.setAttribute('opacity', g.toFixed(2)));
    return { x, y };
  }
  /* Fills every <div data-scene="hour" data-view="x y w h"> on the page */
  function mount() {
    document.querySelectorAll('[data-scene]').forEach(el => { const h = +el.dataset.scene; el.innerHTML = make(h, { view: (el.dataset.view || '0 0 1440 900').split(' '), label: el.dataset.label || '' }); light(el.firstElementChild, h); });
  }
  const ink = h => { const [a, b, t] = at(TONES.ink, h); return t < .5 ? a : b; };
  return { make, light, mount, ink };
})();
