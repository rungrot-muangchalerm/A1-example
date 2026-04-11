const db = require('./base.model');

module.exports = {
  getAdminStats: async () => {
    const rows = await db.query(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE is_active = 1) AS active_users,
         (SELECT COUNT(*) FROM menu_items WHERE is_active = 1) AS active_menu_items,
         (SELECT COUNT(*) FROM orders WHERE DATE(opened_at) = CURDATE()) AS today_orders,
         (SELECT COALESCE(SUM(net_total), 0) FROM orders WHERE DATE(opened_at) = CURDATE() AND status IN ('paid', 'closed')) AS today_sales`
    );
    return rows[0] || null;
  },
  getStaffStats: async () => {
    const rows = await db.query(
      `SELECT
         (SELECT COUNT(*) FROM orders WHERE status IN ('open', 'submitted', 'preparing', 'ready', 'served')) AS active_orders,
         (SELECT COUNT(*) FROM orders WHERE payment_status = 'unpaid' AND status NOT IN ('closed', 'cancelled')) AS unpaid_orders,
         (SELECT COUNT(*) FROM order_items WHERE sent_to_kitchen_at IS NOT NULL AND kitchen_status = 'ready') AS ready_items,
         (SELECT COUNT(*) FROM restaurant_tables WHERE is_active = 1 AND EXISTS (
           SELECT 1 FROM orders WHERE orders.table_id = restaurant_tables.id AND orders.status NOT IN ('closed', 'cancelled')
         )) AS occupied_tables`
    );
    return rows[0] || null;
  },
  getKitchenStats: async () => {
    const rows = await db.query(
      `SELECT
         SUM(CASE WHEN kitchen_status = 'waiting' AND sent_to_kitchen_at IS NOT NULL THEN 1 ELSE 0 END) AS waiting_items,
         SUM(CASE WHEN kitchen_status = 'cooking' THEN 1 ELSE 0 END) AS cooking_items,
         SUM(CASE WHEN kitchen_status = 'ready' THEN 1 ELSE 0 END) AS ready_items
       FROM order_items`
    );
    return rows[0] || null;
  },
  getCustomerStats: async (customerId) => {
    const rows = await db.query(
      `SELECT
         SUM(CASE WHEN status IN ('open', 'submitted', 'preparing', 'ready', 'served') THEN 1 ELSE 0 END) AS active_orders,
         SUM(CASE WHEN status IN ('paid', 'closed') THEN 1 ELSE 0 END) AS completed_orders,
         COALESCE(SUM(CASE WHEN status IN ('paid', 'closed') THEN net_total ELSE 0 END), 0) AS total_spent
       FROM orders
       WHERE customer_id = ?`,
      [customerId]
    );
    return rows[0] || null;
  },
};
