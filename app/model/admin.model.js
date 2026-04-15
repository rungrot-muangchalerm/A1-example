const db = require('./base.model');

module.exports = {
  listUsers: async (internalOnly = false) => {
    let whereSql = '';
    let params = [];

    if (internalOnly) {
      whereSql = 'WHERE role <> ?';
      params.push('customer');
    }

    return db.query(
      `SELECT id, username, role, display_name, phone, is_active, created_at
       FROM users
       ${whereSql}
       ORDER BY FIELD(role, 'admin', 'staff', 'cashier', 'kitchen', 'customer'), created_at DESC`,
      params
    );
  },

  createUser: async ({ role, username, passwordHash, displayName, phone }) => {
    const result = await db.execute(
      `INSERT INTO users (role, username, password_hash, display_name, phone, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [role, username, passwordHash, displayName, phone || null]
    );
    return result.insertId;
  },

  updateUser: async (userId, data) => {
    const { setClause, values } = db.buildUpdateStatement(data);
    if (!setClause) return;
    await db.execute(
      `UPDATE users
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [...values, userId]
    );
  },

  updateUserStatus: async (userId, isActive) => {
    await db.execute(
      `UPDATE users
       SET is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [isActive ? 1 : 0, userId]
    );
  },

  // ไม่มี roles table แล้ว คืนค่า role ที่ hardcode แทน
  listRoles: async (includeCustomer = true) => {
    const roles = [
      { name: 'admin', display_name: 'ผู้ดูแลระบบ' },
      { name: 'staff', display_name: 'พนักงานรับออเดอร์' },
      { name: 'cashier', display_name: 'แคชเชียร์' },
      { name: 'kitchen', display_name: 'ครัว' },
      { name: 'customer', display_name: 'ลูกค้า' }
    ];

    if (!includeCustomer) {
      return roles.filter(r => r.name !== 'customer');
    }
    return roles;
  },

  listCategories: async () =>
    db.query(
      `SELECT menu_categories.*,
              COUNT(menu_items.id) AS menu_count
       FROM menu_categories
       LEFT JOIN menu_items ON menu_items.category_id = menu_categories.id
       GROUP BY menu_categories.id
       ORDER BY menu_categories.display_order ASC, menu_categories.name ASC`
    ),
  getCategoryById: async (categoryId) => {
    const rows = await db.query(
      `SELECT *
       FROM menu_categories
       WHERE id = ?
       LIMIT 1`,
      [categoryId]
    );
    return rows[0] || null;
  },
  createCategory: async ({ name, displayOrder, isActive }) => {
    const result = await db.execute(
      `INSERT INTO menu_categories (name, display_order, is_active)
       VALUES (?, ?, ?)`,
      [name, displayOrder, isActive ? 1 : 0]
    );
    return result.insertId;
  },
  updateCategory: async (categoryId, { name, displayOrder, isActive }) => {
    await db.execute(
      `UPDATE menu_categories
       SET name = ?, display_order = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, displayOrder, isActive ? 1 : 0, categoryId]
    );
  },
  deactivateCategory: async (categoryId) => {
    await db.execute(
      `UPDATE menu_categories
       SET is_active = 0, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [categoryId]
    );
  },
  listMenuItems: async () =>
    db.query(
      `SELECT menu_items.*, menu_categories.name AS category_name, menu_categories.is_active AS category_is_active
       FROM menu_items
       JOIN menu_categories ON menu_categories.id = menu_items.category_id
       ORDER BY menu_categories.display_order ASC, menu_items.name ASC`
    ),
  listAvailableMenuItems: async () =>
    db.query(
      `SELECT menu_items.*, menu_categories.name AS category_name
       FROM menu_items
       JOIN menu_categories ON menu_categories.id = menu_items.category_id
       WHERE menu_items.is_active = 1
         AND menu_items.is_available = 1
         AND menu_categories.is_active = 1
       ORDER BY menu_categories.display_order ASC, menu_items.name ASC`
    ),
  getMenuItemById: async (menuItemId) => {
    const rows = await db.query(
      `SELECT menu_items.*, menu_categories.name AS category_name
       FROM menu_items
       JOIN menu_categories ON menu_categories.id = menu_items.category_id
       WHERE menu_items.id = ?
       LIMIT 1`,
      [menuItemId]
    );
    return rows[0] || null;
  },
  createMenuItem: async ({ categoryId, name, price, imagePath, description, isAvailable, isActive }) => {
    const result = await db.execute(
      `INSERT INTO menu_items (category_id, name, price, image_path, description, is_available, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [categoryId, name, price, imagePath || null, description || null, isAvailable ? 1 : 0, isActive ? 1 : 0]
    );
    return result.insertId;
  },
  updateMenuItem: async (menuItemId, { categoryId, name, price, imagePath, description, isAvailable, isActive }) => {
    const imageValue = imagePath === undefined ? undefined : imagePath;
    const payload = {
      category_id: categoryId,
      name,
      price,
      image_path: imageValue,
      description,
      is_available: isAvailable ? 1 : 0,
      is_active: isActive ? 1 : 0,
    };
    const { setClause, values } = db.buildUpdateStatement(payload);
    await db.execute(
      `UPDATE menu_items
       SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [...values, menuItemId]
    );
  },
  deactivateMenuItem: async (menuItemId) => {
    await db.execute(
      `UPDATE menu_items
       SET is_active = 0, is_available = 0, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [menuItemId]
    );
  },
  listTables: async () =>
    db.query(
      `SELECT restaurant_tables.*,
              EXISTS(
                SELECT 1
                FROM orders
                WHERE orders.table_id = restaurant_tables.id
                  AND orders.status NOT IN ('closed', 'cancelled')
              ) AS is_occupied
       FROM restaurant_tables
       ORDER BY restaurant_tables.table_number ASC`
    ),
  listActiveTables: async () =>
    db.query(
      `SELECT restaurant_tables.*,
              EXISTS(
                SELECT 1
                FROM orders
                WHERE orders.table_id = restaurant_tables.id
                  AND orders.status NOT IN ('closed', 'cancelled')
              ) AS is_occupied
       FROM restaurant_tables
       WHERE restaurant_tables.is_active = 1
       ORDER BY restaurant_tables.table_number ASC`
    ),
  getTableById: async (tableId) => {
    const rows = await db.query(
      `SELECT restaurant_tables.*,
              EXISTS(
                SELECT 1
                FROM orders
                WHERE orders.table_id = restaurant_tables.id
                  AND orders.status NOT IN ('closed', 'cancelled')
              ) AS is_occupied
       FROM restaurant_tables
       WHERE restaurant_tables.id = ?
       LIMIT 1`,
      [tableId]
    );
    return rows[0] || null;
  },
  getTableByCode: async (tableCode) => {
    const rows = await db.query(
      `SELECT *
       FROM restaurant_tables
       WHERE table_code = ?
         AND is_active = 1
       LIMIT 1`,
      [tableCode]
    );
    return rows[0] || null;
  },
  createTable: async ({ tableNumber, seatCount, tableCode, isActive }) => {
    const result = await db.execute(
      `INSERT INTO restaurant_tables (table_number, seat_count, table_code, is_active)
       VALUES (?, ?, ?, ?)`,
      [tableNumber, seatCount, tableCode, isActive ? 1 : 0]
    );
    return result.insertId;
  },
  updateTable: async (tableId, { tableNumber, seatCount, tableCode, isActive }) => {
    await db.execute(
      `UPDATE restaurant_tables
       SET table_number = ?, seat_count = ?, table_code = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [tableNumber, seatCount, tableCode, isActive ? 1 : 0, tableId]
    );
  },
  deactivateTable: async (tableId) => {
    await db.execute(
      `UPDATE restaurant_tables
       SET is_active = 0, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [tableId]
    );
  },
};
