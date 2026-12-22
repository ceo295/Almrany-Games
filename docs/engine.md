# Using the Marafi engine

The same module is exported by CommonJS and by the classic browser script as `window.Marafi`. It uses whole game coins, crate counts and sailing days. Input state is treated as immutable.

```js
const game = require('./game/engine.js');
const start = game.create('trader', 295);
const quote = game.quote(start, 2, 0, 18);
if (quote.error) throw Error(quote.error);
const next = game.apply(start, { type: 'sail', to: 2, good: 0, qty: 18 });
console.log(next.cash, game.left(next)); // 3358 17
const restored = game.decode(game.encode(next));
console.log(restored.port === next.port); // true
```

Ports are indexed in `PORTS` order (Aden, Mocha, Dubai, Muscat, Salalah). Cargo follows `GOODS` (coffee, cloth, spices, devices). The seed is an unsigned 32-bit integer. A new season begins on elapsed day 0.

| Operation | Result |
| --- | --- |
| `create(mode, seed)` | Initial state for `trader` or `captain` |
| `market(state, port, good)` | Price and local stock for this day |
| `quote(state, to, good, qty?)` | Locked sale price, costs, net, bonus and any error. Defaults to the maximum affordable load |
| `best(state, to?)` | Winning route first, otherwise highest net per day among maximum loads. Can return null or a loss |
| `contract(state)` | Single buyer, minimum and inclusive deadline, or null once paid |
| `apply(state, action)` | New state or an exception. Accepted action types are `sail`, `wait` and `upgrade` |
| `outcome(state)` | `playing`, `won` or `lost` |
| `encode(state)`, `decode(text)` | Versioned JSON command log and replay |

## Settlement

A voyage is affordable if the cargo plus fuel fits the departure balance. The engine derives all amounts from the current quote. The net change is the cargo count multiplied by the difference between the two unit prices, plus any order reward, minus fuel. No other orders pay on that trip. A voyage may finish on the final day. Reaching the cash target takes precedence over the deadline.

Fuel is 35 coins plus 45 per sailing day. Weather multiplies this by 0.8, 1 or 1.4. Upgrades cost 1,150 and 1,650 coins and take no time. A day of waiting costs nothing. Contracts open every five elapsed days, including a shorter final window in Captain mode.

## Saves and reproducibility

A quote reads samples by seed, elapsed day and field. Browsing does not change prices. Saves contain the seed, mode, version and commands. The decoder replays valid commands and rebuilds balances. Saves are local to the browser and origin. There is no account sync or leaderboard. Change the save version when altering rules that affect replay.
