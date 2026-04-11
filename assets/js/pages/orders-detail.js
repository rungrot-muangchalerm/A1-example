var loadOrdersDetail = function() {
  var shell = window.AppShell;
  var root = document.getElementById('orders-detail-root');
  if (!root) return;

  var orderId = window.location.pathname.split('/').filter(Boolean).pop();
  if (!orderId) {
    shell.setHtml(root, '<div class="alert alert-danger">ไม่พบรหัสออเดอร์</div>');
    return;
  }

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดรายละเอียดออเดอร์...</p>
      </div>
    </div>
  `);

  fetch('/api/orders/' + encodeURIComponent(orderId), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(data.result.message || 'โหลดรายละเอียดออเดอร์ไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var resultData = data.result.data || {};
    var order = resultData.order || {};
    var items = resultData.items || [];
    var logs = resultData.logs || [];
    var menuItems = resultData.menuItems || [];
    var payment = resultData.payment || null;
    var currentUser = shell.context.currentUser || {};
    var editable = order.status === 'open' && order.payment_status !== 'paid';
    var allowAfterSubmitCancel = ['admin', 'staff', 'cashier'].includes(currentUser.role);
    var activeItems = items.filter(function (item) {
      return item.kitchen_status !== 'cancelled';
    });

    shell.setHtml(root, `
      <div id="orders-detail-alert" class="mb-3"></div>
      <section class="row g-4">
        <div class="col-xl-8">
          <div class="card shadow-sm mb-4 border-start border-4 border-primary">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
                <div>
                  <h1 class="h3 fw-bold mb-1">${shell.escapeHtml(order.order_number || '-')}</h1>
                  <p class="text-muted mb-0">
                    <span class="me-2">${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))}</span> | 
                    <span class="ms-2">${shell.formatDateTime(order.opened_at)}</span>
                  </p>
                </div>
                <div class="text-end">
                  <div><span class="badge ${shell.getOrderBadgeClass(order.status)}">${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}</span></div>
                  <div class="mt-1"><span class="badge ${shell.getPaymentBadgeClass(order.payment_status)}">${shell.escapeHtml(shell.getLabel('paymentStatusLabels', order.payment_status))}</span></div>
                </div>
              </div>
              <div class="row g-3 mt-2">
                <div class="col-md-4"><span class="text-muted">โต๊ะ:</span> <strong>${order.table_number ? shell.escapeHtml(order.table_number) : '-'}</strong></div>
                <div class="col-md-4"><span class="text-muted">ผู้ติดต่อ:</span> <strong>${shell.escapeHtml(order.contact_name || order.customer_display_name || '-')}</strong></div>
                <div class="col-md-4"><span class="text-muted">เบอร์โทร:</span> <strong>${shell.escapeHtml(order.contact_phone || '-')}</strong></div>
              </div>
            </div>
          </div>

          ${editable ? `
            <div class="card shadow-sm mb-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">เพิ่มรายการอาหาร</h2>
                <form id="orders-add-item-form" class="row g-3">
                  <div class="col-md-5">
                    <select class="form-select" name="menu_item_id" required>
                      ${menuItems.map(function (item) {
                        return `<option value="${item.id}">${shell.escapeHtml(item.category_name)} | ${shell.escapeHtml(item.name)} | ${shell.formatMoney(item.price)}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  <div class="col-md-2">
                    <input class="form-control" type="number" name="quantity" min="1" value="1" required>
                  </div>
                  <div class="col-md-5">
                    <input class="form-control" type="text" name="note" placeholder="หมายเหตุ เช่น ไม่เผ็ด">
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-primary" type="submit">เพิ่มรายการ</button>
                  </div>
                </form>
              </div>
            </div>
          ` : ''}

          <div class="card shadow-sm mb-4">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">รายการอาหาร</h2>
              <div class="table-responsive">
                <table class="table align-middle">
                  <thead class="table-light">
                    <tr>
                      <th>เมนู</th>
                      <th>สถานะ</th>
                      <th>จำนวน/ราคา</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${items.length ? items.map(function (item) {
                      var canUpdate = item.kitchen_status !== 'cancelled' && !order.paid_at && (!order.submitted_at || currentUser.role === 'admin');
                      var canCancel = item.kitchen_status !== 'cancelled' && (!order.submitted_at || allowAfterSubmitCancel);
                      return `
                        <tr>
                          <td>
                            <div class="fw-medium">${shell.escapeHtml(item.item_name_snapshot)}</div>
                            <div class="text-muted small">${shell.escapeHtml(item.note || '-')}</div>
                            ${item.cancel_reason ? `<div class="text-danger small">เหตุผลที่ยกเลิก: ${shell.escapeHtml(item.cancel_reason)}</div>` : ''}
                          </td>
                          <td><span class="badge ${shell.getKitchenBadgeClass(item.kitchen_status)}">${shell.escapeHtml(shell.getLabel('kitchenStatusLabels', item.kitchen_status))}</span></td>
                          <td>
                            <div>${shell.escapeHtml(item.quantity)} x ${shell.formatMoney(item.unit_price_snapshot)}</div>
                            <div class="text-muted small">รวม ${shell.formatMoney(item.line_total)}</div>
                          </td>
                          <td style="min-width: 300px;">
                            ${canUpdate ? `
                              <form class="row g-2 mb-2 js-order-item-update-form" data-item-id="${item.id}">
                                <div class="col-md-3">
                                  <input class="form-control form-control-sm" type="number" name="quantity" min="1" value="${shell.escapeHtml(item.quantity)}" required>
                                </div>
                                <div class="col-md-9">
                                  <input class="form-control form-control-sm" type="text" name="note" value="${shell.escapeHtml(item.note || '')}" placeholder="หมายเหตุ">
                                </div>
                                <div class="col-12">
                                  <button class="btn btn-sm btn-primary" type="submit">อัปเดตรายการ</button>
                                </div>
                              </form>
                            ` : ''}
                            ${canCancel ? `
                              <form class="row g-2 js-order-item-cancel-form" data-item-id="${item.id}">
                                <div class="col-12">
                                  <input class="form-control form-control-sm" type="text" name="cancel_reason" placeholder="เหตุผลการยกเลิก" required>
                                </div>
                                <div class="col-12">
                                  <button class="btn btn-sm btn-outline-danger" type="submit">ยกเลิกรายการ</button>
                                </div>
                              </form>
                            ` : ''}
                          </td>
                        </tr>
                      `;
                    }).join('') : `
                      <tr>
                        <td colspan="4" class="text-center text-secondary py-4">ยังไม่มีรายการอาหารในออเดอร์นี้</td>
                      </tr>
                    `}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="card shadow-sm">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">ประวัติการทำรายการ</h2>
              <ul class="list-group list-group-flush">
                ${logs.length ? logs.map(function (log) {
                  return `
                    <li class="list-group-item px-0">
                      <div class="fw-medium">${shell.escapeHtml(log.action)}</div>
                      <div>${shell.escapeHtml(log.description || '-')}</div>
                      <div class="text-muted small">${shell.formatDateTime(log.created_at)}${log.actor_display_name ? ' | ' + shell.escapeHtml(log.actor_display_name) : ''}</div>
                    </li>
                  `;
                }).join('') : '<li class="list-group-item px-0 text-secondary">ยังไม่มีประวัติการทำรายการ</li>'}
              </ul>
            </div>
          </div>
        </div>

        <div class="col-xl-4">
          <div class="card shadow-sm mb-4">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">สรุปราคา</h2>
              ${editable ? `
                <form id="orders-discount-form" class="row g-2 mb-3">
                  <div class="col-6">
                    <select class="form-select" name="discount_type">
                      ${(shell.appConfig.discountTypes || []).map(function (type) {
                        return `<option value="${type}" ${order.discount_type === type ? 'selected' : ''}>${shell.escapeHtml(shell.getLabel('discountTypeLabels', type))}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  <div class="col-6">
                    <input class="form-control" type="number" step="0.01" min="0" name="discount_value" value="${shell.escapeHtml(order.discount_value || 0)}">
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-outline-primary" type="submit">อัปเดตส่วนลด</button>
                  </div>
                </form>
              ` : ''}
              <div class="d-flex justify-content-between mb-2"><span>Subtotal</span><strong>${shell.formatMoney(order.subtotal)}</strong></div>
              <div class="d-flex justify-content-between mb-2"><span>Discount</span><strong>${shell.formatMoney(order.discount_amount)}</strong></div>
              <div class="d-flex justify-content-between mb-2"><span>Service</span><strong>${shell.formatMoney(order.service_amount)}</strong></div>
              <div class="d-flex justify-content-between mb-2"><span>VAT</span><strong>${shell.formatMoney(order.vat_amount)}</strong></div>
              <hr>
              <div class="d-flex justify-content-between h5 mb-0"><span>Net Total</span><strong>${shell.formatMoney(order.net_total)}</strong></div>
            </div>
          </div>

          ${editable && activeItems.length ? `
            <div class="d-grid mb-4">
              <button class="btn btn-warning btn-lg" type="button" id="orders-submit-kitchen-button">ส่งเข้าครัว</button>
            </div>
          ` : ''}

          ${order.payment_status !== 'paid' && order.status !== 'cancelled' ? `
            <div class="card shadow-sm mb-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">รับชำระเงิน</h2>
                <form id="orders-payment-form" class="row g-3">
                  <div class="col-12">
                    <select class="form-select" name="payment_method" required>
                      ${(shell.appConfig.paymentMethods || []).map(function (method) {
                        return `<option value="${method}">${shell.escapeHtml(shell.getLabel('paymentMethodLabels', method))}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  <div class="col-12">
                    <input class="form-control" type="number" step="0.01" min="0" name="amount_received" value="${shell.escapeHtml(order.net_total)}" required>
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-success" type="submit">บันทึกการชำระเงิน</button>
                  </div>
                </form>
              </div>
            </div>
          ` : ''}

          ${payment ? `
            <div class="card shadow-sm mb-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">ข้อมูลการชำระเงิน</h2>
                <div class="d-flex justify-content-between mb-2"><span>วิธีชำระ</span><strong>${shell.escapeHtml(shell.getLabel('paymentMethodLabels', payment.payment_method))}</strong></div>
                <div class="d-flex justify-content-between mb-2"><span>จำนวนรับ</span><strong>${shell.formatMoney(payment.amount_received)}</strong></div>
                <div class="d-flex justify-content-between mb-2"><span>เงินทอน</span><strong>${shell.formatMoney(payment.change_amount)}</strong></div>
                <div class="text-muted small">รับชำระเมื่อ ${shell.formatDateTime(payment.paid_at)}</div>
              </div>
            </div>
          ` : ''}

          ${order.payment_status === 'paid' && order.status !== 'closed' ? `
            <div class="d-grid">
              <button class="btn btn-dark btn-lg" type="button" id="orders-close-button">ปิดบิล</button>
            </div>
          ` : ''}
        </div>
      </section>
    `);

    root.addEventListener('submit', function (event) {
      var form = event.target;
      if (form.id === 'orders-add-item-form') {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items', payload, 'เพิ่มรายการอาหารสำเร็จ');
        return;
      }

      if (form.classList.contains('js-order-item-update-form')) {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.dataset.itemId) + '/update', payload, 'แก้ไขรายการอาหารสำเร็จ');
        return;
      }

      if (form.classList.contains('js-order-item-cancel-form')) {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.dataset.itemId) + '/cancel', payload, 'ยกเลิกรายการสำเร็จ');
        return;
      }

      if (form.id === 'orders-discount-form') {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/discount', payload, 'อัปเดตส่วนลดสำเร็จ');
        return;
      }

      if (form.id === 'orders-payment-form') {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/pay', payload, 'บันทึกการชำระเงินสำเร็จ');
      }
    });

    root.addEventListener('click', function (event) {
      var submitKitchenButton = event.target.closest('#orders-submit-kitchen-button');
      if (submitKitchenButton) {
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/submit', {}, 'ส่งออเดอร์เข้าครัวแล้ว');
        return;
      }

      var closeButton = event.target.closest('#orders-close-button');
      if (closeButton) {
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/close', {}, 'ปิดบิลสำเร็จ');
      }
    });

    function submitJson(url, payload, fallbackMessage) {
      fetch(url, {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
        if (!saveResult.ok) {
          var alertDiv = document.createElement('div');
          alertDiv.className = 'alert alert-danger alert-dismissible fade show';
          alertDiv.innerHTML = `${shell.escapeHtml(saveResult.message || fallbackMessage)} <button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
          document.getElementById('orders-detail-alert').appendChild(alertDiv);
          return;
        }

        window.location.href = '/orders/' + encodeURIComponent(orderId) + '?success=' + encodeURIComponent(saveResult.message || fallbackMessage);
      });
    }
  });
};
loadOrdersDetail();
