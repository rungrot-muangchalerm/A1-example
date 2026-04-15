const adminModel = require('../model/admin.model');
const orderModel = require('../model/order.model');

module.exports = {
  getMenuData: async (user, tableCode) => {
    const [menuItems, tables] = await Promise.all([
      adminModel.listAvailableMenuItems(),
      adminModel.listActiveTables(),
    ]);

    const data = { menuItems, tables };

    if (user) {
      const [orders, preselectedTable] = await Promise.all([
        orderModel.listCustomerOrders(user.id),
        tableCode ? adminModel.getTableByCode(tableCode) : null,
      ]);
      data.orders = orders;
      data.preselectedTable = preselectedTable;
    }

    return data;
  },
};
