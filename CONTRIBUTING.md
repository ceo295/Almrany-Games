# Contributing | المساهمة

Issues and pull requests are welcome in Arabic or English. Keep one change focused on a problem that can be reproduced or a feature that can be demonstrated.

## Run locally

Open `index.html` directly in a modern browser. Node.js 20 or newer is only needed for tests and packaging. There is no install step for either command.

```sh
npm test
npm run build
```

The single-file build is written to `dist/Marafi.html`. Keep generated builds out of commits. Update the cover with `node tools/cover.js` after an artwork change.

## Browser checks

The optional UI test uses Python and Playwright. Install them in a separate development environment. From the project root, run the following commands.

```sh
python -m pip install playwright
python -m playwright install chromium
npm run build
python tests/browser.py
```

Set the environment variable `CHROMIUM_PATH` to a compatible local Chromium executable if needed. The test uses a fresh browser context and checks both game entry points, narrow screens, the trade ledger, save recovery and both endings. The default GitHub workflow runs only the dependency-free Node checks and export.

## Before opening a pull request

- Add a regression test if the change affects prices, cash, saves, contracts or time.
- Change Arabic and English text together in `game/text.js`. Check both reading directions.
- Verify keyboard access, reduced motion and phone layouts after UI changes.
- Include only original or appropriately licensed contributions. Explain any outside assets.
- Leave personal information, keys and live trading data out of examples and screenshots.
- Run `npm run check` and describe any tests you could not run.

## بالعربية

افتح ملف `index.html` لتجربة اللعبة. اختر تعديلًا محددًا، واشرح سبب التعديل وطريقة اختباره. عند تغيير قواعد اللعبة أضف اختبارًا للحالة الجديدة. راجع العربية والإنجليزية على الهاتف والحاسوب. لا ترفع معلومات خاصة أو ملفات إعداد محلية. يمكن كتابة وصف المشكلة أو طلب الدمج بالعربية.
