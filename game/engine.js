// Pure rules. Time, inventory and money advance only inside apply().
(function expose(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Marafi = api;
})(globalThis, function createEngine() {
  'use strict';

  const PORTS = ['aden', 'mocha', 'dubai', 'muscat', 'salalah'];
  const GOODS = ['coffee', 'cloth', 'spices', 'devices'];
  // Illustrative values for a fictional archipelago. All prices are whole coins.
  const BASE = [
    [52,  84, 108, 165],
    [34, 104, 124, 202],
    [88,  63, 120, 122],
    [75,  88,  92, 187],
    [69, 110,  66, 178],
  ];
  const DAYS = [
    [0, 1, 3, 3, 2],
    [1, 0, 2, 3, 3],
    [3, 2, 0, 1, 2],
    [3, 3, 1, 0, 1],
    [2, 3, 2, 1, 0],
  ];
  const MODES = {
    trader: { days: 20, target: 11000 },
    captain: { days: 16, target: 12500 },
  };
  const HOLDS = [18, 26, 36];
  const UPGRADES = [1150, 1650];
  const START = 2400;
  const PERIOD = 5;
  const code = 'marafi-1';
  const int = Number.isSafeInteger;

  // Address each sample by its coordinates. Previewing a quote never rolls a new market.
  function sample(seed, day, slot, count) {
    let bits = seed ^ Math.imul(day + 11, 0x9e3779b1) ^ Math.imul(slot + 7, 0x85ebca6b);
    bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
    bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
    return ((bits ^ (bits >>> 16)) >>> 0) % count;
  }

  function create(mode = 'trader', seed = 295) {
    if (!Object.hasOwn(MODES, mode) || typeof mode !== 'string' ||
        !int(seed) || seed < 0 || seed > 0xffffffff) throw Error('invalid game');
    return {
      mode, seed, port: 0, cash: START, elapsed: 0, level: 0,
      fulfilled: -1, ledger: [],
    };
  }

  function left(s) { return MODES[s.mode].days - s.elapsed; }

  function outcome(s) {
    if (s.cash >= MODES[s.mode].target) return 'won';
    return left(s) === 0 ? 'lost' : 'playing';
  }

  function weather(s) {
    const roll = s.elapsed === 0 ? 4 : sample(s.seed, s.elapsed, 73, 10);
    return roll < 2 ? 'wind' : roll > 7 ? 'rain' : 'fair';
  }

  function contract(s) {
    const period = Math.floor(s.elapsed / PERIOD);
    if (s.fulfilled === period || left(s) === 0) return null;
    // A buyer pays a premium for one complete delivery in the current window.
    const to = 1 + sample(s.seed, period, 91, 4);
    const good = [3, 3, 0, 3, 1][to];
    const min = 7 + sample(s.seed, period, 92, 5);
    const until = Math.min((period + 1) * PERIOD, MODES[s.mode].days);
    return { period, to, good, min, until, bonus: 480 + period * 100 };
  }

  function market(s, port, good) {
    if (!int(port) || !PORTS[port] || !int(good) || !GOODS[good]) throw Error('invalid market');
    const key = port * GOODS.length + good;
    const pct = 86 + sample(s.seed, s.elapsed, key, 29);
    const price = Math.round(BASE[port][good] * pct / 100);
    const stock = 11 + sample(s.seed, s.elapsed, key + 30, 26);
    return { price, stock };
  }

  function quote(s, to, good, requested) {
    if (!int(to) || !PORTS[to] || to === s.port) throw Error('invalid destination');
    const { price: buy, stock } = market(s, s.port, good);
    const sell = market(s, to, good).price;
    const days = DAYS[s.port][to];
    const fuel = (35 + 45 * days) * ({ wind: 0.8, rain: 1.4, fair: 1 })[weather(s)];
    const fee = Math.round(fuel);
    const capacity = HOLDS[s.level];
    const max = Math.max(0, Math.min(stock, capacity, Math.floor((s.cash - fee) / buy)));
    const qty = requested === undefined ? max : requested;
    if (!int(qty) || qty < 0) throw Error('invalid quantity');
    const order = contract(s);
    const due = s.elapsed + days;
    const bonus = order && order.to === to && order.good === good &&
      qty >= order.min && due <= order.until ? order.bonus : 0;
    const cost = qty * buy + fee;
    const sales = sell * qty;
    const net = sales + bonus - cost;
    let error = null;
    if (outcome(s) !== 'playing') error = 'finished';
    else if (days > left(s)) error = 'time';
    else if (qty > stock || qty > capacity) error = 'quantity';
    else if (cost > s.cash) error = 'funds';
    return { from: s.port, to, good, days, fee, buy, sell, stock, max, qty,
      cost, sales, bonus, net, error };
  }

  function upgradeCost(s) { return UPGRADES[s.level] ?? null; }

  function apply(s, action) {
    if (outcome(s) !== 'playing') throw Error('finished');
    let move;
    const next = { ...s };
    switch (action.type) {
      case 'sail': {
        if (!int(action.qty)) throw Error('missing quantity');
        const q = quote(s, action.to, action.good, action.qty);
        if (q.error) throw Error(q.error);
        next.port = q.to;
        if (q.bonus) next.fulfilled = contract(s).period;
        move = { type: 'sail', ...q };
        break;
      }
      case 'wait':
        move = { type: 'wait', days: 1, net: 0 };
        break;
      case 'upgrade': {
        const cost = upgradeCost(s);
        if (cost === null || cost > s.cash) throw Error('upgrade unavailable');
        next.level++;
        move = { type: 'upgrade', days: 0, net: -cost };
        break;
      }
      default:
        throw Error('unknown action');
    }
    next.cash += move.net;
    next.elapsed += move.days;
    next.ledger = [...s.ledger, { ...move, time: next.elapsed, balance: next.cash }];
    return next;
  }

  // Local, deterministic advisor. Prefer a certain win, then best profit per day.
  function best(s, onlyTo) {
    let bestQuote = null;
    const target = MODES[s.mode].target;
    const rate = q => q.net / q.days + (q.net + s.cash >= target ? 100000 : 0);
    for (let to = 0; to < PORTS.length; to++) {
      if (to === s.port || (onlyTo !== undefined && onlyTo !== to)) continue;
      for (let good = 0; good < GOODS.length; good++) {
        const q = quote(s, to, good);
        if (q.error) continue;
        if (!bestQuote || rate(q) > rate(bestQuote)) bestQuote = q;
      }
    }
    return bestQuote;
  }

  // Save commands only. Reconstruct balances and contract rewards from the rules.
  function encode(s) {
    return JSON.stringify({ code, mode: s.mode, seed: s.seed,
      actions: s.ledger.map(({ type, to, good, qty }) => ({ type, to, good, qty })) });
  }

  function decode(raw) {
    if (typeof raw !== 'string' || raw.length > 8192) throw Error('bad save');
    const { code: version, mode, seed, actions } = JSON.parse(raw);
    if (version !== code || typeof mode !== 'string' || !int(seed) ||
        !Array.isArray(actions) || actions.length > 22) throw Error('bad save');
    return actions.reduce(apply, create(mode, seed));
  }

  return { PORTS, GOODS, MODES, HOLDS, PERIOD, START, create, quote, market, best,
    weather, contract, left, outcome, apply, upgradeCost, encode, decode };
});
