const DISCOUNT_TYPES = ['fixed', 'percent'];
const DEFAULT_VAT_RATE = 0.07;
const DEFAULT_SERVICE_RATE = 0.1;

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function roundMoney(value) {
  return Number(toNumber(value).toFixed(2));
}

function calculateTotals(items, discountType = 'fixed', discountValue = 0, serviceRate = DEFAULT_SERVICE_RATE, vatRate = DEFAULT_VAT_RATE) {
  const subtotal = roundMoney(
    items
      .filter((item) => item.kitchen_status !== 'cancelled')
      .reduce((sum, item) => sum + toNumber(item.line_total), 0)
  );

  const normalizedDiscountType = DISCOUNT_TYPES.includes(discountType) ? discountType : 'fixed';
  const rawDiscountValue = Math.max(0, toNumber(discountValue));
  let discountAmount = rawDiscountValue;

  if (normalizedDiscountType === 'percent') {
    discountAmount = subtotal * (rawDiscountValue / 100);
  }

  discountAmount = roundMoney(Math.min(subtotal, discountAmount));
  const baseAfterDiscount = roundMoney(Math.max(0, subtotal - discountAmount));
  const normalizedServiceRate = Math.max(0, toNumber(serviceRate, DEFAULT_SERVICE_RATE));
  const normalizedVatRate = Math.max(0, toNumber(vatRate, DEFAULT_VAT_RATE));
  const serviceAmount = roundMoney(baseAfterDiscount * normalizedServiceRate);
  const vatAmount = roundMoney((baseAfterDiscount + serviceAmount) * normalizedVatRate);
  const netTotal = roundMoney(baseAfterDiscount + serviceAmount + vatAmount);

  return {
    subtotal,
    discount_type: normalizedDiscountType,
    discount_value: rawDiscountValue,
    discount_amount: discountAmount,
    service_rate: normalizedServiceRate,
    service_amount: serviceAmount,
    vat_rate: normalizedVatRate,
    vat_amount: vatAmount,
    net_total: netTotal,
  };
}

function formatDateKey(value = new Date()) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function buildOrderNumber(openedAt, dailySequence) {
  return `ORD-${formatDateKey(openedAt)}-${String(dailySequence).padStart(4, '0')}`;
}

function deriveOrderStatus(order, items) {
  const activeItems = items.filter((item) => item.kitchen_status !== 'cancelled');
  if (!activeItems.length) return 'cancelled';
  if (order.closed_at || order.status === 'closed') return 'closed';
  if (order.payment_status === 'paid' || order.status === 'paid') return 'paid';
  if (!order.submitted_at) return 'open';
  if (activeItems.every((item) => item.kitchen_status === 'served')) return 'served';
  if (activeItems.some((item) => item.kitchen_status === 'cooking')) return 'preparing';
  if (activeItems.every((item) => ['ready', 'served'].includes(item.kitchen_status))) return 'ready';
  return 'submitted';
}

module.exports = {
  toNumber,
  roundMoney,
  calculateTotals,
  buildOrderNumber,
  deriveOrderStatus,
};
