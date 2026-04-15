const customerService = require('../service/customer.service');

module.exports = {
  getMenu: async (req, res) => {
    try {
      const result = await customerService.getMenuPageData(req.user, req.query);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดเมนูลูกค้าไม่สำเร็จ' });
      return;
    }
  },

  getOrders: async (req, res) => {
    try {
      const result = await customerService.getHistoryData(req.user);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดประวัติออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
};
