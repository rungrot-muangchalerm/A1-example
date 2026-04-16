const adminService = require('../service/admin.service');

module.exports = {
  getUsers: async (req, res) => {
    try {
      const result = await adminService.getUsersData();
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json(result.users);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ' });
      return;
    }
  },

  getUser: async (req, res) => {
    try {
      const result = await adminService.getUserData(req.params.userId);
      if (!result.ok) {
        res.status(404).json({ message: result.message });
        return;
      }
      res.status(200).json(result.user);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ' });
      return;
    }
  },

  saveUser: async (req, res) => {
    try {
      const result = await adminService.saveUser({
        userId: req.params.userId || req.body.user_id,
        role: req.body.role,
        username: req.body.username,
        password: req.body.password,
        displayName: req.body.display_name,
        phone: req.body.phone,
        isActive: req.body.is_active,
      });
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ ok: true, message: result.message });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'บันทึกข้อมูลผู้ใช้ไม่สำเร็จ' });
      return;
    }
  },

  changeUserStatus: async (req, res) => {
    try {
      const result = await adminService.changeUserStatus(req.body.user_id, req.body.is_active);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({
        ok: true,
        message: result.message,
        is_active: result.is_active,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เปลี่ยนสถานะผู้ใช้ไม่สำเร็จ' });
      return;
    }
  },

  getCategories: async (req, res) => {
    try {
      const result = await adminService.getCategoriesData();
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดหมวดหมู่ไม่สำเร็จ' });
      return;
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
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'บันทึกหมวดหมู่ไม่สำเร็จ' });
      return;
    }
  },

  deactivateCategory: async (req, res) => {
    try {
      const result = await adminService.deactivateCategory(req.body.category_id);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'ปิดใช้งานหมวดหมู่ไม่สำเร็จ' });
      return;
    }
  },

  getMenu: async (req, res) => {
    try {
      const result = await adminService.getMenuData();
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดเมนูไม่สำเร็จ' });
      return;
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
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'บันทึกข้อมูลเมนูไม่สำเร็จ' });
      return;
    }
  },

  deactivateMenuItem: async (req, res) => {
    try {
      const result = await adminService.deactivateMenuItem(req.body.menu_item_id);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'ปิดใช้งานเมนูไม่สำเร็จ' });
      return;
    }
  },

  getTables: async (req, res) => {
    try {
      const result = await adminService.getTablesData();
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'โหลดข้อมูลโต๊ะไม่สำเร็จ' });
      return;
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
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'บันทึกข้อมูลโต๊ะไม่สำเร็จ' });
      return;
    }
  },

  deactivateTable: async (req, res) => {
    try {
      const result = await adminService.deactivateTable(req.body.table_id);
      if (!result.ok) {
        res.status(400).json({ message: result.message });
        return;
      }
      res.status(200).json({ data: result.data });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'ปิดใช้งานโต๊ะไม่สำเร็จ' });
      return;
    }
  },
};
