const kitchenService = require('../service/kitchen.service');
const { sendResult } = require('../routes/api/api.helper');

module.exports = {
  getQueue: async (req, res) => {
    try {
      const result = await kitchenService.getQueueData();
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดคิวครัวไม่สำเร็จ' });
      return;
    }
  },
  updateItemStatus: async (req, res) => {
    try {
      const result = await kitchenService.updateItemStatus(req.user, req.params.itemId, req.body.next_status);
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'อัปเดตสถานะครัวไม่สำเร็จ' });
      return;
    }
  },
};
