const authService = require('../service/auth.service');
const jwtMiddleware = require('../middleware/jwt.middleware');
const { sendResult } = require('../routes/api/api.helper');

module.exports = {
  // Unified login - backend ตัดสินใจทั้งหมด
  login: async (req, res) => {
    try {
      const result = await authService.login({
        username: req.body.username,
        password: req.body.password,
      });

      if (result.ok) {
        // Set JWT cookie
        jwtMiddleware.setTokenCookie(res, result.data);
        
        // Backend ตัดสินใจ redirect path ตาม role
        const redirectPath = authService.getRedirectPath(result.data);
        
        res.json({
          ok: true,
          message: 'เข้าสู่ระบบสำเร็จ',
          data: {
            user: {
              id: result.data.id,
              username: result.data.username,
              display_name: result.data.display_name,
              role: result.data.role,
            },
            redirect_to: redirectPath
          }
        });
        return;
      }

      // Login failed
      res.status(401).json({ ok: false, message: result.message });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
      return;
    }
  },

  // Register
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
        
        const redirectPath = authService.getRedirectPath(result.data);
        
        res.status(201).json({
          ok: true,
          message: 'สมัครสมาชิกสำเร็จ',
          data: {
            user: {
              id: result.data.id,
              username: result.data.username,
              display_name: result.data.display_name,
              role: result.data.role,
            },
            redirect_to: redirectPath
          }
        });
        return;
      }

      res.status(400).json({ ok: false, message: result.message });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
      return;
    }
  },

  // Logout
  logout: async (req, res) => {
    try {
      jwtMiddleware.revoke(req, res, () => {});
      jwtMiddleware.clearTokenCookie(res);
      res.json({ ok: true, message: 'ออกจากระบบเรียบร้อยแล้ว' });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาดในการออกจากระบบ' });
      return;
    }
  },

  // Get current user info
  me: async (req, res) => {
    try {
      if (!req.user) {
        res.status(401).json({ ok: false, message: 'ไม่ได้เข้าสู่ระบบ' });
        return;
      }
      res.json({
        ok: true,
        data: {
          user: req.user,
          redirect_to: authService.getRedirectPath(req.user)
        }
      });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาด' });
      return;
    }
  },
};
