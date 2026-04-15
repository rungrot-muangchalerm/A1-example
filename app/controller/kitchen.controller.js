const kitchenService = require('../service/kitchen.service');

module.exports = {
  getQueue: async (req, res) => {
    try {
      const result = await kitchenService.getQueueData();
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดคิวครัวไม่สำเร็จ' });
      return;
    }
  },
  updateItemStatus: async (req, res) => {
    try {
      const result = await kitchenService.updateItemStatus(req.user, req.params.itemId, req.body.next_status);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'อัปเดตสถานะครัวไม่สำเร็จ' });
      return;
    }
  },
};
