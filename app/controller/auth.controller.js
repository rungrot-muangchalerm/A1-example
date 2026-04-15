const authService = require('../service/auth.service');
const authModel = require('../model/auth.model');
const jwtMiddleware = require('../middleware/jwt.middleware');

module.exports = {
  login: async (req, res) => {
    try {
      if (!req.body) {
        res.status(400).json({ message: 'ข้อมูลไม่ถูกต้อง' });
        return;
      }
      const { username, password } = req.body;
      if (!username || !password) {
        res.status(400).json({ message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
        return;
      }

      const user = await authModel.findUserByUsername(username.trim());
      if (!user || !user.is_active) {
        res.status(401).json({ message: 'ไม่พบบัญชีผู้ใช้งานหรือบัญชีถูกปิดใช้งาน' });
        return;
      }
      if (password !== user.password_hash) {
        res.status(401).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
        return;
      }

      jwtMiddleware.setTokenCookie(res, user);

      res.status(200).json({
        message: 'เข้าสู่ระบบสำเร็จ',
        user: {
          id: user.id,
          username: user.username,
          display_name: user.display_name,
          role: user.role,
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
      return;
    }
  },

  register: async (req, res) => {
    try {
      const result = await authService.register({
        username: req.body.username,
        password: req.body.password,
        confirmPassword: req.body.confirm_password,
        displayName: req.body.display_name,
        phone: req.body.phone,
        role: req.body.role || 'customer',
      });

      if (result.ok) {
        jwtMiddleware.setTokenCookie(res, result.data);

        res.status(201).json({
          message: 'สมัครสมาชิกสำเร็จ',
          user: {
            id: result.data.id,
            username: result.data.username,
            display_name: result.data.display_name,
            role: result.data.role,
          }
        });
        return;
      }

      res.status(400).json({ message: result.message });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
      return;
    }
  },

  logout: async (req, res) => {
    try {
      jwtMiddleware.revoke(req, res, () => { });
      jwtMiddleware.clearTokenCookie(res);
      res.status(200).json({ message: 'ออกจากระบบเรียบร้อยแล้ว' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาดในการออกจากระบบ' });
      return;
    }
  },

  me: async (req, res) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'ไม่ได้เข้าสู่ระบบ' });
        return;
      }
      res.status(200).json(req.user);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาด' });
      return;
    }
  },
};
