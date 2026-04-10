const kitchenService = require('../service/kitchen.service');

module.exports = {
  getQueue: async (req, res) => {
    try {
      const result = await kitchenService.getQueueData();
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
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
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'อัปเดตสถานะครัวไม่สำเร็จ' });
      return;
    }
  },
};
