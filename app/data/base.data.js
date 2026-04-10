const mysqli = require('../config/mysqli.config');

function buildUpdateStatement(data = {}) {
  const entries = Object.entries(data).filter(([, value]) => value !== undefined);
  return {
    setClause: entries.map(([key]) => `${key} = ?`).join(', '),
    values: entries.map(([, value]) => value),
  };
}

module.exports = {
  pool: mysqli,
  query: async (sql, params = []) => {
    const [rows] = await mysqli.query(sql, params);
    return rows;
  },
  execute: async (sql, params = []) => {
    const [result] = await mysqli.execute(sql, params);
    return result;
  },
  run: async (connection, sql, params = []) => {
    const [rows] = await connection.query(sql, params);
    return rows;
  },
  withTransaction: async (callback) => {
    const connection = await mysqli.getConnection();
    try {
      await connection.beginTransaction();
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },
  buildUpdateStatement,
};
