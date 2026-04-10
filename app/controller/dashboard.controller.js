const dashboardService = require('../service/dashboard.service');
const { sendResult } = require('../routes/api/api.helper');

module.exports = {
  getDashboard: async (req, res) => {
    try {
      const result = await dashboardService.getDashboardData(req.user);
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดข้อมูลแดชบอร์ดไม่สำเร็จ' });
      return;
    }
  },
};
