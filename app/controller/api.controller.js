const adminData = require('../data/admin.data');
const orderData = require('../data/order.data');

function groupMenuItems(menuItems) {
  const map = new Map();
  menuItems.forEach((item) => {
    if (!map.has(item.category_name)) {
      map.set(item.category_name, []);
    }
    map.get(item.category_name).push(item);
  });
  return Array.from(map.entries()).map(([categoryName, items]) => ({
    categoryName,
    items,
  }));
}

module.exports = {
  health: async (req, res) => {
    try {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดสถานะระบบไม่สำเร็จ' });
      return;
    }
  },

  getMenu: async (req, res) => {
    try {
      const user = req.user || null;
      const tableCode = req.query.table_code || null;
      
      // Base data - everyone can access
      const [menuItems, tables] = await Promise.all([
        adminData.listAvailableMenuItems(),
        adminData.listActiveTables(),
      ]);
      
      const data = {
        menuItems,
        groupedMenu: groupMenuItems(menuItems),
        tables,
      };
      
      // Extra data for logged in users
      if (user) {
        const [orders, preselectedTable] = await Promise.all([
          orderData.listCustomerOrders(user.id),
          tableCode ? adminData.getTableByCode(tableCode) : null,
        ]);
        data.orders = orders;
        data.preselectedTable = preselectedTable;
      }
      
      res.json({ ok: true, data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดเมนูไม่สำเร็จ' });
      return;
    }
  },
};
