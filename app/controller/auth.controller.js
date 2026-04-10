const authService = require('../service/auth.service');
const jwtMiddleware = require('../middleware/jwt.middleware');

module.exports = {
  login: async (req, res) => {
    try {
      const result = await authService.login({
        username: req.body.username,
        password: req.body.password,
      });

      if (result.ok) {
        jwtMiddleware.setTokenCookie(res, result.data);
        const redirectPath = authService.getRedirectPath(result.data);

        res.status(200).json({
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

      res.status(401).json({ message: result.message });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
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
        const redirectPath = authService.getRedirectPath(result.data);

        res.status(201).json({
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

      res.status(400).json({ message: result.message });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสมัครสมาชิก' });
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
    }
  },

  me: async (req, res) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'ไม่ได้เข้าสู่ระบบ' });
        return;
      }
      res.status(200).json({
        data: {
          user: req.user,
          redirect_to: authService.getRedirectPath(req.user)
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'เกิดข้อผิดพลาด' });
    }
  },
};
