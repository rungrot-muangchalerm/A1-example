const db = require('../model/base.model');
const adminData = require('../model/admin.model');
const orderData = require('../model/order.model');
const { buildOrderNumber, calculateTotals, deriveOrderStatus, roundMoney, toNumber } = require('../function/order.helper');

const INTERNAL_ROLES = ['admin', 'staff', 'cashier', 'kitchen'];
const ORDER_TYPES = ['dine_in', 'takeaway', 'delivery'];
const DISCOUNT_TYPES = ['fixed', 'percent'];
const PAYMENT_METHODS = ['cash', 'transfer', 'card'];
const DEFAULT_SERVICE_RATE = 0.1;
const DEFAULT_VAT_RATE = 0.07;

function isAdmin(actor) {
  return actor?.role === 'admin';
}

function isInternal(actor) {
  return actor && INTERNAL_ROLES.includes(actor.role);
}

function canAccessOrder(order, actor) {
  if (!order || !actor) return false;
  if (isInternal(actor)) return true;
  return actor.role === 'customer' && String(order.customer_id) === String(actor.id);
}

function isOrderReadOnly(order, actor) {
  if (isAdmin(actor)) return false;
  return ['paid', 'closed'].includes(order.status) || order.payment_status === 'paid';
}

function buildActorLabel(actor) {
  return actor?.display_name || actor?.username || 'system';
}

async function loadOrderBundle(orderId, actor) {
  const [order, items, payment, logs] = await Promise.all([
    orderData.getOrderById(orderId),
    orderData.getOrderItems(orderId),
    orderData.getPaymentByOrderId(orderId),
    orderData.listOrderLogs(orderId),
  ]);

  if (!order) {
    return { ok: false, message: 'ไม่พบออเดอร์ที่ต้องการ' };
  }

  if (!canAccessOrder(order, actor)) {
    return { ok: false, message: 'ไม่มีสิทธิ์เข้าถึงออเดอร์นี้' };
  }

  return {
    ok: true,
    data: { order, items, payment, logs },
  };
}

async function syncOrderState(orderId, connection) {
  const order = await orderData.getOrderById(orderId, connection);
  const items = await orderData.getOrderItems(orderId, connection);
  const totals = calculateTotals(items, order.discount_type, order.discount_value, order.service_rate, order.vat_rate);
  const nextStatus = deriveOrderStatus(order, items);
  const payload = {
    subtotal: totals.subtotal,
    discount_type: totals.discount_type,
    discount_value: totals.discount_value,
    discount_amount: totals.discount_amount,
    service_rate: totals.service_rate,
    service_amount: totals.service_amount,
    vat_rate: totals.vat_rate,
    vat_amount: totals.vat_amount,
    net_total: totals.net_total,
    status: nextStatus,
  };

  if (nextStatus === 'cancelled' && !order.cancelled_at) {
    payload.cancelled_at = new Date();
  }

  await orderData.updateOrder(orderId, payload, connection);
  return {
    order: { ...order, ...payload },
    items,
    totals,
  };
}

function validateEditableOrder(order, actor) {
  if (!order) {
    return { ok: false, message: 'ไม่พบออเดอร์ที่ต้องการ' };
  }

  if (!canAccessOrder(order, actor)) {
    return { ok: false, message: 'ไม่มีสิทธิ์แก้ไขออเดอร์นี้' };
  }

  if (isOrderReadOnly(order, actor)) {
    return { ok: false, message: 'ออเดอร์นี้ชำระเงินหรือปิดบิลแล้ว จึงไม่สามารถแก้ไขได้' };
  }

  return { ok: true };
}

