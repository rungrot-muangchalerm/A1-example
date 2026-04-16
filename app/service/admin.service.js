const bcrypt = require('bcryptjs');
const adminData = require('../model/admin.model');
const authData = require('../model/auth.model');
const { saveUpload } = require('../function/file.helper');
const { toNumber, roundMoney } = require('../function/order.helper');

const VALID_ROLES = ['admin', 'staff', 'cashier', 'kitchen', 'customer'];

function buildTableCode(tableNumber) {
  return `TABLE-${String(tableNumber || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-')}`;
}

module.exports = {
  getUsersData: async () => {
    const users = await adminData.listUsers(false);
    return { ok: true, users };
  },
  getUserData: async (userId) => {
    const user = await authData.findUserById(userId);
    if (!user) {
      return { ok: false, message: 'ไม่พบผู้ใช้' };
    }

    return {
      ok: true,
      user: {
        id: user.id,
        role: user.role,
        username: user.username,
        display_name: user.display_name,
        phone: user.phone,
        is_active: user.is_active,
        created_at: user.created_at,
        updated_at: user.updated_at,
      }
    };
  },
  saveUser: async ({ userId, role, username, password, displayName, phone, isActive }) => {
    const normalizedUsername = String(username || '').trim();
    const normalizedDisplayName = String(displayName || '').trim();
    const normalizedPhone = String(phone || '').trim();

    if (!role || !normalizedDisplayName) {
      return { ok: false, message: 'กรุณากรอกข้อมูลผู้ใช้ให้ครบ' };
    }

    // Validate role
    if (!VALID_ROLES.includes(role)) {
      return { ok: false, message: 'บทบาทไม่ถูกต้อง' };
    }

    if (!userId) {
      if (!normalizedUsername) {
        return { ok: false, message: 'กรุณากรอกข้อมูลผู้ใช้ให้ครบ' };
      }

      if (!password) {
        return { ok: false, message: 'กรุณากำหนดรหัสผ่านสำหรับผู้ใช้ใหม่' };
      }

      const existingUser = await authData.findUserByUsername(normalizedUsername);
      if (existingUser) {
        return { ok: false, message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว' };
      }

      const passwordHash = await bcrypt.hash(password, 10);
      await adminData.createUser({
        role,
        username: normalizedUsername,
        passwordHash,
        displayName: normalizedDisplayName,
        phone: normalizedPhone,
      });

      return { ok: true, message: 'เพิ่มผู้ใช้สำเร็จ' };
    }

    const existing = await authData.findUserById(userId);
    if (!existing) {
      return { ok: false, message: 'ไม่พบผู้ใช้ที่ต้องการแก้ไข' };
    }

    const payload = {
      role,
      username: existing.username,
      display_name: normalizedDisplayName,
      phone: normalizedPhone || null,
      is_active:
        typeof isActive === 'undefined'
          ? existing.is_active
          : (String(isActive) === '1' || isActive === 1 || isActive === true ? 1 : 0),
    };

    if (password) {
      payload.password_hash = await bcrypt.hash(password, 10);
    }

    await adminData.updateUser(userId, payload);
    return { ok: true, message: 'บันทึกข้อมูลผู้ใช้สำเร็จ' };
  },
  changeUserStatus: async (userId, isActive) => {
    const existing = await authData.findUserById(userId);
    if (!existing) {
      return { ok: false, message: 'ไม่พบผู้ใช้ที่ต้องการเปลี่ยนสถานะ' };
    }

    const nextStatus = String(isActive) === '1' || isActive === 1 || isActive === true ? 1 : 0;

    await adminData.updateUserStatus(userId, nextStatus);
    return {
      ok: true,
      message: nextStatus ? 'เปิดใช้งานผู้ใช้แล้ว' : 'ปิดใช้งานผู้ใช้แล้ว',
      is_active: nextStatus,
    };
  },
  getCategoriesData: async () => {
    const categories = await adminData.listCategories();
    return { ok: true, data: { categories } };
  },
  saveCategory: async ({ categoryId, name, displayOrder, isActive }) => {
    const normalizedName = String(name || '').trim();
    if (!normalizedName) {
      return { ok: false, message: 'กรุณาระบุชื่อหมวดหมู่' };
    }

    const payload = {
      name: normalizedName,
      displayOrder: Math.max(0, Math.floor(toNumber(displayOrder))),
      isActive: String(isActive) === '1',
    };

    if (!categoryId) {
      await adminData.createCategory(payload);
      return { ok: true, message: 'เพิ่มหมวดหมู่สำเร็จ' };
    }

    const category = await adminData.getCategoryById(categoryId);
    if (!category) {
      return { ok: false, message: 'ไม่พบหมวดหมู่ที่ต้องการแก้ไข' };
    }

    await adminData.updateCategory(categoryId, payload);
    return { ok: true, message: 'บันทึกหมวดหมู่สำเร็จ' };
  },
  deactivateCategory: async (categoryId) => {
    const category = await adminData.getCategoryById(categoryId);
    if (!category) {
      return { ok: false, message: 'ไม่พบหมวดหมู่ที่ต้องการปิดใช้งาน' };
    }

    await adminData.deactivateCategory(categoryId);
    return { ok: true, message: 'ปิดใช้งานหมวดหมู่แล้ว' };
  },
  getMenuData: async () => {
    const [menuItems, categories] = await Promise.all([
      adminData.listMenuItems(),
      adminData.listCategories(),
    ]);

    return { ok: true, data: { menuItems, categories } };
  },
  saveMenuItem: async ({ menuItemId, categoryId, name, price, description, isAvailable, isActive }, file) => {
    const normalizedName = String(name || '').trim();
    const numericPrice = roundMoney(price);

    if (!categoryId || !normalizedName) {
      return { ok: false, message: 'กรุณากรอกข้อมูลเมนูให้ครบ' };
    }

    if (numericPrice <= 0) {
      return { ok: false, message: 'ราคาต้องมากกว่า 0' };
    }

    const category = await adminData.getCategoryById(categoryId);
    if (!category) {
      return { ok: false, message: 'ไม่พบหมวดหมู่ที่เลือก' };
    }

    const imagePath = file ? saveUpload(file, 'menu-item') : undefined;
    const payload = {
      categoryId,
      name: normalizedName,
      price: numericPrice,
      imagePath,
      description: String(description || '').trim() || null,
      isAvailable: String(isAvailable) === '1',
      isActive: String(isActive) === '1',
    };

    if (!menuItemId) {
      await adminData.createMenuItem(payload);
      return { ok: true, message: 'เพิ่มเมนูสำเร็จ' };
    }

    const existing = await adminData.getMenuItemById(menuItemId);
    if (!existing) {
      return { ok: false, message: 'ไม่พบเมนูที่ต้องการแก้ไข' };
    }

    if (!file) {
      payload.imagePath = undefined;
    }

    await adminData.updateMenuItem(menuItemId, payload);
    return { ok: true, message: 'บันทึกข้อมูลเมนูสำเร็จ' };
  },
  deactivateMenuItem: async (menuItemId) => {
    const menuItem = await adminData.getMenuItemById(menuItemId);
    if (!menuItem) {
      return { ok: false, message: 'ไม่พบเมนูที่ต้องการปิดใช้งาน' };
    }

    await adminData.deactivateMenuItem(menuItemId);
    return { ok: true, message: 'ปิดใช้งานเมนูแล้ว' };
  },
  getTablesData: async () => {
    const tables = await adminData.listTables();
    return { ok: true, data: { tables } };
  },
  saveTable: async ({ tableId, tableNumber, seatCount, tableCode, isActive }) => {
    const normalizedTableNumber = String(tableNumber || '').trim();
    const numericSeatCount = Math.max(1, Math.floor(toNumber(seatCount, 1)));
    const normalizedCode = String(tableCode || '').trim() || buildTableCode(normalizedTableNumber);

    if (!normalizedTableNumber) {
      return { ok: false, message: 'กรุณาระบุหมายเลขโต๊ะ' };
    }

    const payload = {
      tableNumber: normalizedTableNumber,
      seatCount: numericSeatCount,
      tableCode: normalizedCode,
      isActive: String(isActive) === '1',
    };

    if (!tableId) {
      await adminData.createTable(payload);
      return { ok: true, message: 'เพิ่มโต๊ะสำเร็จ' };
    }

    const existing = await adminData.getTableById(tableId);
    if (!existing) {
      return { ok: false, message: 'ไม่พบโต๊ะที่ต้องการแก้ไข' };
    }

    await adminData.updateTable(tableId, payload);
    return { ok: true, message: 'บันทึกข้อมูลโต๊ะสำเร็จ' };
  },
  deactivateTable: async (tableId) => {
    const existing = await adminData.getTableById(tableId);
    if (!existing) {
      return { ok: false, message: 'ไม่พบโต๊ะที่ต้องการปิดใช้งาน' };
    }

    await adminData.deactivateTable(tableId);
    return { ok: true, message: 'ปิดใช้งานโต๊ะแล้ว' };
  },
};
