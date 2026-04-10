const customerService = require('../service/customer.service');
const { sendResult } = require('../routes/api/api.helper');

module.exports = {
  getMenu: async (req, res) => {
    try {
      const result = await customerService.getMenuPageData(req.user, req.query);
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดเมนูลูกค้าไม่สำเร็จ' });
      return;
    }
  },
  getOrders: async (req, res) => {
    try {
      const result = await customerService.getHistoryData(req.user);
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดประวัติออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
};
