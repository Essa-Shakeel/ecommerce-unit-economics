// Pure math for e-commerce unit economics: one average order and one average customer.
// No DOM access: unit-tested in Node.
import { clamp, sum } from './fin.js';

const n = (x) => Math.max(0, Number(x) || 0);
const frac = (pctValue) => clamp(n(pctValue) / 100, 0, 1);

/**
 * Per-order contribution and per-customer value.
 * Percent inputs arrive as percents (2.9 means 2.9%) and are converted here.
 * Returns: a refunded order loses its net price, so the return cost is returnRate x net price.
 * The product and shipping are written off, so they stay in the cost lines.
 * Payment fee: % of net price plus a fixed fee per order.
 */
export function unitEconomics(input = {}) {
  const price = n(input.price);
  const net = price * (1 - frac(input.discount));
  const costs = {
    cogs: n(input.cogs),
    shipping: n(input.shipping),
    packaging: n(input.packaging),
    payment: net > 0 ? net * frac(input.payPct) + n(input.payFixed) : 0,
    platform: net * frac(input.platformPct),
    returns: net * frac(input.returnRate),
  };
  const costTotal = sum(Object.values(costs));
  const contribution = net - costTotal;
  const orders = Math.max(1, Number(input.orders) || 1);
  const ltv = contribution * orders;
  const cac = n(input.cac);
  const profit = ltv - cac;
  return {
    net,
    costs,
    costTotal,
    contribution,
    margin: net > 0 ? contribution / net : 0,
    orders,
    ltv,
    cac,
    profit,
    breakEvenCac: Math.max(0, ltv),
    ltvCac: cac > 0 ? ltv / cac : Infinity,
    breakEvenRoas: contribution > 0 ? net / contribution : Infinity,
    warning: contribution > 0 ? null : 'Each order loses money before ads, so no ad spend breaks even.',
  };
}
