const menuData = require('../data/menu.data');

module.exports = {
  health: async (req, res) => {
    try {
      res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server Error' });
      return;
    }
  },

  getMenu: async (req, res) => {
    try {
      const user = req.user || null;
      const tableCode = req.query.table_code || null;

      const data = await menuData.getMenuData(user, tableCode);

      res.status(200).json({ ok: true, ...data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดเมนูไม่สำเร็จ' });
      return;
    }
  },
};
