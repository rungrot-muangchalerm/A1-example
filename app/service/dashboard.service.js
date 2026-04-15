const dashboardData = require('../model/dashboard.model');

module.exports = {
  getDashboardData: async (user) => {
    if (!user) {
      return { ok: false, message: 'กรุณาเข้าสู่ระบบก่อน' };
    }

    let stats = {};
    if (user.role === 'admin') {
      stats = await dashboardData.getAdminStats();
    } else if (['staff', 'cashier'].includes(user.role)) {
      stats = await dashboardData.getStaffStats();
    } else if (user.role === 'kitchen') {
      stats = await dashboardData.getKitchenStats();
    } else {
      stats = await dashboardData.getCustomerStats(user.id);
    }

    return {
      ok: true,
      stats,
    };
  },
};
