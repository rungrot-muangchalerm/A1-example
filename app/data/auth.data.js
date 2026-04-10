const db = require('./base.data');

module.exports = {
  findUserByUsername: async (username) => {
    const rows = await db.query(
      `SELECT id, role, username, password_hash, display_name, phone, is_active, created_at, updated_at
       FROM users
       WHERE username = ?
       LIMIT 1`,
      [username]
    );
    return rows[0] || null;
  },
  
  findUserById: async (userId) => {
    const rows = await db.query(
      `SELECT id, role, username, password_hash, display_name, phone, is_active, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  },
  
  createUser: async ({ role, username, passwordHash, displayName, phone }) => {
    const result = await db.execute(
      `INSERT INTO users (role, username, password_hash, display_name, phone, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [role || 'customer', username, passwordHash, displayName, phone || null]
    );
    return result.insertId;
  },
  
  isValidRole: (role) => {
    const validRoles = ['admin', 'staff', 'cashier', 'kitchen', 'customer'];
    return validRoles.includes(role);
  }
};
