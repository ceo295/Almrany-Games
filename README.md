# Almrany Games · مرافئ | Marafi

![Marafi. A cargo ship sailing from Aden toward Dubai on an illustrated, fictional map.](docs/marafi.svg)

**[الدليل العربي](docs/README.ar.md) · [How the simulation works](docs/engine.md) · [Contribute](CONTRIBUTING.md) · [MIT license](LICENSE)**

<div dir="rtl">

ابدأ من عدن برصيد ٢٬٤٠٠ عملة وسفينة تحمل ١٨ صندوقًا. اختر حمولتك ووجهتك وحاول الوصول إلى ١١٬٠٠٠ عملة خلال ٢٠ يومًا. لتبدأ اللعب، نزّل المشروع وفك ضغطه وافتح <code>index.html</code> في المتصفح. يمكنك التبديل بين العربية والإنجليزية في أي وقت.

</div>

## Play

Marafi is a single-player, turn-based trading game. The map, prices and sailing times are fictional. Trade coffee, textiles, spices and phones between Aden, Mocha, Dubai, Muscat and Salalah.

1. Download the [source ZIP](https://github.com/ceo295/Almrany-Games/archive/refs/heads/main.zip) or clone the repository.
2. Extract the entire directory. Open **index.html** in a modern browser.
3. The game starts in Arabic. Select **English** in the header to switch languages.

No server, installation or account is required to play. The game has no external runtime dependencies or network requests.

## Your first voyage

In the introductory market, Dubai has an order for at least nine crates of coffee. Load all 18 in Aden. The purchase costs 846 coins and fuel costs 170. The cargo sells for 1,494, and the order pays an extra 480. That leaves **3,358 coins and 17 days**. Now compare a short trip to Muscat with a return voyage to Aden.

| Mode | Starting cash | Goal | Days available |
| --- | ---: | ---: | ---: |
| Trader | 2,400 | 11,000 | 20 |
| Captain | 2,400 | 12,500 | 16 |

- Tap a port or use the destination list. Choose a good and load up to the stock, budget and hold limit.
- Fuel and goods are paid at departure. The selling price locks when you sail. The market refreshes on arrival.
- One contract can pay out every five days. Meet its minimum in one delivery by the deadline. A bonus counts on the last eligible day.
- The arrow beside the hold buys extra capacity. The captain compares immediate net profit per day. Waiting refreshes the market and costs one day.
- A new game draws a new market. Replay at the end uses the same market. The local save keeps the latest game in this browser when storage is available. Clearing site data removes it. Some browsers isolate saves per local file.

## Develop

Use Node.js 20 or newer for the optional checks and export. No npm packages are needed.

```sh
npm run check
```

This runs the Node test suite and builds a portable **dist/Marafi.html** with the artwork, simulation, UI and license embedded. Run `node tools/cover.js` to regenerate this README's illustration from the in-game art. See [browser testing](CONTRIBUTING.md#browser-checks) for the optional end-to-end suite.

| Path | Purpose |
| --- | --- |
| [game/engine.js](game/engine.js) | Deterministic rules and replay, usable in Node or a browser |
| [game/app.js](game/app.js) | Input, navigation, save handling, accessibility and voyage animation |
| [game/chart.js](game/chart.js) · [game/icons.js](game/icons.js) | Original SVG islands, ships, routes and cargo |
| [game/text.js](game/text.js) · [game/style.css](game/style.css) | Arabic and English UI, right-to-left layout and mobile styling |
| [tests](tests) · [tools](tools) | Reproducible checks, static cover and offline build |

## Project status

The first playable version is **0.1.0**. See the [change log](CHANGELOG.md) and [roadmap](docs/roadmap.md). Feedback on Arabic terminology, accessibility and trading balance is welcome.

Copyright © 2026 Saleem Al-Mrany. Released under the [MIT License](LICENSE).
