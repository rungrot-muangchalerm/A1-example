// API Controller - สอนการใช้ Express Response
// res.status(code) - กำหนด HTTP status code
// res.json(data) - ส่งข้อมูล JSON กลับไป

const adminData = require('../data/admin.data');
const orderData = require('../data/order.data');

module.exports = {
  health: async (req, res) => {
    try {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'Server Error' });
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

      const data = {
        menuItems,
        tables,
      };

      if (user) {
        const [orders, preselectedTable] = await Promise.all([
          orderData.listCustomerOrders(user.id),
          tableCode ? adminData.getTableByCode(tableCode) : null,
        ]);
        data.orders = orders;
        data.preselectedTable = preselectedTable;
      }

      res.status(200).json({ ok: true, data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดเมนูไม่สำเร็จ' });
    }
  },
};
