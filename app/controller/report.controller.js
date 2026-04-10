const reportService = require('../service/report.service');
const { sendResult } = require('../routes/api/api.helper');

module.exports = {
  getReports: async (req, res) => {
    try {
      const result = await reportService.getReportData({
        dateFrom: req.query.date_from,
        dateTo: req.query.date_to,
      });
      sendResult(res, result);
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดรายงานไม่สำเร็จ' });
      return;
    }
  },
};
