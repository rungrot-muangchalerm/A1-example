var loadOrdersDetail = function () {
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  };
  var ORDER_STATUS_LABELS = {
    open: 'เปิดออเดอร์',
    submitted: 'ส่งครัวแล้ว',
    preparing: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    paid: 'ชำระเงินแล้ว',
    closed: 'ปิดบิลแล้ว',
    cancelled: 'ยกเลิก',
  };
  var PAYMENT_STATUS_LABELS = {
    unpaid: 'ยังไม่ชำระ',
    paid: 'ชำระแล้ว',
  };
  var KITCHEN_STATUS_LABELS = {
    waiting: 'รอปรุง',
    cooking: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    cancelled: 'ยกเลิก',
  };
  var DISCOUNT_TYPES = ['fixed', 'percent'];
  var DISCOUNT_TYPE_LABELS = {
    fixed: 'จำนวนเงิน',
    percent: 'เปอร์เซ็นต์',
  };
  var PAYMENT_METHODS = ['cash', 'transfer', 'card'];
  var PAYMENT_METHOD_LABELS = {
    cash: 'เงินสด',
    transfer: 'โอนเงิน',
    card: 'บัตร',
  };
  var root = document.getElementById('orders-detail-root');
  if (!root) return;

  function formatMoney(value) {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value || 0));
  }

  function formatDateTime(value) {
    if (!value) return '-';
    return new Date(value).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function getOrderTypeLabel(value) {
    return ORDER_TYPE_LABELS[value] || value || '-';
  }

  function getOrderStatusLabel(value) {
    return ORDER_STATUS_LABELS[value] || value || '-';
  }

  function getPaymentStatusLabel(value) {
    return PAYMENT_STATUS_LABELS[value] || value || '-';
  }

  function getKitchenStatusLabel(value) {
    return KITCHEN_STATUS_LABELS[value] || value || '-';
  }

  function getDiscountTypeLabel(value) {
    return DISCOUNT_TYPE_LABELS[value] || value || '-';
  }

  function getPaymentMethodLabel(value) {
    return PAYMENT_METHOD_LABELS[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
  }

  function getPaymentBadgeClass(status) {
    return status === 'paid' ? 'text-bg-success' : 'text-bg-warning';
  }

  function getKitchenBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'cooking') return 'text-bg-warning';
    return 'text-bg-secondary';
  }

  var orderId = window.location.pathname.split('/').filter(Boolean).pop();
  if (!orderId) {
    var errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger';
    errorDiv.textContent = 'ไม่พบรหัสออเดอร์';
    root.textContent = '';
    root.appendChild(errorDiv);
    return;
  }

  function createLoadingHtml() {
    var div = document.createElement('div');
    div.className = 'd-flex justify-content-center py-5';
    div.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">กำลังโหลด...</span></div><p class="mt-3 text-muted">กำลังโหลดรายละเอียดออเดอร์...</p></div>';
    return div;
  }

  function createErrorHtml(message) {
    var div = document.createElement('div');
    div.className = 'alert alert-danger';
    div.textContent = message;
    return div;
  }

  root.textContent = '';
  root.appendChild(createLoadingHtml());

  fetch('/api/orders/' + encodeURIComponent(orderId), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      root.textContent = '';
      root.appendChild(createErrorHtml(data.result.message || 'โหลดรายละเอียดออเดอร์ไม่สำเร็จ'));
      return;
    }

    var resultData = data.result.data || {};
    var order = resultData.order || {};
    var items = resultData.items || [];
    var logs = resultData.logs || [];
    var menuItems = resultData.menuItems || [];
    var payment = resultData.payment || null;
    var currentUser = window.CURRENT_USER || {};
    var editable = order.status === 'open' && order.payment_status !== 'paid';
    var allowAfterSubmitCancel = ['admin', 'staff', 'cashier'].indexOf(currentUser.role) !== -1;
    var activeItems = items.filter(function (item) {
      return item.kitchen_status !== 'cancelled';
    });

    // Build main content
    root.textContent = '';

    var alertDiv = document.createElement('div');
    alertDiv.id = 'orders-detail-alert';
    alertDiv.className = 'mb-3';
    root.appendChild(alertDiv);

    var section = document.createElement('section');
    section.className = 'row g-4';

    // Left column
    var leftCol = document.createElement('div');
    leftCol.className = 'col-xl-8';

    // Order header card
    var headerCard = document.createElement('div');
    headerCard.className = 'card shadow-sm mb-4 border-start border-4 border-primary';
    headerCard.innerHTML = '<div class="card-body"><div class="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3"><div><h1 class="h3 fw-bold mb-1"></h1><p class="text-muted mb-0"><span class="me-2"></span> | <span class="ms-2"></span></p></div><div class="text-end"><div class="order-status"></div><div class="mt-1 payment-status"></div></div></div><div class="row g-3 mt-2"><div class="col-md-4"><span class="text-muted">โต๊ะ:</span> <strong class="table-display"></strong></div><div class="col-md-4"><span class="text-muted">ผู้ติดต่อ:</span> <strong class="contact-display"></strong></div><div class="col-md-4"><span class="text-muted">เบอร์โทร:</span> <strong class="phone-display"></strong></div></div></div>';
    headerCard.querySelector('h1').textContent = order.order_number || '-';
    headerCard.querySelector('.me-2').textContent = getOrderTypeLabel(order.order_type);
    headerCard.querySelector('.ms-2').textContent = formatDateTime(order.opened_at);

    var orderStatusBadge = document.createElement('span');
    orderStatusBadge.className = 'badge ' + getOrderBadgeClass(order.status);
    orderStatusBadge.textContent = getOrderStatusLabel(order.status);
    headerCard.querySelector('.order-status').appendChild(orderStatusBadge);

    var paymentStatusBadge = document.createElement('span');
    paymentStatusBadge.className = 'badge ' + getPaymentBadgeClass(order.payment_status);
    paymentStatusBadge.textContent = getPaymentStatusLabel(order.payment_status);
    headerCard.querySelector('.payment-status').appendChild(paymentStatusBadge);

    headerCard.querySelector('.table-display').textContent = order.table_number || '-';
    headerCard.querySelector('.contact-display').textContent = order.contact_name || order.customer_display_name || '-';
    headerCard.querySelector('.phone-display').textContent = order.contact_phone || '-';
    leftCol.appendChild(headerCard);

    // Add item form (if editable)
    if (editable) {
      var addItemCard = document.createElement('div');
      addItemCard.className = 'card shadow-sm mb-4';
      addItemCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">เพิ่มรายการอาหาร</h2><form id="orders-add-item-form" class="row g-3"><div class="col-md-5"><select class="form-select" name="menu_item_id" required></select></div><div class="col-md-2"><input class="form-control" type="number" name="quantity" min="1" value="1" required></div><div class="col-md-5"><input class="form-control" type="text" name="note" placeholder="หมายเหตุ เช่น ไม่เผ็ด"></div><div class="col-12 d-grid"><button class="btn btn-primary" type="submit">เพิ่มรายการ</button></div></form></div>';

      var menuSelect = addItemCard.querySelector('select');
      menuItems.forEach(function (item) {
        var option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.category_name + ' | ' + item.name + ' | ' + formatMoney(item.price);
        menuSelect.appendChild(option);
      });

      leftCol.appendChild(addItemCard);
    }

    // Items table
    var itemsCard = document.createElement('div');
    itemsCard.className = 'card shadow-sm mb-4';
    itemsCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">รายการอาหาร</h2><div class="table-responsive"><table class="table align-middle"><thead class="table-light"><tr><th>เมนู</th><th>สถานะ</th><th>จำนวน/ราคา</th><th>จัดการ</th></tr></thead><tbody></tbody></table></div></div>';

    var itemsTbody = itemsCard.querySelector('tbody');
    if (items.length) {
      items.forEach(function (item) {
        var canUpdate = item.kitchen_status !== 'cancelled' && !order.paid_at && (!order.submitted_at || currentUser.role === 'admin');
        var canCancel = item.kitchen_status !== 'cancelled' && (!order.submitted_at || allowAfterSubmitCancel);

        var tr = document.createElement('tr');

        var menuCell = document.createElement('td');
        menuCell.innerHTML = '<div class="fw-medium item-name"></div><div class="text-muted small item-note"></div>';
        menuCell.querySelector('.item-name').textContent = item.item_name_snapshot;
        menuCell.querySelector('.item-note').textContent = item.note || '-';
        if (item.cancel_reason) {
          var cancelDiv = document.createElement('div');
          cancelDiv.className = 'text-danger small';
          cancelDiv.textContent = 'เหตุผลที่ยกเลิก: ' + item.cancel_reason;
          menuCell.appendChild(cancelDiv);
        }
        tr.appendChild(menuCell);

        var statusCell = document.createElement('td');
        var statusBadge = document.createElement('span');
        statusBadge.className = 'badge ' + getKitchenBadgeClass(item.kitchen_status);
        statusBadge.textContent = getKitchenStatusLabel(item.kitchen_status);
        statusCell.appendChild(statusBadge);
        tr.appendChild(statusCell);

        var priceCell = document.createElement('td');
        priceCell.innerHTML = '<div class="item-qty-price"></div><div class="text-muted small item-total"></div>';
        priceCell.querySelector('.item-qty-price').textContent = item.quantity + ' x ' + formatMoney(item.unit_price_snapshot);
        priceCell.querySelector('.item-total').textContent = 'รวม ' + formatMoney(item.line_total);
        tr.appendChild(priceCell);

        var actionCell = document.createElement('td');
        actionCell.style.minWidth = '300px';

        if (canUpdate) {
          var updateForm = document.createElement('form');
          updateForm.className = 'row g-2 mb-2 js-order-item-update-form';
          updateForm.setAttribute('data-item-id', item.id);
          updateForm.innerHTML = '<div class="col-md-3"><input class="form-control form-control-sm" type="number" name="quantity" min="1" required></div><div class="col-md-9"><input class="form-control form-control-sm" type="text" name="note" placeholder="หมายเหตุ"></div><div class="col-12"><button class="btn btn-sm btn-primary" type="submit">อัปเดตรายการ</button></div>';
          updateForm.querySelector('input[name="quantity"]').value = item.quantity;
          updateForm.querySelector('input[name="note"]').value = item.note || '';
          actionCell.appendChild(updateForm);
        }

        if (canCancel) {
          var cancelForm = document.createElement('form');
          cancelForm.className = 'row g-2 js-order-item-cancel-form';
          cancelForm.setAttribute('data-item-id', item.id);
          cancelForm.innerHTML = '<div class="col-12"><input class="form-control form-control-sm" type="text" name="cancel_reason" placeholder="เหตุผลการยกเลิก" required></div><div class="col-12"><button class="btn btn-sm btn-outline-danger" type="submit">ยกเลิกรายการ</button></div>';
          actionCell.appendChild(cancelForm);
        }

        tr.appendChild(actionCell);
        itemsTbody.appendChild(tr);
      });
    } else {
      var emptyTr = document.createElement('tr');
      emptyTr.innerHTML = '<td colspan="4" class="text-center text-secondary py-4">ยังไม่มีรายการอาหารในออเดอร์นี้</td>';
      itemsTbody.appendChild(emptyTr);
    }
    leftCol.appendChild(itemsCard);

    // Logs
    var logsCard = document.createElement('div');
    logsCard.className = 'card shadow-sm';
    logsCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">ประวัติการทำรายการ</h2><ul class="list-group list-group-flush"></ul></div>';

    var logsUl = logsCard.querySelector('ul');
    if (logs.length) {
      logs.forEach(function (log) {
        var li = document.createElement('li');
        li.className = 'list-group-item px-0';
        li.innerHTML = '<div class="fw-medium log-action"></div><div class="log-desc"></div><div class="text-muted small log-time"></div>';
        li.querySelector('.log-action').textContent = log.action;
        li.querySelector('.log-desc').textContent = log.description || '-';
        li.querySelector('.log-time').textContent = formatDateTime(log.created_at) + (log.actor_display_name ? ' | ' + log.actor_display_name : '');
        logsUl.appendChild(li);
      });
    } else {
      var emptyLi = document.createElement('li');
      emptyLi.className = 'list-group-item px-0 text-secondary';
      emptyLi.textContent = 'ยังไม่มีประวัติการทำรายการ';
      logsUl.appendChild(emptyLi);
    }
    leftCol.appendChild(logsCard);

    section.appendChild(leftCol);

    // Right column
    var rightCol = document.createElement('div');
    rightCol.className = 'col-xl-4';

    // Summary card
    var summaryCard = document.createElement('div');
    summaryCard.className = 'card shadow-sm mb-4';
    summaryCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">สรุปราคา</h2><div class="summary-content"></div></div>';

    var summaryContent = summaryCard.querySelector('.summary-content');

    // Discount form (if editable)
    if (editable) {
      var discountForm = document.createElement('form');
      discountForm.id = 'orders-discount-form';
      discountForm.className = 'row g-2 mb-3';
      discountForm.innerHTML = '<div class="col-6"><select class="form-select" name="discount_type"></select></div><div class="col-6"><input class="form-control" type="number" step="0.01" min="0" name="discount_value"></div><div class="col-12 d-grid"><button class="btn btn-outline-primary" type="submit">อัปเดตส่วนลด</button></div>';

      var discountTypeSelect = discountForm.querySelector('select');
      DISCOUNT_TYPES.forEach(function (type) {
        var option = document.createElement('option');
        option.value = type;
        option.textContent = getDiscountTypeLabel(type);
        if (order.discount_type === type) option.selected = true;
        discountTypeSelect.appendChild(option);
      });
      discountForm.querySelector('input[name="discount_value"]').value = order.discount_value || 0;
      summaryContent.appendChild(discountForm);
    }

    summaryContent.innerHTML += '<div class="d-flex justify-content-between mb-2"><span>Subtotal</span><strong class="subtotal"></strong></div><div class="d-flex justify-content-between mb-2"><span>Discount</span><strong class="discount"></strong></div><div class="d-flex justify-content-between mb-2"><span>Service</span><strong class="service"></strong></div><div class="d-flex justify-content-between mb-2"><span>VAT</span><strong class="vat"></strong></div><hr><div class="d-flex justify-content-between h5 mb-0"><span>Net Total</span><strong class="net-total"></strong></div>';
    summaryContent.querySelector('.subtotal').textContent = formatMoney(order.subtotal);
    summaryContent.querySelector('.discount').textContent = formatMoney(order.discount_amount);
    summaryContent.querySelector('.service').textContent = formatMoney(order.service_amount);
    summaryContent.querySelector('.vat').textContent = formatMoney(order.vat_amount);
    summaryContent.querySelector('.net-total').textContent = formatMoney(order.net_total);

    rightCol.appendChild(summaryCard);

    // Submit to kitchen button (if editable and has items)
    if (editable && activeItems.length) {
      var submitDiv = document.createElement('div');
      submitDiv.className = 'd-grid mb-4';
      submitDiv.innerHTML = '<button class="btn btn-warning btn-lg" type="button" id="orders-submit-kitchen-button">ส่งเข้าครัว</button>';
      rightCol.appendChild(submitDiv);
    }

    // Payment form (if not paid and not cancelled)
    if (order.payment_status !== 'paid' && order.status !== 'cancelled') {
      var paymentCard = document.createElement('div');
      paymentCard.className = 'card shadow-sm mb-4';
      paymentCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">รับชำระเงิน</h2><form id="orders-payment-form" class="row g-3"><div class="col-12"><select class="form-select" name="payment_method" required></select></div><div class="col-12"><input class="form-control" type="number" step="0.01" min="0" name="amount_received" required></div><div class="col-12 d-grid"><button class="btn btn-success" type="submit">บันทึกการชำระเงิน</button></div></form></div>';

      var paymentSelect = paymentCard.querySelector('select');
      PAYMENT_METHODS.forEach(function (method) {
        var option = document.createElement('option');
        option.value = method;
        option.textContent = getPaymentMethodLabel(method);
        paymentSelect.appendChild(option);
      });
      paymentCard.querySelector('input[name="amount_received"]').value = order.net_total;
      rightCol.appendChild(paymentCard);
    }

    // Payment info (if payment exists)
    if (payment) {
      var paymentInfoCard = document.createElement('div');
      paymentInfoCard.className = 'card shadow-sm mb-4';
      paymentInfoCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">ข้อมูลการชำระเงิน</h2><div class="d-flex justify-content-between mb-2"><span>วิธีชำระ</span><strong class="payment-method"></strong></div><div class="d-flex justify-content-between mb-2"><span>จำนวนรับ</span><strong class="payment-amount"></strong></div><div class="d-flex justify-content-between mb-2"><span>เงินทอน</span><strong class="payment-change"></strong></div><div class="text-muted small payment-time"></div></div>';
      paymentInfoCard.querySelector('.payment-method').textContent = getPaymentMethodLabel(payment.payment_method);
      paymentInfoCard.querySelector('.payment-amount').textContent = formatMoney(payment.amount_received);
      paymentInfoCard.querySelector('.payment-change').textContent = formatMoney(payment.change_amount);
      paymentInfoCard.querySelector('.payment-time').textContent = 'รับชำระเมื่อ ' + formatDateTime(payment.paid_at);
      rightCol.appendChild(paymentInfoCard);
    }

    // Close button (if paid and not closed)
    if (order.payment_status === 'paid' && order.status !== 'closed') {
      var closeDiv = document.createElement('div');
      closeDiv.className = 'd-grid';
      closeDiv.innerHTML = '<button class="btn btn-dark btn-lg" type="button" id="orders-close-button">ปิดบิล</button>';
      rightCol.appendChild(closeDiv);
    }

    section.appendChild(rightCol);
    root.appendChild(section);

    // Event listeners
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
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.getAttribute('data-item-id')) + '/update', payload, 'แก้ไขรายการอาหารสำเร็จ');
        return;
      }

      if (form.classList.contains('js-order-item-cancel-form')) {
        event.preventDefault();
        var payload = Object.fromEntries(new FormData(form).entries());
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.getAttribute('data-item-id')) + '/cancel', payload, 'ยกเลิกรายการสำเร็จ');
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
          alertDiv.textContent = saveResult.message || fallbackMessage;
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'btn-close';
          closeBtn.setAttribute('data-bs-dismiss', 'alert');
          alertDiv.appendChild(closeBtn);
          document.getElementById('orders-detail-alert').appendChild(alertDiv);
          return;
        }

        window.location.href = '/orders/' + encodeURIComponent(orderId) + '?success=' + encodeURIComponent(saveResult.message || fallbackMessage);
      });
    }
  });
};
loadOrdersDetail();
