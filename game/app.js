(() => {
  'use strict';
  const E = window.Marafi;
  const A = window.ChartArt;
  const { icon: i, cargo } = window.Marks;
  const $ = id => document.getElementById(id);
  const store = 'almrany.marafi.v1';
  let saved = true;
  let corrupt = false;
  function read(name) {
    try { return localStorage.getItem(name); } catch { saved = false; return null; }
  }
  function persist(name, value) {
    try { localStorage.setItem(name, value); } catch { saved = false; }
  }

  let state = E.create();
  const raw = read(store);
  if (raw) {
    try { state = E.decode(raw); } catch { corrupt = true; }
  }
  let lang = read(store + '.lang') === 'en' ? 1 : 0;
  let sound = read(store + '.sound') === '1';
  let busy = false;
  let to, good, qty, noticeTimer, audio;
  const t = key => window.MarafiText[key][lang];
  const port = n => t('ports')[n];
  const name = n => t('goods')[n];
  const fmt = n => n.toLocaleString('en-US');
  const amount = (n, sign = false) =>
    `<bdi dir="ltr">${n < 0 ? '−' : sign && n > 0 ? '+' : ''}${fmt(Math.abs(n))}</bdi>`;
  const days = n => lang ? n + (n === 1 ? ' day' : ' days')
    : n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n < 11 ? n + ' أيام' : n + ' يومًا';
  const total = () => E.MODES[state.mode];
  const playing = () => E.outcome(state) === 'playing';
  const current = () => E.quote(state, to, good, qty);
  const onlyIcon = (act, label, glyph) =>
    `<button class="tool" data-act="${act}" aria-label="${label}" title="${label}">${i(glyph)}</button>`;
  const metric = (label, value, glyph) =>
    `<div class="metric">${i(glyph)}<span><small>${label}</small><strong>${value}</strong></span></div>`;
  const row = (k, v, cls = '') =>
    `<div class="pair ${cls}"><span>${k}</span><strong>${v}</strong></div>`;
  const btn = (act, label, cls = 'primary') =>
    `<button data-act="${act}" class="${cls}">${label}</button>`;

  function selectRoute(dest) {
    const q = E.best(state, dest);
    to = q?.to ?? dest ?? ((state.port + 1) % E.PORTS.length);
    good = q?.good ?? 0;
    qty = E.quote(state, to, good).max;
  }

  function top() {
    const level = state.level;
    $('top').innerHTML = `
      <div class="brand">${i('logo')}<div><h1>${t('title')}</h1><small>ALMRANY GAMES</small></div></div>
      <div class="stats">${metric(t('cash'), amount(state.cash), 'cash')}
        ${metric(t('left'), `<bdi dir="ltr">${E.left(state)} <span>/ ${total().days}</span></bdi>`, 'time')}
        <button class="hold" title="${t('upgrade')}" data-act="upgrade">${metric(t('hold'), E.HOLDS[level], 'box')}
        ${level < 2 ? i('up', 'up') : ''}</button>
      </div>
      <nav><button data-act="language" class="language" lang="${lang ? 'ar' : 'en'}">${i('globe')}${lang ? 'العربية' : 'English'}</button>
      ${onlyIcon('guide', t('guide'), 'help')}${onlyIcon('menu', t('menu'), 'more')}</nav>`;
    $('foot').innerHTML = `<span>${i(saved ? 'tick' : 'close')} ${t(saved ? 'saved' : 'unsaved')}</span>
      <span>ALMRANY GAMES &nbsp; / &nbsp; v0.1.0</span>`;
  }

  function map() {
    $('map').setAttribute('aria-label', t('map'));
    const weather = E.weather(state);
    const change = { wind: '−20%', rain: '+40%', fair: '' }[weather];
    $('climate').innerHTML = `${i(weather)} ${t(weather)} ${change ? '<bdi dir="ltr">' + change + '</bdi> ' + t('fuel') : ''}`;
    $('map-tools').innerHTML = `${btn('market', i('cash') + t('market'), 'map-btn')}
      ${btn('hint', i('light') + t('hint'), 'map-btn idea')}`;
    $('pins').innerHTML = A.ports.map(({ x, y }, index) => {
      const home = state.port === index;
      const active = to === index;
      const status = home ? 'here' : active ? 'dest' : '';
      const label = home ? t('here') : active ? t('to') : '';
      return `<button style="left:${x / 9}%;top:${(y + 44) / 5.6}%" class="pin ${status}"
        data-act="port" data-value="${index}" aria-pressed="${active}" title="${[port(index), label].filter(Boolean).join(' · ')}"
        ${home || !playing() ? 'disabled' : ''}>
        ${i(home ? 'anchor' : 'pin')}${port(index)}${home ? '<em>' + t('here') + '</em>' : ''}</button>`;
    }).join('');
    const path = index => A.course(state.port, index);
    $('paths').innerHTML = A.ports.map(({ dock }, n) => n === state.port || n === to ? '' :
      `<path d="${path(n)}" class="lane"/><circle cx="${dock[0]}" cy="${dock[1]}" r="4" fill="#edf7ef"/>`).join('') +
      `<path d="${path(to)}" class="under"/><path d="${path(to)}" id="course" class="course"/>
       <circle cx="${A.ports[to].dock[0]}" cy="${A.ports[to].dock[1]}" r="8" fill="#ffbd3e" stroke="#fff5c5" stroke-width="3"/>`;
    const [x, y] = A.ports[state.port].dock;
    placeShip(x, y);
  }

  function placeShip(x, y) {
    const flip = A.ports[to].dock[0] < A.ports[state.port].dock[0] ? -1 : 1;
    $('vessel').setAttribute('transform', `translate(${x} ${y}) scale(${flip} 1)`);
  }

  function mission() {
    const target = total().target;
    const pct = Math.min(100, Math.floor(100 * state.cash / target));
    const order = E.contract(state);
    const deadline = order ? order.until - state.elapsed : 0;
    $('mission').innerHTML = `
      <div class="card goal">
        <div class="pair"><strong>${i('goal')}${t('goal')}</strong><small>${t(state.mode)}</small></div>
        <div class="progress"><bdi dir="ltr">${fmt(state.cash)} <span>/ ${fmt(target)}</span></bdi>
        <bdi>${pct}%</bdi></div><progress max="100" value="${pct}" aria-label="${t('goal')}"></progress>
      </div>
      ${order && playing() ? `<button class="card order" data-act="order" title="${t('orderHint')}">
        <span class="pair"><strong>${i('task')}${t('order')}</strong><b>${i('cash')} ${amount(order.bonus, true)}</b></span>
        <span class="deliver">${cargo(order.good)} <span>${order.min} × ${name(order.good)} ${i('arrow', 'flip')} ${port(order.to)}
        <small>${t('deadline')} ${!lang && deadline === 2 ? 'يومين' : days(deadline)}</small></span>${i('arrow', 'flip end')}</span>
        </button>` : `<div class="card order"><strong>${i('tick')}${playing() ? t('orderDone') : t(E.outcome(state))}</strong>
        <p>${playing() ? t('nextOrder') : t('balance') + ' · ' + fmt(state.cash)}</p></div>`}
    `;
  }

  function plan() {
    const q = current();
    const head = `<div class="pair plan-head"><h2>${i('route')} ${t('plan')}</h2>
      <button data-act="log" class="link">${i('book')}${t('log')}</button></div>`;
    if (!playing()) {
      $('plan').innerHTML = head + `<div class="result">${i('star')}<h2>${t(E.outcome(state))}</h2>
        <p>${t('balance')} · ${fmt(state.cash)}</p>${btn('results', t('review'))}${btn('new', t('new'), 'secondary')}</div>`;
      return;
    }
    $('plan').innerHTML = head + `
      <div class="route">
        <div><small>${t('from')}</small><strong>${port(state.port)}</strong></div>
        <div class="crossing">${i('ship', 'flip')}<span>${days(q.days)}</span></div>
        <label><small>${t('to')}</small><span>${port(to)} ${i('down')}</span>
        <select id="destination" aria-label="${t('to')}">${E.PORTS.map((_, id) => state.port === id ? '' :
          `<option value="${id}" ${to === id ? 'selected' : ''}>${port(id)}</option>`).join('')}</select></label>
      </div>
      <div class="table-line column-title"><span>${t('price')}</span><span>${t('buy')}</span><span>${t('sell')}</span><span>${t('margin')}</span></div>
      <div class="choices">${E.GOODS.map((_, id) => {
        const offer = E.quote(state, to, id);
        const delta = offer.sell - offer.buy;
        return `<button class="table-line item" aria-pressed="${id === good}" data-act="good" data-value="${id}">
        <span>${cargo(id)}${name(id)}</span><span>${offer.buy}</span><span>${offer.sell}</span>
        <strong class="${delta < 0 ? 'minus' : 'plus'}">${amount(delta, true)}</strong></button>`;
      }).join('')}</div>
      <div class="load"><div class="pair"><label for="load">${t('quantity')}</label>
        <button class="link" data-act="max">${t('maximum')} · ${q.max}</button></div>
        <div class="slider" dir="ltr"><button data-act="minus" aria-label="−1">${i('minus')}</button>
        <input id="load" type="range" min="0" max="${q.max}" step="1" value="${qty}">
        <button data-act="plus" aria-label="+1">${i('plus')}</button>
        <output id="count" for="load"></output></div></div>
      <div id="quote"></div>
      <div class="actions">${btn('sail', '', 'primary')}${btn('wait', i('time') + t('wait'), 'secondary')}</div>`;
    updateQuote();
  }

  function updateQuote() {
    const q = current();
    $('load').value = qty;
    $('load').style.setProperty('--fill', (q.max ? 100 * qty / q.max : 0) + '%');
    $('count').textContent = qty;
    document.querySelector('[data-act=minus]').disabled = qty === 0;
    document.querySelector('[data-act=plus]').disabled = qty === q.max;
    $('quote').innerHTML =
      row(t('purchase'), amount(q.buy * qty)) +
      row(t('fuel'), amount(q.fee)) +
      row(t('sales'), amount(q.sales)) +
      (q.bonus ? row(t('bonus'), amount(q.bonus, true), 'bonus') : row(t('after'), amount(state.cash + q.net))) +
      row(t('profit'), amount(q.net, true), 'net ' + (q.net < 0 ? 'minus' : 'plus'));
    const sail = document.querySelector('[data-act=sail]');
    sail.disabled = !!q.error;
    sail.innerHTML = q.error ? t(q.error) : i('ship') + (qty ? t('sail') + ' ' + port(to) : t('emptyTrip'));
  }

  function render() {
    document.documentElement.dir = lang ? 'ltr' : 'rtl';
    document.documentElement.lang = lang ? 'en' : 'ar';
    document.title = t('title') + ' • Almrany Games';
    top();
    map();
    mission();
    plan();
  }

  function notice(body) {
    clearTimeout(noticeTimer);
    $('notice').innerHTML = body;
    $('notice').classList.toggle('show', !!body);
    noticeTimer = setTimeout(() => $('notice').classList.remove('show'), 3900);
  }

  function show(title, html) {
    const box = $('dialog');
    box.innerHTML = `<div class="pair"><h2 id="modal-title">${title}</h2>
      ${onlyIcon('close', t('close'), 'close')}</div>${html}`;
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    box.querySelector('[data-act=close]').focus({ preventScroll: true });
  }

  function ledger() {
    const lines = [...state.ledger].reverse().map(m => {
      const title = m.type === 'sail' ? `${port(m.from)} ${i('arrow', 'flip')} ${port(m.to)}` : t(m.type);
      const body = m.type === 'sail' ? (m.qty ? m.qty + ' × ' + name(m.good) : t('emptyTrip')) +
        ' · ' + t('fuel') + ' ' + m.fee + (m.bonus ? ' · ' + t('bonus') + ' ' + m.bonus : '') : '';
      return `<li><div class="pair"><b>${title}</b><b class="${m.net < 0 ? 'minus' : 'plus'}">${amount(m.net, true)}</b></div>
      <small>${m.days ? days(m.days) + ' · ' : ''}${body}</small>
      <div class="pair"><small>${t('played')} ${m.time}</small><small>${t('cash')} ${fmt(m.balance)}</small></div></li>`;
    }).join('');
    show(t('log'), lines ? '<ol>' + lines + '</ol>' : '<p>' + t('empty') + '</p>');
  }

  function market() {
    show(t('market'), `<div class="price-wrap"><table>
      <thead><tr><th>${t('price')}</th>${E.GOODS.map((_, g) => `<th>${cargo(g)}${name(g)}</th>`).join('')}</tr></thead>
      <tbody>${E.PORTS.map((_, p) => `<tr class="${state.port === p ? 'local' : ''}"><th>
        ${p === state.port || !playing() ? port(p) : `<button class="link" data-act="port" data-value="${p}">${port(p)}</button>`}</th>
        ${E.GOODS.map((_, g) => '<td>' + E.market(state, p, g).price + '</td>').join('')}</tr>`).join('')}</tbody></table></div>
      <p>${t('noNetwork')} · ${t('unit')}</p>${btn('close', t('go'), 'secondary')}`);
  }

  function summary() {
    const count = state.ledger.filter(m => m.type === 'sail').length;
    show(t(E.outcome(state)), `<p>${t(E.outcome(state) === 'won' ? 'winner' : 'loser')}</p>
      <div class="details">${row(t('balance'), amount(state.cash))}${row(t('goal'), amount(total().target))}
      ${row(t('played'), state.elapsed)}${row(t('voyages'), count)}</div>
      ${btn('new', t('new'))}${btn('again', t('again'), 'secondary')}${btn('log', t('log'), 'secondary')}`);
  }

  function advice() {
    const q = E.best(state);
    if (!q || q.net <= 0) return show(t('hint'), '<p>' + t('noPick') + '</p>');
    show(t('hint'), `<p>${t('hintBody')}</p><div class="details">
      ${row(t('to'), port(q.to))}${row(t('price'), q.qty + ' × ' + name(q.good))}
      ${row(t('profit'), amount(q.net, true))}${row(t('perDay'), amount(Math.round(q.net / q.days), true))}</div>
      ${btn('choose', t('choose'))}`);
  }

  function upgrade() {
    const cost = E.upgradeCost(state);
    if (cost === null) return show(t('upgrade'), '<p>' + t('maxed') + '</p>');
    show(t('upgrade'), `<p>${t('extra')}</p><div class="details">
      ${row(t('hold'), E.HOLDS[state.level] + i('arrow', 'flip') + E.HOLDS[state.level + 1])}
      ${row(t('cash'), amount(state.cash))}${row(t('upgrade'), amount(-cost))}</div>
      ${cost > state.cash ? '<p class="minus">' + t('funds') + '</p>' : btn('buyHold', t('upgrade'))}`);
  }

  function start(mode, replay = false) {
    const seed = replay ? state.seed : Math.floor(Math.random() * 0x100000000);
    state = E.create(mode, seed);
    selectRoute();
    persist(store, E.encode(state));
    render();
    notice('');
  }

  function chime() {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
      for (const [idx, note] of [440, 659].entries()) {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        const now = audio.currentTime + idx * .1;
        osc.frequency.value = note;
        gain.gain.setValueAtTime(.068, now);
        gain.gain.exponentialRampToValueAtTime(.0001, now + .38);
        osc.connect(gain).connect(audio.destination);
        osc.start(now);
        osc.stop(now + .4);
      }
    } catch { /* Sound is optional on browsers without audio access. */ }
  }

  function settle(next) {
    const previous = state.port;
    state = next;
    const move = state.ledger.at(-1);
    persist(store, E.encode(state));
    if (move.type === 'sail') selectRoute(previous);
    else selectRoute(to);
    busy = false;
    document.querySelector('main').inert = false;
    render();
    if (!playing()) return summary();
    if (move.type === 'sail') notice(i('anchor') + t('arrive') + ' ' + port(state.port) + ' · ' + amount(move.net, true));
    else notice(move.type === 'wait' ? t('next') : t('hold') + ' · ' + E.HOLDS[state.level]);
  }

  function sail() {
    const q = current();
    if (q.error || busy) return;
    const next = E.apply(state, { type: 'sail', to, good, qty });
    chime();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return settle(next);
    busy = true;
    document.querySelector('main').inert = true;
    document.querySelector('[data-act=sail]').textContent = t('sailing');
    const path = $('course');
    const length = path.getTotalLength();
    const begin = performance.now();
    const frame = now => {
      const f = Math.max(0, Math.min(1, (now - begin) / (600 + 205 * q.days)));
      const pt = path.getPointAtLength(length * f * f * (3 - 2 * f));
      placeShip(pt.x, pt.y);
      if (f < 1) requestAnimationFrame(frame);
      else settle(next);
    };
    requestAnimationFrame(frame);
  }

  function dispatch(action, value) {
    if (busy) return;
    const modal = $('dialog');
    if (modal.open) modal.close();
    if (!playing() && ['upgrade', 'hint', 'wait', 'order'].includes(action)) return summary();
    switch (action) {
      case 'close': return;
      case 'language':
        lang = 1 - lang;
        persist(store + '.lang', lang ? 'en' : 'ar');
        notice('');
        return render();
      case 'menu':
        return show(t('menu'), `<div class="menu">
          ${btn('guide', i('help') + t('guide'), 'secondary')}
          ${btn('log', i('book') + t('log'), 'secondary')}
          ${btn('sound', i(sound ? 'mute' : 'bell') + t(sound ? 'musicOff' : 'musicOn'), 'secondary')}
          ${btn('new', i('reset') + t('new'), 'secondary')}</div><p>${t('noNetwork')}</p>`);
      case 'sound':
        sound = !sound;
        persist(store + '.sound', sound ? '1' : '0');
        chime();
        return dispatch('menu');
      case 'guide':
        return show(t('guide'), '<ol>' + [1, 2, 3, 4, 5].map(n => '<li>' + t('help' + n) + '</li>').join('') +
          '</ol>' + btn('close', t('go')));
      case 'market': return market();
      case 'hint': return advice();
      case 'log': return ledger();
      case 'results': return summary();
      case 'new':
        return show(t('new'), `<p>${t('reset')}</p>` + Object.entries(E.MODES).map(([key, m]) =>
          btn(key, t(key) + ' · ' + days(m.days) + ' · ' + fmt(m.target), 'secondary')).join('') +
          btn('close', t('cancel'), 'link'));
      case 'trader': case 'captain': return start(action);
      case 'again': return start(state.mode, true);
      case 'upgrade': return upgrade();
      case 'buyHold': return settle(E.apply(state, { type: 'upgrade' }));
      case 'wait': return show(t('wait'), '<p>' + t('waitAsk') + '</p>' + btn('tomorrow', t('wait')));
      case 'tomorrow': return settle(E.apply(state, { type: 'wait' }));
      case 'port': case 'choose':
        selectRoute(action === 'port' ? value : undefined);
        map();
        plan();
        break;
      case 'order': {
        const demand = E.contract(state);
        if (!demand) return;
        if (demand.to === state.port) return notice(t('moveFirst'));
        to = demand.to;
        good = demand.good;
        qty = E.quote(state, to, good).max;
        map();
        plan();
        if (!current().bonus) notice(t('unavailable'));
        break;
      }
      case 'good':
        good = value;
        qty = E.quote(state, to, good).max;
        plan();
        break;
      case 'max': case 'minus': case 'plus': {
        const max = current().max;
        qty = action === 'max' ? max : Math.max(0, Math.min(max, qty + (action === 'plus' ? 1 : -1)));
        return updateQuote();
      }
      case 'sail':
        if (current().net < 0) return show(t('confirm'), '<p>' + t('loss') + '</p><div class="details">' +
          row(t('net'), amount(current().net)) + row(t('after'), amount(state.cash + current().net)) +
          '</div>' + btn('confirmed', t('confirm')) + btn('close', t('cancel'), 'secondary'));
        return sail();
      case 'confirmed': return sail();
    }
  }

  document.addEventListener('click', event => {
    const el = event.target.closest('button[data-act]');
    if (!el || el.disabled) return;
    const { act, value } = el.dataset;
    dispatch(act, Number(value));
    if (!el.isConnected && !busy && !$('dialog').open) {
      const replacement = [...document.querySelectorAll('button[data-act]')]
        .find(item => item.dataset.act === act && item.dataset.value === value);
      replacement?.focus({ preventScroll: true });
    }
  });
  document.addEventListener('input', event => {
    if (event.target.id !== 'load' || busy) return;
    qty = Number(event.target.value);
    updateQuote();
  });
  document.addEventListener('change', event => {
    if (event.target.id !== 'destination' || busy) return;
    selectRoute(Number(event.target.value));
    map();
    plan();
    $('destination').focus({ preventScroll: true });
  });

  $('islands').innerHTML = A.scenery();
  $('vessel').innerHTML = A.ship();
  selectRoute();
  render();
  if (corrupt) notice(t('invalid'));
  else if (!playing()) summary();
})();
