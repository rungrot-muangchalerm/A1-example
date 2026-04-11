var loadCustomerOrderDetail = function() {
  var shell = window.AppShell;
  var root = document.getElementById('customer-order-detail-root');
  if (!root) return;

  var orderId = window.location.pathname.split('/').filter(Boolean).pop();
  if (!orderId) {
    shell.showInlineAlert(root, 'danger', 'ไม่พบรหัสออเดอร์');
    return;
  }

  shell.setHtml(root, shell.createLoadingCard('กำลังโหลดรายละเอียดออเดอร์...'));

  fetch('/api/orders/' + encodeURIComponent(orderId), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      shell.showInlineAlert(root, 'danger', data.result.message || 'โหลดรายละเอียดออเดอร์ไม่สำเร็จ');
      return;
    }

    var resultData = data.result.data || {};
    var order = resultData.order || {};
    var items = resultData.items || [];
    var menuItems = resultData.menuItems || [];
    var logs = resultData.logs || [];
    var currentUser = shell.context.currentUser || {};
    var editable = order.status === 'open' && order.payment_status !== 'paid';
    var activeItems = items.filter(function (item) {
      return item.kitchen_status !== 'cancelled';
    });

    shell.setHtml(root, `
      <div id="customer-order-detail-alert" class="mb-3"></div>
      <section class="row g-4">
        <div class="col-xl-8">
          <div class="card form-card mb-4">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                <div>
                  <h1 class="h3 fw-bold mb-1">${shell.escapeHtml(order.order_number || '-')}</h1>
                  <p class="muted-note mb-0">${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))} | ${shell.formatDateTime(order.opened_at)}</p>
                </div>
                <div>
                  <span class="badge ${shell.getOrderBadgeClass(order.status)}">${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}</span>
                </div>
              </div>
              <div class="row g-3">
                <div class="col-md-6"><strong>ผู้ติดต่อ:</strong> ${shell.escapeHtml(order.contact_name || currentUser.display_name || '-')}</div>
                <div class="col-md-6"><strong>เบอร์โทร:</strong> ${shell.escapeHtml(order.contact_phone || '-')}</div>
              </div>
            </div>
          </div>

          ${editable ? `
            <div class="card form-card mb-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">เพิ่มรายการอาหาร</h2>
                <form id="customer-order-add-item-form" class="row g-3">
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
                    <input class="form-control" type="text" name="note" placeholder="หมายเหตุ เช่น ไม่ใส่ผัก">
                  </div>
                  <div class="col-12 d-grid">
                    <button class="btn btn-primary" type="submit">เพิ่มรายการ</button>
                  </div>
                </form>
              </div>
            </div>
          ` : ''}

          <div class="card form-card">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">รายการอาหารในออเดอร์</h2>
              <div class="table-responsive">
                <table class="table align-middle">
                  <thead>
                    <tr>
                      <th>เมนู</th>
                      <th>สถานะ</th>
                      <th>จำนวน/ราคา</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${items.length ? items.map(function (item) {
                      return `
                        <tr>
                          <td>
                            <div class="fw-semibold">${shell.escapeHtml(item.item_name_snapshot)}</div>
                            <div class="muted-note">${shell.escapeHtml(item.note || '-')}</div>
                            ${item.cancel_reason ? `<div class="text-danger small">เหตุผลที่ยกเลิก: ${shell.escapeHtml(item.cancel_reason)}</div>` : ''}
                          </td>
                          <td><span class="badge ${shell.getKitchenBadgeClass(item.kitchen_status)}">${shell.escapeHtml(shell.getLabel('kitchenStatusLabels', item.kitchen_status))}</span></td>
                          <td>${shell.escapeHtml(item.quantity)} x ${shell.formatMoney(item.unit_price_snapshot)}<div class="muted-note">รวม ${shell.formatMoney(item.line_total)}</div></td>
                          <td style="min-width: 280px;">
                            ${editable && item.kitchen_status !== 'cancelled' ? `
                              <form class="row g-2 mb-2 js-customer-item-update-form" data-item-id="${item.id}">
                                <div class="col-md-3">
                                  <input class="form-control form-control-sm" type="number" name="quantity" min="1" value="${shell.escapeHtml(item.quantity)}" required>
                                </div>
                                <div class="col-md-9">
                                  <input class="form-control form-control-sm" type="text" name="note" value="${shell.escapeHtml(item.note || '')}">
                                </div>
                                <div class="col-12">
                                  <button class="btn btn-sm btn-primary" type="submit">อัปเดต</button>
                                </div>
                              </form>
                              <form class="row g-2 js-customer-item-cancel-form" data-item-id="${item.id}">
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
        </div>

        <div class="col-xl-4">
          <div class="card form-card mb-4">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">สรุปราคา</h2>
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
              <button class="btn btn-warning btn-lg" type="button" id="customer-submit-order-button">ยืนยันและส่งเข้าครัว</button>
            </div>
          ` : ''}

          <div class="card form-card">
            <div class="card-body">
              <h2 class="h5 fw-bold mb-3">ประวัติการทำรายการ</h2>
              <ul class="list-group list-group-flush">
                ${logs.length ? logs.map(function (log) {
                  return `
                    <li class="list-group-item px-0">
                      <div class="fw-semibold">${shell.escapeHtml(log.action)}</div>
                      <div>${shell.escapeHtml(log.description || '-')}</div>
                      <div class="muted-note">${shell.formatDateTime(log.created_at)}</div>
                    </li>
                  `;
                }).join('') : '<li class="list-group-item px-0 text-secondary">ยังไม่มีประวัติการทำรายการ</li>'}
              </ul>
            </div>
          </div>
        </div>
      </section>
    `);

    root.addEventListener('submit', function (event) {
      var form = event.target;
      if (form.id === 'customer-order-add-item-form') {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items', Object.fromEntries(new FormData(form).entries()), 'เพิ่มรายการอาหารสำเร็จ');
        return;
      }

      if (form.classList.contains('js-customer-item-update-form')) {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.dataset.itemId) + '/update', Object.fromEntries(new FormData(form).entries()), 'อัปเดตรายการสำเร็จ');
        return;
      }

      if (form.classList.contains('js-customer-item-cancel-form')) {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.dataset.itemId) + '/cancel', Object.fromEntries(new FormData(form).entries()), 'ยกเลิกรายการสำเร็จ');
      }
    });

    root.addEventListener('click', function (event) {
      var submitOrderButton = event.target.closest('#customer-submit-order-button');
      if (!submitOrderButton) return;
      submitJson('/api/orders/' + encodeURIComponent(orderId) + '/submit', {}, 'ส่งออเดอร์เข้าครัวแล้ว');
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
          shell.showInlineAlert('#customer-order-detail-alert', 'danger', saveResult.message || fallbackMessage);
          return;
        }

        window.location.href = '/customer/orders/' + encodeURIComponent(orderId) + '?success=' + encodeURIComponent(saveResult.message || fallbackMessage);
      });
    }
  });
};
loadCustomerOrderDetail();
