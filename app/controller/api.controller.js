// Controller นี้สอนการใช้ Express Response
// res.status(code) - กำหนด HTTP status code
// res.send(data) - ส่งข้อมูลกลับไปหา client

const adminData = require('../data/admin.data');
const orderData = require('../data/order.data');

module.exports = {
  // Health check - ตรวจสอบว่า server ทำงานปกติ
  health: async (req, res) => {
    try {
      // HTTP 200 = OK (ทำงานสำเร็จ)
      res.status(200);
      res.send('OK');
    } catch (error) {
      console.error(error);
      // HTTP 500 = Internal Server Error (server มีปัญหา)
      res.status(500);
      res.send('Error: โหลดสถานะระบบไม่สำเร็จ');
    }
  },

  // ดึงข้อมูลเมนูอาหาร
  getMenu: async (req, res) => {
    try {
      const user = req.user || null;
      
      // ดึงข้อมูลเมนูจาก database
      const menuItems = await adminData.listAvailableMenuItems();
      
      // HTTP 200 = OK
      res.status(200);
      // ส่งข้อมูลกลับเป็น plain text ง่ายๆ
      res.send('Found ' + menuItems.length + ' menu items');
    } catch (error) {
      console.error(error);
      // HTTP 500 = Server Error
      res.status(500);
      res.send('Error: โหลดเมนูไม่สำเร็จ');
    }
  },
};
