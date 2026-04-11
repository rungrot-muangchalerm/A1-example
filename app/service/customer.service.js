const adminData = require('../model/admin.model');
const orderData = require('../model/order.model');
const orderService = require('./order.service');

function groupMenuItems(menuItems) {
  const map = new Map();

  menuItems.forEach((item) => {
    if (!map.has(item.category_name)) {
      map.set(item.category_name, []);
    }
    map.get(item.category_name).push(item);
  });

  return Array.from(map.entries()).map(([categoryName, items]) => ({
    categoryName,
    items,
  }));
}

module.exports = {
  getMenuPageData: async (user, query = {}) => {
    const [menuItems, tables, orders] = await Promise.all([
      adminData.listAvailableMenuItems(),
      adminData.listActiveTables(),
      orderData.listCustomerOrders(user.id),
    ]);

    const preselectedTable = query.table_code ? await adminData.getTableByCode(query.table_code) : null;

    return {
      ok: true,
      data: {
        groupedMenu: groupMenuItems(menuItems),
        menuItems,
        tables,
        orders,
        preselectedTable,
      },
    };
  },
  createOrder: async (user, body) => orderService.createOrder(user, body),
  addItem: async (user, orderId, body) => orderService.addItem(user, orderId, body),
  updateItem: async (user, orderId, orderItemId, body) => orderService.updateItem(user, orderId, orderItemId, body),
  cancelItem: async (user, orderId, orderItemId, body) => orderService.cancelItem(user, orderId, orderItemId, body),
  submitOrder: async (user, orderId) => orderService.submitToKitchen(user, orderId),
  getOrderDetail: async (user, orderId) => orderService.getOrderDetail(orderId, user),
  getHistoryData: async (user) => {
    const orders = await orderData.listCustomerOrders(user.id);
    return { ok: true, data: { orders } };
  },
};
