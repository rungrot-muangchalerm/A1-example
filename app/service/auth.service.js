const bcrypt = require('bcryptjs');
const authData = require('../model/auth.model');

const ROLE_LABELS = {
  admin: 'ผู้ดูแลระบบ',
  staff: 'พนักงานรับออเดอร์',
  cashier: 'แคชเชียร์',
  kitchen: 'ครัว',
  customer: 'ลูกค้า',
};
const VALID_ROLES = ['admin', 'staff', 'cashier', 'kitchen', 'customer'];
const INTERNAL_STAFF_ROLES = ['admin', 'staff', 'cashier', 'kitchen'];

function sanitizeUsername(username) {
  return String(username || '').trim();
}

function validatePassword(password) {
  if (!password || password.length < 4) {
    return { ok: false, message: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
  }
  return { ok: true };
}

module.exports = {
  // Unified login - ไม่ต้องส่ง allowedRoles จาก frontend
  // Backend จะตรวจสอบเองว่า user มี role อะไร และ return กลับไป
  login: async ({ username, password }) => {
    const normalizedUsername = sanitizeUsername(username);

    if (!normalizedUsername || !password) {
      return { ok: false, message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' };
    }

    const user = await authData.findUserByUsername(normalizedUsername);
    if (!user || !user.is_active) {
      return { ok: false, message: 'ไม่พบบัญชีผู้ใช้งานหรือบัญชีถูกปิดใช้งาน' };
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return { ok: false, message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' };
    }

    return { ok: true, data: user };
  },

  // Register new user
  register: async ({ username, password, confirmPassword, displayName, phone, role = 'customer' }) => {
    const normalizedUsername = sanitizeUsername(username);
    const normalizedDisplayName = String(displayName || '').trim();
    const normalizedPhone = String(phone || '').trim();

    // Validation
    if (!normalizedUsername || !password || !normalizedDisplayName) {
      return { ok: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน' };
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return { ok: false, message: 'ยืนยันรหัสผ่านไม่ตรงกัน' };
    }

    const passwordCheck = validatePassword(password);
    if (!passwordCheck.ok) {
      return passwordCheck;
    }

    // Validate role
    if (!authData.isValidRole(role)) {
      return { ok: false, message: 'บทบาทไม่ถูกต้อง' };
    }

    // Check if username exists
    const existingUser = await authData.findUserByUsername(normalizedUsername);
    if (existingUser) {
      return { ok: false, message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว' };
    }

    // Create user
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await authData.createUser({
      role,
      username: normalizedUsername,
      passwordHash,
      displayName: normalizedDisplayName,
      phone: normalizedPhone,
    });

    const user = await authData.findUserById(userId);
    return { ok: true, data: user };
  },

  // Backend ตัดสินใจ redirect path ตาม role
  getRedirectPath: (user) => {
    if (!user) return '/';

    switch (user.role) {
      case 'customer':
        return '/customer/menu';
      case 'kitchen':
        return '/kitchen';
      case 'admin':
      case 'staff':
      case 'cashier':
        return '/dashboard';
      default:
        return '/';
    }
  },

  // เช็คว่าเป็น internal staff หรือไม่
  isInternalStaff: (role) => {
    return INTERNAL_STAFF_ROLES.includes(role);
  },

  // เช็คว่าเป็นลูกค้าหรือไม่
  isCustomer: (role) => {
    return role === 'customer';
  },

  getRoleLabels: () => ROLE_LABELS,

  getValidRoles: () => VALID_ROLES,
};
