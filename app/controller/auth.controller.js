// Auth Controller
// สอน HTTP Status Code สำหรับ Authentication:
// 200 = OK (สำเร็จ)
// 201 = Created (สร้างสำเร็จ)
// 401 = Unauthorized (เข้าสู่ระบบไม่สำเร็จ)
// 500 = Server Error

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
        // Set JWT cookie
        jwtMiddleware.setTokenCookie(res, result.data);

        // Backend ตัดสินใจ redirect path ตาม role
        const redirectPath = authService.getRedirectPath(result.data);

        // HTTP 200 = OK
        res.status(200);
        res.send('Login success. Redirect to: ' + redirectPath);
        return;
      }

      // HTTP 401 = Unauthorized (login ผิด)
      res.status(401);
      res.send('Login failed: ' + result.message);
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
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

        // HTTP 201 = Created (สร้างข้อมูลสำเร็จ)
        res.status(201);
        res.send('Register success. Redirect to: ' + redirectPath);
        return;
      }

      // HTTP 400 = Bad Request (ข้อมูลไม่ถูกต้อง)
      res.status(400);
      res.send('Register failed: ' + result.message);
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  logout: async (req, res) => {
    try {
      jwtMiddleware.revoke(req, res, () => { });
      jwtMiddleware.clearTokenCookie(res);
      
      res.status(200);
      res.send('Logout success');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  me: async (req, res) => {
    try {
      if (!req.user) {
        // HTTP 401 = Unauthorized (ไม่ได้ login)
        res.status(401);
        res.send('Not logged in');
        return;
      }
      
      res.status(200);
      res.send('User: ' + req.user.username);
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },
};
