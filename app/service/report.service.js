const reportData = require('../model/report.model');

module.exports = {
  getReportData: async (filters = {}) => {
    const [summary, dailySales, topMenuItems, ordersByType, salesByPaymentMethod, editedOrCancelledOrders] = await Promise.all([
      reportData.getSummaryCards(filters),
      reportData.getDailySales(filters),
      reportData.getTopMenuItems(filters),
      reportData.getOrdersByType(filters),
      reportData.getSalesByPaymentMethod(filters),
      reportData.getEditedOrCancelledOrders(filters),
    ]);

    return {
      ok: true,
      data: {
        filters,
        summary,
        dailySales,
        topMenuItems,
        ordersByType,
        salesByPaymentMethod,
        editedOrCancelledOrders,
      },
    };
  },
};
