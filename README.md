# E-commerce Unit Economics

Contribution margin per order, break-even CAC and the ROAS your ads must hit.

**Live demo: [essa-shakeel.github.io/ecommerce-unit-economics/](https://essa-shakeel.github.io/ecommerce-unit-economics/)**

[![E-commerce Unit Economics screenshot](assets/preview.png)](https://essa-shakeel.github.io/ecommerce-unit-economics/)

[![tests](https://github.com/Essa-Shakeel/ecommerce-unit-economics/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/ecommerce-unit-economics/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #74 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Contribution per order after product, shipping, packaging, payment and platform fees
- Payment fees as a percent of net price plus a fixed fee per order
- Returns counted as lost net price, with discounts taken off first
- Customer lifetime value, break-even CAC, LTV:CAC and profit per customer
- Break-even ROAS for paid ads, and a split of the net price per order

## How it works

Net price is `price x (1 - discount)`. Contribution is net price minus product, shipping, packaging, payment fee (`net x fee% + fixed`), platform fee and returns (`net x return rate`). Customer LTV is `contribution x orders`, and break-even ROAS is `net price / contribution`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/ecommerce-unit-economics.git
cd ecommerce-unit-economics
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
