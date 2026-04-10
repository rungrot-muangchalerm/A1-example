// Admin Controller
// สอนการใช้ HTTP Status Code:
// 200 = OK (สำเร็จ)
// 400 = Bad Request (ข้อมูลไม่ถูกต้อง)
// 500 = Server Error (ระบบมีปัญหา)

const adminService = require('../service/admin.service');

module.exports = {
  getUsers: async (req, res) => {
    try {
      const result = await adminService.getUsersData();
      if (!result.ok) {
        // 400 = ข้อมูลที่ส่งมาไม่ถูกต้อง
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      // 200 = สำเร็จ
      res.status(200);
      res.send('Users: ' + JSON.stringify(result.data));
    } catch (error) {
      console.error(error);
      // 500 = ระบบผิดพลาด
      res.status(500);
      res.send('Server Error');
    }
  },

  saveUser: async (req, res) => {
    try {
      const result = await adminService.saveUser({
        userId: req.body.user_id,
        role: req.body.role,
        username: req.body.username,
        password: req.body.password,
        displayName: req.body.display_name,
        phone: req.body.phone,
      });
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Saved user: ' + result.data.id);
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  deactivateUser: async (req, res) => {
    try {
      const result = await adminService.deactivateUser(req.body.user_id);
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('User deactivated');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  getCategories: async (req, res) => {
    try {
      const result = await adminService.getCategoriesData();
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Categories: ' + JSON.stringify(result.data));
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  saveCategory: async (req, res) => {
    try {
      const result = await adminService.saveCategory({
        categoryId: req.body.category_id,
        name: req.body.name,
        displayOrder: req.body.display_order,
        isActive: req.body.is_active,
      });
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Saved category');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  deactivateCategory: async (req, res) => {
    try {
      const result = await adminService.deactivateCategory(req.body.category_id);
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Category deactivated');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  getMenu: async (req, res) => {
    try {
      const result = await adminService.getMenuData();
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Menu: ' + JSON.stringify(result.data));
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  saveMenuItem: async (req, res) => {
    try {
      const result = await adminService.saveMenuItem(
        {
          menuItemId: req.body.menu_item_id,
          categoryId: req.body.category_id,
          name: req.body.name,
          price: req.body.price,
          description: req.body.description,
          isAvailable: req.body.is_available,
          isActive: req.body.is_active,
        },
        req.file
      );
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Saved menu item');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  deactivateMenuItem: async (req, res) => {
    try {
      const result = await adminService.deactivateMenuItem(req.body.menu_item_id);
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Menu item deactivated');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  getTables: async (req, res) => {
    try {
      const result = await adminService.getTablesData();
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Tables: ' + JSON.stringify(result.data));
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  saveTable: async (req, res) => {
    try {
      const result = await adminService.saveTable({
        tableId: req.body.table_id,
        tableNumber: req.body.table_number,
        seatCount: req.body.seat_count,
        tableCode: req.body.table_code,
        isActive: req.body.is_active,
      });
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Saved table');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },

  deactivateTable: async (req, res) => {
    try {
      const result = await adminService.deactivateTable(req.body.table_id);
      if (!result.ok) {
        res.status(400);
        res.send('Error: ' + result.message);
        return;
      }
      res.status(200);
      res.send('Table deactivated');
    } catch (error) {
      console.error(error);
      res.status(500);
      res.send('Server Error');
    }
  },
};
