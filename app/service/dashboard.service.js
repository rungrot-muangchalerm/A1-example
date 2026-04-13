const dashboardData = require('../model/dashboard.model');

const ROLE_LABELS = {
  admin: 'ผู้ดูแลระบบ',
  staff: 'พนักงานรับออเดอร์',
  cashier: 'แคชเชียร์',
  kitchen: 'ครัว',
  customer: 'ลูกค้า',
};

const quickLinks = {
  admin: [
    { label: 'จัดการผู้ใช้', href: '/admin/users' },
    { label: 'จัดการเมนู', href: '/admin/menu' },
    { label: 'รายงาน', href: '/reports' },
  ],
  staff: [
    { label: 'เปิดออเดอร์ใหม่', href: '/orders/new' },
    { label: 'ค้นหาออเดอร์', href: '/orders' },
    { label: 'ดูครัว', href: '/kitchen' },
  ],
  cashier: [
    { label: 'ค้นหาออเดอร์', href: '/orders' },
    { label: 'ออเดอร์พร้อมชำระ', href: '/orders?payment_status=unpaid' },
    { label: 'รายงาน', href: '/reports' },
  ],
  kitchen: [
    { label: 'คิวครัว', href: '/kitchen' },
  ],
  customer: [
    { label: 'สั่งอาหาร', href: '/customer/menu' },
    { label: 'ประวัติออเดอร์', href: '/customer/orders' },
  ],
};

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
      data: {
        stats,
        quickLinks: quickLinks[user.role] || [],
        roleLabel: ROLE_LABELS[user.role] || user.role,
      },
    };
  },
};
