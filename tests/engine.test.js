'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../game/engine');
const sail = (s, to, good, qty) => E.apply(s, { type: 'sail', to, good, qty });
const wait = s => E.apply(s, { type: 'wait' });
const upgrade = s => E.apply(s, { type: 'upgrade' });

test('fresh season starts in Aden and can be reproduced', () => {
  const s = E.create();
  assert.deepEqual([s.port, s.cash, E.left(s), s.level], [0, 2400, 20, 0]);
  assert.deepEqual(E.best(s), E.best(E.create('trader', 295)));
  assert.equal(E.left(E.create('captain')), 16);
  assert.throws(() => E.create('constructor'));
  assert.throws(() => E.create('trader', -1));
});

test('opening coffee trade locks both prices, debits fuel and settles once', () => {
  const s = E.create();
  const q = E.quote(s, 2, 0);
  assert.deepEqual([q.qty, q.buy, q.sell, q.fee, q.bonus, q.net], [18, 47, 83, 170, 480, 958]);
  const next = sail(s, 2, 0, 18);
  assert.equal(next.cash, 3358);
  assert.equal(next.port, 2);
  assert.equal(next.elapsed, 3);
  assert.equal(E.contract(next), null);
  assert.equal(next.ledger[0].balance, next.cash);
  assert.deepEqual(s, E.create());
});

test('an order has a minimum quantity and an inclusive arrival deadline', () => {
  const s = E.create();
  assert.equal(E.quote(s, 2, 0, 8).bonus, 0);
  assert.equal(E.quote(s, 2, 0, 9).bonus, 480);
  assert.equal(E.quote(wait(wait(s)), 2, 0, 9).bonus, 480);
  assert.equal(E.quote(wait(wait(wait(s))), 2, 0, 9).bonus, 0);
  const next = wait(wait(sail(s, 2, 0, 9)));
  assert.equal(E.contract(next).period, 1);
});

test('no order is paid twice even if the ship returns in the same period', () => {
  const first = sail(E.create(), 2, 0, 12);
  const second = sail(first, 3, 1, 1);
  assert.equal(E.quote(second, 2, 0, 9).bonus, 0);
});

test('an empty voyage charges fuel alone and a waiting day is free', () => {
  const s = sail(E.create(), 1, 3, 0);
  assert.equal(s.cash, 2320);
  assert.equal(s.elapsed, 1);
  assert.equal(wait(s).cash, s.cash);
  assert.equal(wait(s).elapsed, 2);
});

test('cargo cannot exceed available money, hold or stock', () => {
  const s = E.create();
  assert.equal(E.quote(s, 1, 3).max, 12);
  assert.throws(() => sail(s, 1, 3, 13), /funds/);
  assert.throws(() => sail(s, 1, 0, 19), /quantity/);
  assert.throws(() => sail(upgrade(s), 1, 0, 22), /quantity/);
});

test('invalid inputs cannot create money or teleport between ports', () => {
  const s = E.create();
  for (const qty of [-1, 1.2, NaN, '12', Infinity, null, undefined, 100000]) {
    assert.throws(() => sail(s, 1, 0, qty));
  }
  for (const to of [0, -1, 9, '2']) assert.throws(() => sail(s, to, 0, 1));
  assert.throws(() => sail(s, 1, 4, 1));
  assert.throws(() => E.apply(s, { type: 'deposit' }));
});

test('upgrades debit the exact cost without using time and stop at capacity', () => {
  const s = upgrade(E.create());
  assert.equal(s.cash, 1250);
  assert.equal(s.elapsed, 0);
  assert.throws(() => upgrade(s));
  const large = upgrade(upgrade(sail(E.create(), 2, 0, 18)));
  assert.equal(E.HOLDS[large.level], 36);
  assert.equal(E.upgradeCost(large), null);
  assert.throws(() => upgrade(large));
});

test('weather adjusts the fuel quote, not time', () => {
  const seen = new Set();
  for (let seed = 0; seed < 100; seed++) {
    const s = wait(E.create('trader', seed));
    const q = E.quote(s, 1, 0);
    assert.equal(q.days, 1);
    seen.add(E.weather(s));
    assert.equal(q.fee, { fair: 80, wind: 64, rain: 112 }[E.weather(s)]);
  }
  assert.equal(seen.size, 3);
});

test('late voyages are rejected and a finished game cannot be changed', () => {
  let s = E.create('captain');
  while (E.left(s) > 1) s = wait(s);
  assert.throws(() => sail(s, 2, 0, 1), /time/);
  const end = sail(s, 1, 0, 0);
  assert.equal(E.outcome(end), 'lost');
  assert.throws(() => wait(end), /finished/);
  assert.throws(() => upgrade(end), /finished/);
  assert.equal(E.best(end), null);
});

test('a win on the final day takes precedence over the deadline', () => {
  const s = { ...E.create(), elapsed: 19, cash: 10999 };
  const q = E.quote(s, 1, 3, 10);
  assert(q.net > 0);
  const final = sail({ ...s, cash: 11000 - q.net }, 1, 3, 10);
  assert.equal(E.outcome(final), 'won');
  assert.equal(E.left(final), 0);
});

test('replay reconstructs valid commands and ignores forged balance fields', () => {
  const s = wait(upgrade(sail(E.create(), 2, 0, 18)));
  const copy = JSON.parse(E.encode(s));
  copy.cash = 100000;
  copy.actions[0].net = 123456;
  assert.deepEqual(E.decode(JSON.stringify(copy)), s);
  copy.actions[0].qty = -8;
  assert.throws(() => E.decode(JSON.stringify(copy)));
  for (const raw of ['{}', 'null', 'bad', 'x'.repeat(8193)]) assert.throws(() => E.decode(raw));
});

test('the first season is winnable at both difficulties using quoted trades', () => {
  for (const mode of Object.keys(E.MODES)) {
    let s = E.create(mode);
    while (E.outcome(s) === 'playing') {
      const q = E.best(s);
      s = q && q.net > 0 ? sail(s, q.to, q.good, q.qty) : wait(s);
    }
    assert.equal(E.outcome(s), 'won');
    assert.throws(() => wait(s));
  }
});

test('200 simulated seasons conserve cash, stock limits and elapsed time', () => {
  for (const mode of Object.keys(E.MODES)) {
    for (let seed = 0; seed < 100; seed++) {
      let s = E.create(mode, seed);
      while (E.outcome(s) === 'playing') {
        const q = E.best(s);
        s = q && q.net > 0 ? sail(s, q.to, q.good, q.qty) : wait(s);
        assert(s.cash >= 0 && E.left(s) >= 0);
        if (q) assert(q.qty <= q.stock && q.qty <= E.HOLDS[s.level]);
      }
      assert.equal(s.cash, s.ledger.reduce((value, m) => value + m.net, E.START));
      assert.equal(s.elapsed, s.ledger.reduce((value, m) => value + m.days, 0));
      assert.deepEqual(E.decode(E.encode(s)), s);
    }
  }
});
