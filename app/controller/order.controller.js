const orderService = require('../service/order.service');

module.exports = {
  getOrders: async (req, res) => {
    try {
      const result = await orderService.getOrdersPageData(req.user, {
        orderNumber: req.query.order_number,
        tableId: req.query.table_id,
        orderType: req.query.order_type,
        status: req.query.status,
        paymentStatus: req.query.payment_status,
        dateFrom: req.query.date_from,
        dateTo: req.query.date_to,
      });
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
  getFormData: async (req, res) => {
    try {
      const result = await orderService.getCreateOrderData();
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดข้อมูลตั้งต้นสำหรับเปิดออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
  createOrder: async (req, res) => {
    try {
      const result = await orderService.createOrder(req.user, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(201).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'สร้างออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
  getOrderDetail: async (req, res) => {
    try {
      const result = await orderService.getOrderDetail(req.params.orderId, req.user);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'โหลดรายละเอียดออเดอร์ไม่สำเร็จ' });
      return;
    }
  },
  addItem: async (req, res) => {
    try {
      const result = await orderService.addItem(req.user, req.params.orderId, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(201).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'เพิ่มรายการอาหารไม่สำเร็จ' });
      return;
    }
  },
  updateItem: async (req, res) => {
    try {
      const result = await orderService.updateItem(req.user, req.params.orderId, req.params.itemId, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'แก้ไขรายการอาหารไม่สำเร็จ' });
      return;
    }
  },
  cancelItem: async (req, res) => {
    try {
      const result = await orderService.cancelItem(req.user, req.params.orderId, req.params.itemId, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'ยกเลิกรายการอาหารไม่สำเร็จ' });
      return;
    }
  },
  submitToKitchen: async (req, res) => {
    try {
      const result = await orderService.submitToKitchen(req.user, req.params.orderId);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'ส่งออเดอร์เข้าครัวไม่สำเร็จ' });
      return;
    }
  },
  updateDiscount: async (req, res) => {
    try {
      const result = await orderService.updateDiscount(req.user, req.params.orderId, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'อัปเดตส่วนลดไม่สำเร็จ' });
      return;
    }
  },
  recordPayment: async (req, res) => {
    try {
      const result = await orderService.recordPayment(req.user, req.params.orderId, req.body);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'บันทึกการชำระเงินไม่สำเร็จ' });
      return;
    }
  },
  closeOrder: async (req, res) => {
    try {
      const result = await orderService.closeOrder(req.user, req.params.orderId);
      if (!result.ok) {
        res.status(400).json({ ok: false, message: result.message });
        return;
      }
      res.status(200).json({ ok: true, data: result.data });
      return;
    } catch (error) {
      console.error(error);
      res.status(500).json({ ok: false, message: 'ปิดบิลไม่สำเร็จ' });
      return;
    }
  },
};
