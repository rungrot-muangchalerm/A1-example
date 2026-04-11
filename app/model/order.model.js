const db = require('./base.model');

function mapRunner(connection) {
  if (!connection) {
    return {
      query: db.query,
      execute: db.execute,
    };
  }

  return {
    query: async (sql, params = []) => db.run(connection, sql, params),
    execute: async (sql, params = []) => {
      const [result] = await connection.execute(sql, params);
      return result;
    },
  };
}

function buildWhereClause(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.orderNumber) {
    conditions.push('orders.order_number LIKE ?');
    params.push(`%${filters.orderNumber}%`);
  }

  if (filters.tableId) {
    conditions.push('orders.table_id = ?');
    params.push(filters.tableId);
  }

  if (filters.orderType) {
    conditions.push('orders.order_type = ?');
    params.push(filters.orderType);
  }

  if (filters.status) {
    conditions.push('orders.status = ?');
    params.push(filters.status);
  }

  if (filters.paymentStatus) {
    conditions.push('orders.payment_status = ?');
    params.push(filters.paymentStatus);
  }

  if (filters.customerId) {
    conditions.push('orders.customer_id = ?');
    params.push(filters.customerId);
  }

  if (filters.dateFrom) {
    conditions.push('DATE(orders.opened_at) >= ?');
    params.push(filters.dateFrom);
  }

  if (filters.dateTo) {
    conditions.push('DATE(orders.opened_at) <= ?');
    params.push(filters.dateTo);
  }

  return {
    sql: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

module.exports = {
  getNextDailySequence: async (openedAt, connection) => {
    const runner = mapRunner(connection);
    const rows = await runner.query(
      `SELECT COALESCE(MAX(daily_sequence), 0) + 1 AS next_sequence
       FROM orders
       WHERE DATE(opened_at) = DATE(?)`,
      [openedAt]
    );
    return rows[0]?.next_sequence || 1;
  },
  createOrder: async (payload, connection) => {
    const runner = mapRunner(connection);
    const result = await runner.execute(
      `INSERT INTO orders (
          daily_sequence,
          order_number,
          order_type,
          table_id,
          customer_id,
          contact_name,
          contact_phone,
          opened_by_user_id,
          status,
          payment_status,
          subtotal,
          discount_type,
          discount_value,
          discount_amount,
          service_rate,
          service_amount,
          vat_rate,
          vat_amount,
          net_total,
          opened_at
        )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.daily_sequence,
        payload.order_number,
        payload.order_type,
        payload.table_id || null,
        payload.customer_id || null,
        payload.contact_name || null,
        payload.contact_phone || null,
        payload.opened_by_user_id || null,
        payload.status,
        payload.payment_status,
        payload.subtotal,
        payload.discount_type,
        payload.discount_value,
        payload.discount_amount,
        payload.service_rate,
        payload.service_amount,
        payload.vat_rate,
        payload.vat_amount,
        payload.net_total,
        payload.opened_at,
      ]
    );
    return result.insertId;
  },
  updateOrder: async (orderId, data, connection) => {
    const runner = mapRunner(connection);
    const { setClause, values } = db.buildUpdateStatement(data);
    if (!setClause) return;
    await runner.execute(
      `UPDATE orders
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [...values, orderId]
    );
  },
  getOrderById: async (orderId, connection) => {
    const runner = mapRunner(connection);
    const rows = await runner.query(
      `SELECT orders.*,
              restaurant_tables.table_number,
              restaurant_tables.table_code,
              customers.username AS customer_username,
              customers.display_name AS customer_display_name,
              customers.phone AS customer_phone,
              opened_by.username AS opened_by_username,
              opened_by.display_name AS opened_by_display_name
       FROM orders
       LEFT JOIN restaurant_tables ON restaurant_tables.id = orders.table_id
       LEFT JOIN users customers ON customers.id = orders.customer_id
       LEFT JOIN users opened_by ON opened_by.id = orders.opened_by_user_id
       WHERE orders.id = ?
       LIMIT 1`,
      [orderId]
    );
    return rows[0] || null;
  },
  getActiveOrderByTableId: async (tableId, ignoreOrderId = null, connection) => {
    const runner = mapRunner(connection);
    const params = [tableId];
    let extraWhere = '';
    if (ignoreOrderId) {
      extraWhere = 'AND orders.id <> ?';
      params.push(ignoreOrderId);
    }

    const rows = await runner.query(
      `SELECT *
       FROM orders
       WHERE orders.table_id = ?
         AND orders.status NOT IN ('closed', 'cancelled')
         ${extraWhere}
       ORDER BY orders.opened_at DESC
       LIMIT 1`,
      params
    );
    return rows[0] || null;
  },
  listOrders: async (filters = {}) => {
    const where = buildWhereClause(filters);
    return db.query(
      `SELECT orders.*,
              restaurant_tables.table_number,
              customers.display_name AS customer_display_name,
              opened_by.display_name AS opened_by_display_name,
              (
                SELECT COUNT(*)
                FROM order_items
                WHERE order_items.order_id = orders.id
                  AND order_items.kitchen_status <> 'cancelled'
              ) AS active_item_count
       FROM orders
       LEFT JOIN restaurant_tables ON restaurant_tables.id = orders.table_id
       LEFT JOIN users customers ON customers.id = orders.customer_id
       LEFT JOIN users opened_by ON opened_by.id = orders.opened_by_user_id
       ${where.sql}
       ORDER BY orders.opened_at DESC`,
      where.params
    );
  },
  listCustomerOrders: async (customerId) =>
    db.query(
      `SELECT orders.*, restaurant_tables.table_number
       FROM orders
       LEFT JOIN restaurant_tables ON restaurant_tables.id = orders.table_id
       WHERE orders.customer_id = ?
       ORDER BY orders.opened_at DESC`,
      [customerId]
    ),
  getOrderItems: async (orderId, connection) => {
    const runner = mapRunner(connection);
    return runner.query(
      `SELECT order_items.*,
              menu_items.name AS menu_item_name,
              menu_items.image_path AS menu_item_image
       FROM order_items
       LEFT JOIN menu_items ON menu_items.id = order_items.menu_item_id
       WHERE order_items.order_id = ?
       ORDER BY order_items.id ASC`,
      [orderId]
    );
  },
  getOrderItemById: async (orderItemId, connection) => {
    const runner = mapRunner(connection);
    const rows = await runner.query(
      `SELECT *
       FROM order_items
       WHERE id = ?
       LIMIT 1`,
      [orderItemId]
    );
    return rows[0] || null;
  },
  addOrderItem: async (payload, connection) => {
    const runner = mapRunner(connection);
    const result = await runner.execute(
      `INSERT INTO order_items (
          order_id,
          menu_item_id,
          item_name_snapshot,
          unit_price_snapshot,
          quantity,
          note,
          line_total,
          kitchen_status
        )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.order_id,
        payload.menu_item_id,
        payload.item_name_snapshot,
        payload.unit_price_snapshot,
        payload.quantity,
        payload.note || null,
        payload.line_total,
        payload.kitchen_status || 'waiting',
      ]
    );
    return result.insertId;
  },
  updateOrderItem: async (orderItemId, data, connection) => {
    const runner = mapRunner(connection);
    const { setClause, values } = db.buildUpdateStatement(data);
    if (!setClause) return;
    await runner.execute(
      `UPDATE order_items
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [...values, orderItemId]
    );
  },
  addOrderLog: async ({ orderId, action, description, actorUserId }, connection) => {
    const runner = mapRunner(connection);
    await runner.execute(
      `INSERT INTO order_logs (order_id, action, description, actor_user_id)
       VALUES (?, ?, ?, ?)`,
      [orderId, action, description || null, actorUserId || null]
    );
  },
  listOrderLogs: async (orderId) =>
    db.query(
      `SELECT order_logs.*, users.display_name AS actor_display_name, users.username AS actor_username
       FROM order_logs
       LEFT JOIN users ON users.id = order_logs.actor_user_id
       WHERE order_logs.order_id = ?
       ORDER BY order_logs.created_at DESC, order_logs.id DESC`,
      [orderId]
    ),
  addKitchenLog: async ({ orderItemId, fromStatus, toStatus, actorUserId }, connection) => {
    const runner = mapRunner(connection);
    await runner.execute(
      `INSERT INTO kitchen_logs (order_item_id, from_status, to_status, actor_user_id)
       VALUES (?, ?, ?, ?)`,
      [orderItemId, fromStatus || null, toStatus, actorUserId]
    );
  },
  listKitchenLogs: async (orderItemId) =>
    db.query(
      `SELECT kitchen_logs.*, users.display_name AS actor_display_name
       FROM kitchen_logs
       LEFT JOIN users ON users.id = kitchen_logs.actor_user_id
       WHERE kitchen_logs.order_item_id = ?
       ORDER BY kitchen_logs.created_at DESC, kitchen_logs.id DESC`,
      [orderItemId]
    ),
  insertPayment: async ({ orderId, paymentMethod, amountReceived, changeAmount, status, paidByUserId, paidAt }, connection) => {
    const runner = mapRunner(connection);
    const result = await runner.execute(
      `INSERT INTO payments (order_id, payment_method, amount_received, change_amount, status, paid_by_user_id, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderId, paymentMethod, amountReceived, changeAmount, status, paidByUserId, paidAt]
    );
    return result.insertId;
  },
  getPaymentByOrderId: async (orderId) => {
    const rows = await db.query(
      `SELECT payments.*, users.display_name AS paid_by_display_name
       FROM payments
       LEFT JOIN users ON users.id = payments.paid_by_user_id
       WHERE payments.order_id = ?
       LIMIT 1`,
      [orderId]
    );
    return rows[0] || null;
  },
  listKitchenQueue: async () =>
    db.query(
      `SELECT order_items.*,
              orders.order_number,
              orders.order_type,
              restaurant_tables.table_number,
              orders.contact_name,
              orders.contact_phone
       FROM order_items
       JOIN orders ON orders.id = order_items.order_id
       LEFT JOIN restaurant_tables ON restaurant_tables.id = orders.table_id
       WHERE order_items.sent_to_kitchen_at IS NOT NULL
         AND order_items.kitchen_status IN ('waiting', 'cooking', 'ready')
         AND orders.status NOT IN ('cancelled', 'closed')
       ORDER BY order_items.sent_to_kitchen_at ASC, order_items.id ASC`
    ),
};
