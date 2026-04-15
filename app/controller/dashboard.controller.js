const dashboardService = require('../service/dashboard.service');

module.exports = {
  getDashboard: async (req, res) => {
    try {
      const result = await dashboardService.getDashboardData(req.user);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดข้อมูลแดชบอร์ดไม่สำเร็จ' });
      return;
    }
  },
};