module.exports = {
  syncOrderState,
  getOrdersPageData: async (actor, filters = {}) => {
    const [orders, tables] = await Promise.all([
      orderData.listOrders(filters),
      adminData.listActiveTables(),
    ]);
    return {
      ok: true,
      data: {
        orders,
        tables,
        filters,
      },
    };
  },
  getCreateOrderData: async () => {
    const [tables, menuItems] = await Promise.all([
      adminData.listActiveTables(),
      adminData.listAvailableMenuItems(),
    ]);

    return {
      ok: true,
      data: {
        tables,
        menuItems,
      },
    };
  },
  getOrderDetail: async (orderId, actor) => {
    const detail = await loadOrderBundle(orderId, actor);
    if (!detail.ok) return detail;

    const [tables, menuItems] = await Promise.all([
      adminData.listActiveTables(),
      adminData.listAvailableMenuItems(),
    ]);

    return {
      ok: true,
      data: {
        ...detail.data,
        tables,
        menuItems,
      },
    };
  },
  createOrder: async (actor, body = {}) => {
    const orderType = String(body.order_type || '').trim();
    if (!ORDER_TYPES.includes(orderType)) {
      return { ok: false, message: 'กรุณาเลือกประเภทออเดอร์' };
    }

    let table = null;
    if (orderType === 'dine_in') {
      table = body.table_id ? await adminData.getTableById(body.table_id) : await adminData.getTableByCode(body.table_code);
      if (!table || !table.is_active) {
        return { ok: false, message: 'ไม่พบโต๊ะที่เลือกหรือโต๊ะไม่พร้อมใช้งาน' };
      }

      const activeOrder = await orderData.getActiveOrderByTableId(table.id);
      if (activeOrder) {
        return { ok: false, message: 'โต๊ะนี้มีออเดอร์ค้างอยู่แล้ว' };
      }
    }

    const isCustomerOrder = actor?.role === 'customer';
    const discountType = isInternal(actor) ? String(body.discount_type || 'fixed') : 'fixed';
    const discountValue = isInternal(actor) ? Math.max(0, toNumber(body.discount_value)) : 0;
    const contactName = String(body.contact_name || actor?.display_name || actor?.username || '').trim();
    const contactPhone = String(body.contact_phone || actor?.phone || '').trim();

    if ((orderType === 'takeaway' || orderType === 'delivery') && (!contactName || !contactPhone)) {
      return { ok: false, message: 'ออเดอร์กลับบ้านหรือเดลิเวอรีต้องระบุชื่อและเบอร์ติดต่อ' };
    }

    const openedAt = new Date();
    const payload = {
      order_type: orderType,
      table_id: table?.id || null,
      customer_id: isCustomerOrder ? actor.id : null,
      contact_name: contactName || null,
      contact_phone: contactPhone || null,
      opened_by_user_id: isInternal(actor) ? actor.id : null,
      status: 'open',
      payment_status: 'unpaid',
      subtotal: 0,
      discount_type: DISCOUNT_TYPES.includes(discountType) ? discountType : 'fixed',
      discount_value: discountValue,
      discount_amount: 0,
      service_rate: DEFAULT_SERVICE_RATE,
      service_amount: 0,
      vat_rate: DEFAULT_VAT_RATE,
      vat_amount: 0,
      net_total: 0,
      opened_at: openedAt,
    };

    const orderId = await db.withTransaction(async (connection) => {
      const dailySequence = await orderData.getNextDailySequence(openedAt, connection);
      const createdOrderId = await orderData.createOrder(
        {
          ...payload,
          daily_sequence: dailySequence,
          order_number: buildOrderNumber(openedAt, dailySequence),
        },
        connection
      );

      await orderData.addOrderLog(
        {
          orderId: createdOrderId,
          action: 'create_order',
          description: `เปิดออเดอร์โดย ${buildActorLabel(actor)}`,
          actorUserId: actor?.id || null,
        },
        connection
      );

      return createdOrderId;
    });

    return {
      ok: true,
      message: 'เปิดออเดอร์สำเร็จ',
      data: await orderData.getOrderById(orderId),
    };
  },
  addItem: async (actor, orderId, body = {}) => {
    const order = await orderData.getOrderById(orderId);
    const orderCheck = validateEditableOrder(order, actor);
    if (!orderCheck.ok) return orderCheck;

    if (order.status !== 'open' && !isAdmin(actor)) {
      return { ok: false, message: 'ออเดอร์ที่ส่งครัวแล้วไม่สามารถเพิ่มรายการใหม่ได้' };
    }

    const menuItem = await adminData.getMenuItemById(body.menu_item_id);
    if (!menuItem || !menuItem.is_active || !menuItem.is_available) {
      return { ok: false, message: 'เมนูนี้ไม่พร้อมขายหรือถูกปิดใช้งาน' };
    }

    const quantity = Math.max(0, Math.floor(toNumber(body.quantity)));
    if (quantity <= 0) {
      return { ok: false, message: 'จำนวนอาหารต้องมากกว่า 0' };
    }

    await db.withTransaction(async (connection) => {
      await orderData.addOrderItem(
        {
          order_id: order.id,
          menu_item_id: menuItem.id,
          item_name_snapshot: menuItem.name,
          unit_price_snapshot: menuItem.price,
          quantity,
          note: String(body.note || '').trim() || null,
          line_total: roundMoney(menuItem.price * quantity),
          kitchen_status: 'waiting',
        },
        connection
      );

      await syncOrderState(order.id, connection);
      await orderData.addOrderLog(
        {
          orderId: order.id,
          action: 'add_item',
          description: `เพิ่ม ${menuItem.name} x${quantity} โดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'เพิ่มรายการอาหารสำเร็จ' };
  },
  updateItem: async (actor, orderId, orderItemId, body = {}) => {
    const order = await orderData.getOrderById(orderId);
    const orderCheck = validateEditableOrder(order, actor);
    if (!orderCheck.ok) return orderCheck;

    if (order.submitted_at && !isAdmin(actor)) {
      return { ok: false, message: 'ออเดอร์ที่ส่งครัวแล้วไม่สามารถแก้ไขรายการได้' };
    }

    const orderItem = await orderData.getOrderItemById(orderItemId);
    if (!orderItem || String(orderItem.order_id) !== String(orderId)) {
      return { ok: false, message: 'ไม่พบรายการอาหารที่ต้องการแก้ไข' };
    }

    if (orderItem.kitchen_status === 'cancelled') {
      return { ok: false, message: 'รายการนี้ถูกยกเลิกแล้ว' };
    }

    const quantity = Math.max(0, Math.floor(toNumber(body.quantity)));
    if (quantity <= 0) {
      return { ok: false, message: 'จำนวนอาหารต้องมากกว่า 0' };
    }

    await db.withTransaction(async (connection) => {
      await orderData.updateOrderItem(
        orderItemId,
        {
          quantity,
          note: String(body.note || '').trim() || null,
          line_total: roundMoney(orderItem.unit_price_snapshot * quantity),
        },
        connection
      );

      await syncOrderState(orderId, connection);
      await orderData.addOrderLog(
        {
          orderId,
          action: 'update_item',
          description: `แก้ไขรายการ ${orderItem.item_name_snapshot} เป็น ${quantity} ชิ้น โดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'แก้ไขรายการอาหารสำเร็จ' };
  },
  cancelItem: async (actor, orderId, orderItemId, body = {}) => {
    const order = await orderData.getOrderById(orderId);
    const orderCheck = validateEditableOrder(order, actor);
    if (!orderCheck.ok) return orderCheck;

    const orderItem = await orderData.getOrderItemById(orderItemId);
    if (!orderItem || String(orderItem.order_id) !== String(orderId)) {
      return { ok: false, message: 'ไม่พบรายการอาหารที่ต้องการยกเลิก' };
    }

    if (orderItem.kitchen_status === 'cancelled') {
      return { ok: false, message: 'รายการนี้ถูกยกเลิกไปแล้ว' };
    }

    const cancelReason = String(body.cancel_reason || '').trim();
    if (!cancelReason) {
      return { ok: false, message: 'กรุณาระบุเหตุผลการยกเลิกรายการ' };
    }

    if (!isAdmin(actor)) {
      if (actor.role === 'customer' && order.submitted_at) {
        return { ok: false, message: 'ลูกค้าไม่สามารถยกเลิกรายการหลังส่งครัวแล้วได้' };
      }

      if (order.submitted_at && !['staff', 'cashier'].includes(actor.role) && actor.role !== 'customer') {
        return { ok: false, message: 'ไม่มีสิทธิ์ยกเลิกรายการหลังส่งครัว' };
      }

      if (order.submitted_at && ['cooking', 'ready', 'served'].includes(orderItem.kitchen_status)) {
        return { ok: false, message: 'รายการที่กำลังปรุงหรือพร้อมเสิร์ฟยกเลิกได้เฉพาะผู้ดูแลระบบ' };
      }
    }

    await db.withTransaction(async (connection) => {
      await orderData.updateOrderItem(
        orderItemId,
        {
          kitchen_status: 'cancelled',
          cancelled_at: new Date(),
          cancel_reason: cancelReason,
          cancelled_by_user_id: actor.id,
        },
        connection
      );

      if (orderItem.sent_to_kitchen_at) {
        await orderData.addKitchenLog(
          {
            orderItemId,
            fromStatus: orderItem.kitchen_status,
            toStatus: 'cancelled',
            actorUserId: actor.id,
          },
          connection
        );
      }

      await syncOrderState(orderId, connection);
      await orderData.addOrderLog(
        {
          orderId,
          action: 'cancel_item',
          description: `ยกเลิกรายการ ${orderItem.item_name_snapshot} โดย ${buildActorLabel(actor)} เหตุผล: ${cancelReason}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'ยกเลิกรายการสำเร็จ' };
  },
  updateDiscount: async (actor, orderId, body = {}) => {
    if (!isInternal(actor)) {
      return { ok: false, message: 'มีเพียงพนักงานภายในร้านที่แก้ส่วนลดได้' };
    }

    const order = await orderData.getOrderById(orderId);
    const orderCheck = validateEditableOrder(order, actor);
    if (!orderCheck.ok) return orderCheck;

    if (order.submitted_at && !isAdmin(actor)) {
      return { ok: false, message: 'ออเดอร์ที่ส่งครัวแล้วไม่สามารถแก้ส่วนลดได้' };
    }

    const discountType = DISCOUNT_TYPES.includes(body.discount_type) ? body.discount_type : 'fixed';
    const discountValue = Math.max(0, toNumber(body.discount_value));

    await db.withTransaction(async (connection) => {
      await orderData.updateOrder(
        orderId,
        {
          discount_type: discountType,
          discount_value: discountValue,
        },
        connection
      );

      await syncOrderState(orderId, connection);
      await orderData.addOrderLog(
        {
          orderId,
          action: 'update_discount',
          description: `ปรับส่วนลดออเดอร์เป็น ${discountValue} (${discountType}) โดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'อัปเดตส่วนลดสำเร็จ' };
  },
  submitToKitchen: async (actor, orderId) => {
    const order = await orderData.getOrderById(orderId);
    const orderCheck = validateEditableOrder(order, actor);
    if (!orderCheck.ok) return orderCheck;

    const items = await orderData.getOrderItems(orderId);
    const activeItems = items.filter((item) => item.kitchen_status !== 'cancelled');
    if (!activeItems.length) {
      return { ok: false, message: 'ไม่สามารถส่งเข้าครัวได้ เพราะยังไม่มีรายการอาหารที่ใช้งานอยู่' };
    }

    if (order.submitted_at && !isAdmin(actor)) {
      return { ok: false, message: 'ออเดอร์นี้ถูกส่งเข้าครัวแล้ว' };
    }

    await db.withTransaction(async (connection) => {
      for (const item of activeItems) {
        await orderData.updateOrderItem(
          item.id,
          {
            sent_to_kitchen_at: item.sent_to_kitchen_at || new Date(),
            kitchen_status: 'waiting',
          },
          connection
        );
      }

      await orderData.updateOrder(
        orderId,
        {
          submitted_at: order.submitted_at || new Date(),
          status: 'submitted',
        },
        connection
      );

      await syncOrderState(orderId, connection);
      await orderData.addOrderLog(
        {
          orderId,
          action: 'submit_kitchen',
          description: `ส่งออเดอร์เข้าครัวโดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'ส่งออเดอร์เข้าครัวแล้ว' };
  },
  recordPayment: async (actor, orderId, body = {}) => {
    if (!isInternal(actor) || !['admin', 'staff', 'cashier'].includes(actor.role)) {
      return { ok: false, message: 'ไม่มีสิทธิ์รับชำระเงิน' };
    }

    const order = await orderData.getOrderById(orderId);
    if (!order || !canAccessOrder(order, actor)) {
      return { ok: false, message: 'ไม่พบออเดอร์หรือไม่มีสิทธิ์เข้าถึง' };
    }

    if (order.payment_status === 'paid') {
      return { ok: false, message: 'ออเดอร์นี้ชำระเงินแล้ว' };
    }

    if (order.status === 'cancelled') {
      return { ok: false, message: 'ออเดอร์ที่ถูกยกเลิกไม่สามารถรับชำระเงินได้' };
    }

    const paymentMethod = String(body.payment_method || '').trim();
    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return { ok: false, message: 'กรุณาเลือกวิธีชำระเงิน' };
    }

    let amountReceived = roundMoney(body.amount_received);
    if (paymentMethod !== 'cash' && amountReceived <= 0) {
      amountReceived = roundMoney(order.net_total);
    }

    if (paymentMethod === 'cash' && amountReceived < order.net_total) {
      return { ok: false, message: 'จำนวนเงินที่รับต้องไม่น้อยกว่ายอดสุทธิ' };
    }

    const changeAmount = paymentMethod === 'cash' ? roundMoney(amountReceived - order.net_total) : 0;

    await db.withTransaction(async (connection) => {
      await orderData.insertPayment(
        {
          orderId,
          paymentMethod,
          amountReceived,
          changeAmount,
          status: 'paid',
          paidByUserId: actor.id,
          paidAt: new Date(),
        },
        connection
      );

      await orderData.updateOrder(
        orderId,
        {
          payment_status: 'paid',
          status: 'paid',
          paid_at: new Date(),
        },
        connection
      );

      await orderData.addOrderLog(
        {
          orderId,
          action: 'record_payment',
          description: `รับชำระเงิน ${paymentMethod} โดย ${buildActorLabel(actor)} ยอดรับ ${amountReceived}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'บันทึกการชำระเงินสำเร็จ' };
  },
  closeOrder: async (actor, orderId) => {
    if (!isInternal(actor) || !['admin', 'staff', 'cashier'].includes(actor.role)) {
      return { ok: false, message: 'ไม่มีสิทธิ์ปิดบิล' };
    }

    const order = await orderData.getOrderById(orderId);
    if (!order || !canAccessOrder(order, actor)) {
      return { ok: false, message: 'ไม่พบออเดอร์หรือไม่มีสิทธิ์เข้าถึง' };
    }

    if (order.status === 'closed') {
      return { ok: false, message: 'ออเดอร์นี้ปิดบิลแล้ว' };
    }

    if (order.payment_status !== 'paid') {
      return { ok: false, message: 'ต้องชำระเงินก่อนจึงจะปิดบิลได้' };
    }

    await db.withTransaction(async (connection) => {
      await orderData.updateOrder(
        orderId,
        {
          status: 'closed',
          closed_at: new Date(),
        },
        connection
      );

      await orderData.addOrderLog(
        {
          orderId,
          action: 'close_order',
          description: `ปิดบิลโดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
    });

    return { ok: true, message: 'ปิดบิลสำเร็จ' };
  },
};
