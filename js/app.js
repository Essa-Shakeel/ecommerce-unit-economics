// UI wiring for e-commerce unit economics.
import { $, money, num, pct, kpis, table, readForm, writeForm, onInput, store, ready } from './ui.js';
import { donutChart } from './chart.js';
import { unitEconomics } from './calc.js';

const saved = store('ecommerce-unit-economics');
const DEFAULTS = {
  price: 58, discount: 8, returnRate: 7,
  cogs: 17.4, shipping: 9.85, packaging: 1.36,
  payPct: 2.9, payFixed: 0.3, platformPct: 0,
  cac: 38, orders: 2.6,
};

writeForm($('#inputs'), { ...DEFAULTS, ...saved.get({}) });

const LINES = [
  ['Product cost', 'cogs'],
  ['Shipping to customer', 'shipping'],
  ['Packaging', 'packaging'],
  ['Payment fees', 'payment'],
  ['Platform fee', 'platform'],
  ['Returns (refunded sales)', 'returns'],
];

function render() {
  const form = readForm($('#inputs'));
  saved.set(form);
  const u = unitEconomics(form);
  const share = (x) => (u.net > 0 ? pct(x / u.net, 1) : pct(0, 1));
  const roas = u.breakEvenRoas === Infinity ? 'None' : `${num(u.breakEvenRoas, 2)}x`;

  kpis($('#kpis'), [
    { label: 'Contribution per order', value: money(u.contribution), tone: u.contribution > 0 ? 'main' : 'bad' },
    { label: 'Customer lifetime value', value: money(u.ltv) },
    { label: 'Break-even CAC', value: money(u.breakEvenCac) },
    { label: 'LTV:CAC', value: num(u.ltvCac, 2), tone: u.ltvCac >= 3 ? 'good' : u.ltvCac >= 1 ? 'warn' : 'bad' },
    { label: 'Profit per customer', value: money(u.profit), tone: u.profit >= 0 ? 'good' : 'bad' },
    { label: 'Break-even ROAS', value: roas },
  ]);

  $('#verdict').textContent = u.warning
    ? u.warning
    : u.profit >= 0
      ? `Each customer makes ${money(u.profit)} after acquisition. Ads pay back at a ROAS of ${roas} or better.`
      : `Each customer loses ${money(0 - u.profit)} after acquisition. CAC must fall below ${money(u.breakEvenCac)} to break even.`;

  table($('#table'), ['Line', 'Per order', 'Share of net price'],
    [
      ['Net price after discount', money(u.net), share(u.net)],
      ...LINES.map(([label, key]) => [label, money(u.costs[key]), share(u.costs[key])]),
      ['Contribution', money(u.contribution), share(u.contribution)],
    ],
    { num: [1, 2], highlight: [LINES.length + 1] });

  donutChart($('#chart'), {
    labels: [...LINES.map(([label]) => label), 'Contribution'],
    data: [...LINES.map(([, key]) => u.costs[key]), Math.max(0, u.contribution)],
    y: (v) => money(v),
  });
}

onInput($('#inputs'), render);

render();
ready();
