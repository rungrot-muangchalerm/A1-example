const db = require('./base.model');

function buildDateFilter(column, filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.dateFrom) {
    conditions.push(`DATE(${column}) >= ?`);
    params.push(filters.dateFrom);
  }

  if (filters.dateTo) {
    conditions.push(`DATE(${column}) <= ?`);
    params.push(filters.dateTo);
  }

  return {
    sql: conditions.length ? `AND ${conditions.join(' AND ')}` : '',
    params,
  };
}

module.exports = {
  getSummaryCards: async (filters = {}) => {
    const where = buildDateFilter('COALESCE(orders.paid_at, orders.opened_at)', filters);
    const rows = await db.query(
      `SELECT COUNT(*) AS total_orders,
              SUM(CASE WHEN orders.status IN ('paid', 'closed') THEN orders.net_total ELSE 0 END) AS total_sales,
              SUM(CASE WHEN orders.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
              SUM(CASE WHEN orders.payment_status = 'unpaid' THEN 1 ELSE 0 END) AS unpaid_orders
       FROM orders
       WHERE 1 = 1
       ${where.sql}`,
      where.params
    );
    return rows[0] || null;
  },
  getDailySales: async (filters = {}) => {
    const where = buildDateFilter('COALESCE(orders.paid_at, orders.opened_at)', filters);
    return db.query(
      `SELECT DATE(COALESCE(orders.paid_at, orders.opened_at)) AS sale_date,
              COUNT(*) AS total_orders,
              SUM(CASE WHEN orders.status IN ('paid', 'closed') THEN orders.net_total ELSE 0 END) AS total_sales
       FROM orders
       WHERE 1 = 1
       ${where.sql}
       GROUP BY DATE(COALESCE(orders.paid_at, orders.opened_at))
       ORDER BY sale_date DESC`,
      where.params
    );
  },
  getTopMenuItems: async (filters = {}) => {
    const where = buildDateFilter('COALESCE(orders.paid_at, orders.opened_at)', filters);
    return db.query(
      `SELECT order_items.item_name_snapshot,
              SUM(order_items.quantity) AS total_quantity,
              SUM(order_items.line_total) AS total_sales
       FROM order_items
       JOIN orders ON orders.id = order_items.order_id
       WHERE order_items.kitchen_status <> 'cancelled'
         ${where.sql}
       GROUP BY order_items.item_name_snapshot
       ORDER BY total_quantity DESC, total_sales DESC
       LIMIT 10`,
      where.params
    );
  },
  getOrdersByType: async (filters = {}) => {
    const where = buildDateFilter('orders.opened_at', filters);
    return db.query(
      `SELECT orders.order_type,
              COUNT(*) AS total_orders,
              SUM(orders.net_total) AS total_sales
       FROM orders
       WHERE 1 = 1
       ${where.sql}
       GROUP BY orders.order_type
       ORDER BY total_orders DESC`,
      where.params
    );
  },
  getSalesByPaymentMethod: async (filters = {}) => {
    const where = buildDateFilter('payments.paid_at', filters);
    return db.query(
      `SELECT payments.payment_method,
              COUNT(*) AS total_payments,
              SUM(payments.amount_received - payments.change_amount) AS total_amount
       FROM payments
       WHERE 1 = 1
       ${where.sql}
       GROUP BY payments.payment_method
       ORDER BY total_amount DESC`,
      where.params
    );
  },
  getEditedOrCancelledOrders: async (filters = {}) => {
    const where = buildDateFilter('order_logs.created_at', filters);
    return db.query(
      `SELECT order_logs.*, orders.order_number, users.display_name AS actor_display_name
       FROM order_logs
       JOIN orders ON orders.id = order_logs.order_id
       LEFT JOIN users ON users.id = order_logs.actor_user_id
       WHERE order_logs.action IN ('update_item', 'cancel_item', 'cancel_order')
       ${where.sql}
       ORDER BY order_logs.created_at DESC`,
      where.params
    );
  },
};
