const adminData = require('../model/admin.model');
const orderData = require('../model/order.model');

module.exports = {
  health: async (req, res) => {
    try {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
    }
  },

  getMenu: async (req, res) => {
    try {
      const user = req.user || null;
      const tableCode = req.query.table_code || null;
      
      const [menuItems, tables] = await Promise.all([
        adminData.listAvailableMenuItems(),
        adminData.listActiveTables(),
      ]);
      
      const data = { menuItems, tables };
      
      if (user) {
        const [orders, preselectedTable] = await Promise.all([
          orderData.listCustomerOrders(user.id),
          tableCode ? adminData.getTableByCode(tableCode) : null,
        ]);
        data.orders = orders;
        data.preselectedTable = preselectedTable;
      }
      
      res.status(200).json({ data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดเมนูไม่สำเร็จ' });
    }
  },
};
