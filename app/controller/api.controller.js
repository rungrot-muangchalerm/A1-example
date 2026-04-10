const adminData = require('../data/admin.data');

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

  getPublicMenu: async (req, res) => {
    try {
      const menuItems = await adminData.listAvailableMenuItems();
      res.json({ ok: true, data: { menuItems } });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดเมนูไม่สำเร็จ' });
      return;
    }
  },
};
