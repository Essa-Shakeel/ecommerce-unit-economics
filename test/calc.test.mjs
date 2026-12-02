import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unitEconomics } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const base = { price: 50, cogs: 15, shipping: 5, packaging: 0, payPct: 2.9, payFixed: 0.3, platformPct: 0, returnRate: 0, discount: 0, cac: 0, orders: 1 };

test('spec: price 50 with Shopify payments 2.9% + 0.30 charges 1.75 and leaves 28.25', () => {
  // Fee = 50 x 0.029 + 0.30 = 1.45 + 0.30 = 1.75. Contribution = 50 - 15 - 5 - 1.75 = 28.25.
  const r = unitEconomics(base);
  near(r.costs.payment, 1.75);
  near(r.contribution, 28.25);
});

test('break-even ROAS is price / contribution: 50 / 28.25 = 1.77', () => {
  near(unitEconomics(base).breakEvenRoas, 50 / 28.25, 0.0001);
});

test('LTV is contribution x orders; LTV:CAC and profit per customer follow', () => {
  // LTV = 28.25 x 2 = 56.50. LTV:CAC = 56.50 / 20 = 2.825. Profit = 56.50 - 20 = 36.50.
  const r = unitEconomics({ ...base, orders: 2, cac: 20 });
  near(r.ltv, 56.5);
  near(r.ltvCac, 2.825, 0.0001);
  near(r.profit, 36.5);
  near(r.breakEvenCac, 56.5);
});

test('returns: 10% of a 50 price is 5 lost, so contribution falls to 23.25 and margin to 46.5%', () => {
  const r = unitEconomics({ ...base, returnRate: 10 });
  near(r.costs.returns, 5);
  near(r.contribution, 23.25);
  near(r.margin, 0.465, 0.0001);
});

test('discount 20% takes net price to 40: fee 1.46, contribution 18.54', () => {
  // Fee = 40 x 0.029 + 0.30 = 1.16 + 0.30 = 1.46. Contribution = 40 - 15 - 5 - 1.46 = 18.54.
  const r = unitEconomics({ ...base, discount: 20 });
  near(r.net, 40);
  near(r.costs.payment, 1.46);
  near(r.contribution, 18.54);
});

test('sample order: 58 with 8% off, 7% returns, 38 CAC and 2.6 orders', () => {
  // Net 53.36. Fee 1.54744 + 0.30 = 1.84744. Returns 3.7352. Costs 17.40 + 9.85 + 1.36 + 1.84744 + 3.7352 = 34.19264.
  // Contribution 19.16736. LTV 49.835136. LTV:CAC 1.3115. Profit 11.835136.
  const r = unitEconomics({ price: 58, discount: 8, cogs: 17.4, shipping: 9.85, packaging: 1.36, payPct: 2.9, payFixed: 0.3, platformPct: 0, returnRate: 7, cac: 38, orders: 2.6 });
  near(r.contribution, 19.16736, 0.00001);
  near(r.ltv, 49.835136, 0.00001);
  near(r.ltvCac, 1.311451, 0.0001);
  near(r.profit, 11.835136, 0.00001);
  assert.equal(r.warning, null);
});

test('empty order: no NaN, zero margin, ROAS and LTV:CAC infinite with a warning', () => {
  const r = unitEconomics({});
  assert.equal(r.contribution, 0);
  assert.equal(r.margin, 0);
  assert.equal(r.breakEvenRoas, Infinity);
  assert.equal(r.ltvCac, Infinity);
  assert.equal(r.orders, 1);
  assert.ok(typeof r.warning === 'string');
});
