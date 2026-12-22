// A hand-drawn SVG archipelago. Port numbers follow the engine, not geographic scale.
(function (root) {
  'use strict';

  const ports = [
    { x: 227, y: 383, dock: [343, 335] },
    { x: 148, y: 160, dock: [261, 201] },
    { x: 474, y: 124, dock: [489, 238] },
    { x: 757, y: 238, dock: [641, 271] },
    { x: 601, y: 423, dock: [514, 374] },
  ];
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const group = (x, y, scale, contents) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${contents}</g>`;
  const use = (name, x, y, scale = 1) =>
    `<use href="#${name}" transform="translate(${x} ${y}) scale(${scale})"/>`;
  const repeat = (count, f) => Array.from({ length: count }, (_, i) => f(i)).join('');
  const oval = (x, y, rx, ry, c, alpha = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${alpha}"/>`;

  function box(x, y, w, h, top, face, side, depth = w * 0.45) {
    return group(x, y, 1, path(`M0 0l${w} 3v-${h}L0 -${h}Z`, face) +
      path(`M${w} 3l${depth} -5v-${h}l-${depth} 5Z`, side) +
      path(`M0 -${h}l${depth} -5l${w} 3l-${depth} 5Z`, top));
  }

  function home(x, y, w, h, type = 'sand') {
    const shades = {
      sand: ['#fff4c7', '#f9ce84', '#c17b52'],
      white: ['#fffef1', '#fff2d5', '#d5976e'],
      blue: ['#b9edf3', '#65b6c9', '#236283'],
    }[type];
    return box(x, y, w, h, ...shades) + group(x, y, 1,
      repeat(Math.floor(h / 8), row => repeat(Math.max(1, Math.floor(w / 6)), col =>
        path(`M${3 + col * 6} ${-h + row * 8 + 3 + col}v4l2.7 .5v-4Z`, '#254862'))));
  }

  function goods(x, y, color) {
    return box(x, y, 20, 10, ...color, 9) + group(x, y, 1,
      repeat(5, i => path(`M${i * 4 + 2} ${i * 0.6 - 1}v-8`, 'none', 'stroke="#152944" opacity=".28" stroke-width="1.6"')));
  }

  const red = ['#ffb584', '#e45c43', '#973e3b'];
  const gold = ['#ffe496', '#f7b634', '#d4771d'];
  const blue = ['#83d6e9', '#2386aa', '#185674'];
  const defs = `<defs>
    <linearGradient id="sea" x1="0" y1="0" x2=".65" y2="1">
      <stop stop-color="#1393a1"/><stop offset=".46" stop-color="#087e98"/><stop offset="1" stop-color="#095275"/>
    </linearGradient>
    <radialGradient id="shoal"><stop stop-color="#58ebc8" stop-opacity=".95"/>
      <stop offset=".68" stop-color="#26dbc6" stop-opacity=".65"/><stop offset="1" stop-color="#04d3bf" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="78" height="78" patternUnits="userSpaceOnUse">
      <path d="M0 78V0H78" stroke="#b1f4f0" fill="none" opacity=".15"/>
      <path d="M0 4V0H4M74 0h4v4M74 78h4v-4M4 78H0v-4" stroke="#b1f4f0" fill="none" opacity=".37"/>
    </pattern>
    <g id="palm">
      <path d="M-2 0Q4 -16 -4 -30Q8 -16 2 0" fill="#955932"/>
      <path d="M-4 -28Q-10 -42 -22 -27Q-12 -31 -4 -28Q-17 -31 -16 -14Q-13 -23 -4 -28Q4 -38 15 -22Q5 -27 -4 -28Z" fill="#087359"/>
      <path d="M-4 -28Q-5 -42 8 -45L-4 -28Q-7 -40 -19 -39Q-10 -35 -4 -28M-4 -28Q10 -32 13 -33Q3 -41 -4 -28" fill="#4fba56"/>
      <path d="M-4 -28Q-3 -18 9 -15Q5 -25 -4 -28Z" fill="#268d43"/>
    </g>
    <g id="peak">
      <path d="M-47 0L-29 -24L-24 -25L-7 -50L-2 -54L10 -42L13 -34L28 -26L45 0Z" fill="#a3634a"/>
      <path d="M-47 0L-29 -24L-24 -25L-7 -50L-2 -54L-11 -24L-21 -10L-20 0Z" fill="#e2a367"/>
      <path d="M-24 -25L-7 -50L-2 -54L-8 -38L-14 -36Z M-47 0L-29 -24L-30 -10Z" fill="#ffcc81"/>
      <path d="M-10 -28L4 -8L-3 -38L13 -34L28 -26L45 0H22L15 -9L18 0H-22Z" fill="#805044"/>
    </g>
    <g id="crane" stroke-linejoin="round">
      <path d="M-10 0L-4 -38H1L12 0H7L0 -22L-5 0Z" fill="#f4a121" stroke="#9b602b"/>
      <path d="M-15 -37H32M-6 -33L-2 -50L26 -38M27 -37L27 -21L31 -24" fill="none" stroke="#7d4a2e" stroke-width="1.5"/>
      <path d="M-15 -40H32V-36H-15Z" fill="#ffcb43"/><path d="M-13 -40V-32H-7V-40Z" fill="#ce6530"/>
    </g>
    <g id="light">
      <path d="M-8 0L-4 -32H4L8 0Z" fill="#fff6d7"/><path d="M-6 -9L-5 -17H6L7 -9ZM-5 -23L-4 -30H4L5 -23Z" fill="#df4b38"/>
      <path d="M-7 -31H7V-33H4V-40H-4V-33H-7Z" fill="#164159"/>
      <path d="M-7 -40L0 -46L7 -40Z" fill="#f47349"/><path d="M-2 -38H2V-33H-2Z" fill="#ffe376"/>
    </g>
    <g id="rock"><path d="M-9 2L-4 -5L1 -7L8 0L3 4Z" fill="#c48051"/>
      <path d="M-9 2L-4 -5L1 -7L-1 1Z" fill="#ffd782"/></g>
    <g id="tern"><path d="M-12 -4Q-5 -5 0 2Q6 -6 12 -4Q5 -3 0 5Q-5 -2 -12 -4" fill="#fffcde"/></g>
    <g id="buoy"><ellipse cx="0" cy="2" rx="8" ry="2" fill="#a1ebdf"/>
      <path d="M-4 0L-2 -10H2L4 0Z" fill="#e34b35"/><path d="M-3 -4H3" stroke="#ffecd9" stroke-width="3"/></g>
    <g id="dhow"><path d="M-17 0Q5 9 18 -1L12 5Q1 10 -10 7Z" fill="#643d32"/>
      <path d="M1 0V-30L-14 -2ZM4 -21L14 -2L4 0Z" fill="#fff8df"/></g>
    <g id="cloud">${oval(0, 0, 53, 10, '#fff')}${oval(-23, -8, 22, 14, '#fff')}${oval(5, -14, 24, 21, '#fff')}${oval(28, -7, 12, 12, '#fff')}</g>
  </defs>`;

  function island(x, y, scale, buildings) {
    const edge = 'M-95 3Q-105 -11 -76 -18L-50 -25L-48 -31L-19 -39L2 -35L23 -32L32 -36L65 -26L82 -13L78 -8Q111 0 90 15L69 18L49 28L2 30L-13 25L-40 29L-57 21L-78 20Z';
    const strip = (dy, size, color, opacity = 1) =>
      path(edge, color, `transform="translate(0 ${dy}) scale(${size})" opacity="${opacity}"`);
    return group(x, y, scale, oval(0, 5, 168, 83, 'url(#shoal)') +
      strip(6, 1.28, '#9affe1', .35) + strip(6, 1.18, '#16baac') +
      strip(6, 1.09, '#affbe0') + strip(5, 1, '#be7c43') + strip(2, 1, '#ffe3a3') +
      strip(-2, .91, '#f0bd70') + strip(-5, .78, '#a4c758') +
      use('rock', -100, 12, .8) + use('rock', -107, 18, .45) + use('rock', 87, 19, .8) +
      path('M-30 14L38 10L90 29L78 34L33 17L-30 21Z', '#794332') +
      path('M-30 11L38 7L90 26L78 31L33 14L-30 19Z', '#bb7548') +
      repeat(6, i => path(`M${35 + i * 9} ${11 + i * 3}l-6 5m5 1v5`, 'none', 'stroke="#774935" stroke-width="2"')) +
      buildings);
  }

  const landscape = [
    use('peak', -33, -8, 1.25) + use('peak', 21, -17, .78) + use('palm', -68, 6, .82) +
    home(-55, 3, 19, 19, 'white') + home(-29, 0, 21, 31) + home(-15, 9, 22, 17, 'white') +
    use('crane', 46, 2, 1.14) + goods(8, 7, blue) + goods(8, -4, gold) + goods(29, 12, red) + use('palm', -36, 15, .64),
    use('peak', 32, -13, .85) + use('palm', -59, 7) + use('palm', 61, 0, 1.1) +
    home(-40, 2, 15, 40, 'white') + home(-11, 1, 25, 37) + home(19, 8, 22, 22, 'white') +
    path('M-17 -34Q2 -68 20 -34Z', '#278781') + home(-34, 12, 17, 18) + use('palm', -47, 15, .65) + goods(2, 16, gold),
    use('palm', -69, 8, .93) + home(-53, 0, 18, 37, 'blue') + home(-28, -4, 14, 54, 'white') +
    path('M-10 -3L-6 -63L-2 -63V-77L3 -77L6 -107L9 -70L13 -70L14 -48L19 -46L23 -7Z', '#baf1f1') +
    path('M6 -107L9 -70L13 -70L14 -48L19 -46L23 -7L7 -6Z', '#4385a6') +
    home(24, -2, 16, 48, 'blue') + home(43, 3, 14, 32, 'white') + home(-18, 8, 19, 19) +
    use('crane', 59, 7, .86) + goods(-50, 12, blue) + goods(11, 13, red) + use('palm', -27, 19, .62),
    use('peak', -20, -16, 1.25) + use('peak', 24, -10, .85) + use('palm', 62, 4, 1.12) +
    home(-45, 1, 21, 26, 'white') + home(-19, 1, 27, 21, 'white') +
    path('M-20 -21Q-18 -36 -3 -42Q11 -37 12 -21Z', '#f5b733') +
    home(16, 3, 14, 45, 'white') + path('M15 -43L24 -56L34 -46Z', '#148176') +
    home(-31, 10, 18, 16) + goods(9, 14, blue) + use('palm', -57, 12, .74),
    use('palm', -54, -3, 1.24) + use('palm', -71, 3, .89) + use('palm', 35, -5, 1.3) +
    home(-28, -4, 17, 31) + home(-6, 2, 21, 19, 'white') + use('light', 61, 6, 1.32) +
    use('palm', -36, 12, .68) + goods(-17, 15, red) + goods(5, 16, gold) + goods(5, 6, blue),
  ];

  function compass() {
    return group(824, 459, 1, `<g stroke="#daece0" fill="none" opacity=".67">
      <circle r="40"/><circle r="46" stroke-width="4" stroke-dasharray="1 5.02"/>
      ${repeat(8, i => `<g transform="rotate(${45 * i}) scale(${i % 2 ? .59 : 1})">
      <path d="M-9 0L0 -56L9 0Z"/><path d="M0 0V-56L9 0Z" fill="#daece0"/></g>`)}
      </g><circle r="5" fill="#efc577"/><text y="-64" text-anchor="middle" fill="#d6e9d7" font-family="serif" font-size="18">N</text>`);
  }

  function water(detail) {
    let val = 197;
    const rand = () => ((val = val * 16807 % 2147483647) / 2147483647);
    const glitter = repeat(detail, () => {
      const x = Math.round(rand() * 900);
      const y = Math.round(rand() * 560);
      const bright = rand() > .24;
      const size = Math.round(2 + rand() * 11);
      return path(`M${x} ${y}q${size} -3 ${size * 2} 0q${-size} 2 ${-size * 2} 0`,
        bright ? '#a8f8eb' : '#003d5c', `opacity="${(.045 + rand() * .19).toFixed(2)}"`);
    });
    return `<path fill="url(#sea)" d="M0 0H900V560H0Z"/>${glitter}
      <path fill="url(#grid)" d="M0 0H900V560H0Z"/>`;
  }

  function scenery(detail = 1060) {
    return defs + water(detail) + compass() +
      island(7, 299, .49, use('peak', 4, -4, .72) + use('palm', 29, 6, 1.2)) +
      island(888, 81, .59, use('light', -31, 1, 1.6) + use('rock', 11, 3, 2.5)) +
      island(392, 531, .39, use('palm', 12, 0, 1.6) + use('palm', -12, -1)) +
      ports.map(({ x, y }, i) => island(x, y, i === 0 ? 1.04 : .92, landscape[i])).join('') +
      use('buoy', 81, 357, .8) + use('buoy', 562, 223) + use('buoy', 396, 421, .87) +
      `<g class="drift">${use('dhow', 329, 89, .84)}${use('dhow', 784, 346, .66)}${use('dhow', 95, 458, .94)}</g>
      <g class="birds">${use('tern', 288, 135, .8)}${use('tern', 303, 126, .6)}${use('tern', 306, 144, .53)}${use('tern', 622, 101, .95)}${use('tern', 651, 117, .6)}${use('tern', 632, 122, .57)}${use('tern', 481, 471, .75)}${use('tern', 468, 463, .5)}</g>
      <g opacity=".33" class="clouds">${use('cloud', 14, 115)}${use('cloud', 205, 5, .75)}${use('cloud', 868, 375, .83)}${use('cloud', 734, 547, .66)}</g>`;
  }

  function ship() {
    return `<g class="bob">
      <path fill="#aeffea" opacity=".56" d="M-58 -2Q-22 18 49 1Q16 23 -53 11L-41 7Z"/>
      <path fill="#b53b29" d="M-43 -10L46 -10L31 8L-30 6Z"/>
      <path fill="#132f48" d="M-46 -12L49 -15L37 2L-36 1Z"/>
      <path fill="#ffdc94" d="M-46 -13L49 -16L47 -13L-45 -10Z"/>
      ${box(-35, -15, 15, 17, '#fbfaec', '#fcf7e3', '#b8d1d4')}
      <path d="M-30 -34V-48L-17 -43L-30 -41" stroke="#312f38" fill="#f65b37" stroke-width="1.5"/>
      <path fill="#165371" d="M-34 -29H-22V-25H-34Z"/>
      ${goods(-11, -16, red)}${goods(10, -16, blue)}${goods(0, -27, gold)}
      <path d="M-40 -4H-22" stroke="#fffbdb" stroke-width="2" stroke-dasharray="3 3"/>
    </g>`;
  }

  function course(from, to) {
    const [x, y] = ports[from].dock;
    const [a, b] = ports[to].dock;
    // Control points bend routes into open water, symmetrically in both directions.
    const mid = { '01': [234, 287], '02': [457, 335], '03': [513, 302],
      '04': [403, 400], '12': [361, 160], '13': [406, 206],
      '14': [392, 249], '23': [582, 180], '24': [534, 299], '34': [644, 372] };
    const [cx, cy] = mid[[from, to].sort().join('')];
    return `M${x} ${y}Q${cx} ${cy} ${a} ${b}`;
  }

  const chart = { scenery, ship, ports, course };
  if (typeof module === 'object' && module.exports) module.exports = chart;
  else root.ChartArt = chart;
})(globalThis);
