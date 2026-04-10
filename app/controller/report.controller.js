const reportService = require('../service/report.service');

module.exports = {
  getReports: async (req, res) => {
    try {
      const result = await reportService.getReportData({
        dateFrom: req.query.date_from,
        dateTo: req.query.date_to,
      });
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดรายงานไม่สำเร็จ' });
      return;
    }
  },
};
