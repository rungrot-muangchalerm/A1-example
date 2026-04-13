const db = require('../model/base.model');
const orderData = require('../model/order.model');
const orderService = require('./order.service');

const KITCHEN_STATUSES = ['waiting', 'cooking', 'ready', 'served', 'cancelled'];

function buildActorLabel(actor) {
  return actor?.display_name || actor?.username || 'system';
}

const allowedTransitions = {
  waiting: ['cooking', 'ready', 'cancelled'],
  cooking: ['ready', 'cancelled'],
  ready: ['served', 'cancelled'],
  served: [],
  cancelled: [],
};

module.exports = {
  getQueueData: async () => {
    const items = await orderData.listKitchenQueue();
    return { ok: true, data: { items } };
  },
  updateItemStatus: async (actor, orderItemId, nextStatus) => {
    if (!['admin', 'kitchen'].includes(actor?.role)) {
      return { ok: false, message: 'ไม่มีสิทธิ์อัปเดตสถานะครัว' };
    }

    if (!KITCHEN_STATUSES.includes(nextStatus)) {
      return { ok: false, message: 'สถานะที่เลือกไม่ถูกต้อง' };
    }

    const orderItem = await orderData.getOrderItemById(orderItemId);
    if (!orderItem) {
      return { ok: false, message: 'ไม่พบรายการอาหารที่ต้องการอัปเดต' };
    }

    if (actor.role === 'kitchen' && nextStatus === 'cancelled') {
      return { ok: false, message: 'รายการยกเลิกได้เฉพาะผู้ดูแลระบบ' };
    }

    if (!allowedTransitions[orderItem.kitchen_status]?.includes(nextStatus)) {
      return { ok: false, message: 'ไม่สามารถเปลี่ยนสถานะตามลำดับนี้ได้' };
    }

    await db.withTransaction(async (connection) => {
      const payload = {
        kitchen_status: nextStatus,
      };

      if (nextStatus === 'cooking') payload.cooking_started_at = new Date();
      if (nextStatus === 'ready') payload.ready_at = new Date();
      if (nextStatus === 'served') payload.served_at = new Date();
      if (nextStatus === 'cancelled') payload.cancelled_at = new Date();

      await orderData.updateOrderItem(orderItemId, payload, connection);
      await orderData.addKitchenLog(
        {
          orderItemId,
          fromStatus: orderItem.kitchen_status,
          toStatus: nextStatus,
          actorUserId: actor.id,
        },
        connection
      );
      await orderData.addOrderLog(
        {
          orderId: orderItem.order_id,
          action: 'kitchen_update',
          description: `เปลี่ยนสถานะ ${orderItem.item_name_snapshot} จาก ${orderItem.kitchen_status} เป็น ${nextStatus} โดย ${buildActorLabel(actor)}`,
          actorUserId: actor.id,
        },
        connection
      );
      await orderService.syncOrderState(orderItem.order_id, connection);
    });

    return { ok: true, message: 'อัปเดตสถานะครัวสำเร็จ' };
  },
};
