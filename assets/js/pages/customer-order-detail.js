var loadCustomerOrderDetail = function () {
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
  var KITCHEN_STATUS_LABELS = {
    waiting: 'รอปรุง',
    cooking: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    cancelled: 'ยกเลิก',
  };
  var root = document.getElementById('customer-order-detail-root');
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

  function getKitchenStatusLabel(value) {
    return KITCHEN_STATUS_LABELS[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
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
    root.textContent = '';
    var alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger';
    alertDiv.textContent = 'ไม่พบรหัสออเดอร์';
    root.appendChild(alertDiv);
    return;
  }

  root.textContent = '';
  var loadingDiv = document.createElement('div');
  loadingDiv.className = 'card form-card';
  loadingDiv.innerHTML = '<div class="card-body py-5 text-center text-secondary">กำลังโหลดรายละเอียดออเดอร์...</div>';
  root.appendChild(loadingDiv);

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
      var alertDiv = document.createElement('div');
      alertDiv.className = 'alert alert-danger';
      alertDiv.textContent = data.result.message || 'โหลดรายละเอียดออเดอร์ไม่สำเร็จ';
      root.appendChild(alertDiv);
      return;
    }

    var resultData = data.result.data || {};
    var order = resultData.order || {};
    var items = resultData.items || [];
    var menuItems = resultData.menuItems || [];
    var logs = resultData.logs || [];
    var currentUser = window.CURRENT_USER || {};
    var editable = order.status === 'open' && order.payment_status !== 'paid';
    var activeItems = items.filter(function (item) {
      return item.kitchen_status !== 'cancelled';
    });

    root.textContent = '';

    var alertDiv = document.createElement('div');
    alertDiv.id = 'customer-order-detail-alert';
    alertDiv.className = 'mb-3';
    root.appendChild(alertDiv);

    var section = document.createElement('section');
    section.className = 'row g-4';

    // Left column
    var leftCol = document.createElement('div');
    leftCol.className = 'col-xl-8';

    // Order header
    var headerCard = document.createElement('div');
    headerCard.className = 'card form-card mb-4';
    headerCard.innerHTML = '<div class="card-body"><div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3"><div><h1 class="h3 fw-bold mb-1 order-number"></h1><p class="muted-note mb-0 order-meta"></p></div><div class="order-status"></div></div><div class="row g-3"><div class="col-md-6"><strong>ผู้ติดต่อ:</strong> <span class="contact-name"></span></div><div class="col-md-6"><strong>เบอร์โทร:</strong> <span class="contact-phone"></span></div></div></div>';
    headerCard.querySelector('.order-number').textContent = order.order_number || '-';
    headerCard.querySelector('.order-meta').textContent = getOrderTypeLabel(order.order_type) + ' | ' + formatDateTime(order.opened_at);

    var statusBadge = document.createElement('span');
    statusBadge.className = 'badge ' + getOrderBadgeClass(order.status);
    statusBadge.textContent = getOrderStatusLabel(order.status);
    headerCard.querySelector('.order-status').appendChild(statusBadge);

    headerCard.querySelector('.contact-name').textContent = order.contact_name || currentUser.display_name || '-';
    headerCard.querySelector('.contact-phone').textContent = order.contact_phone || '-';
    leftCol.appendChild(headerCard);

    // Add item form (if editable)
    if (editable) {
      var addItemCard = document.createElement('div');
      addItemCard.className = 'card form-card mb-4';
      addItemCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">เพิ่มรายการอาหาร</h2><form id="customer-order-add-item-form" class="row g-3"><div class="col-md-5"><select class="form-select" name="menu_item_id" required></select></div><div class="col-md-2"><input class="form-control" type="number" name="quantity" min="1" value="1" required></div><div class="col-md-5"><input class="form-control" type="text" name="note" placeholder="หมายเหตุ เช่น ไม่ใส่ผัก"></div><div class="col-12 d-grid"><button class="btn btn-primary" type="submit">เพิ่มรายการ</button></div></form></div>';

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
    itemsCard.className = 'card form-card';
    itemsCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">รายการอาหารในออเดอร์</h2><div class="table-responsive"><table class="table align-middle"><thead><tr><th>เมนู</th><th>สถานะ</th><th>จำนวน/ราคา</th><th>จัดการ</th></tr></thead><tbody></tbody></table></div></div>';

    var itemsTbody = itemsCard.querySelector('tbody');
    if (items.length) {
      items.forEach(function (item) {
        var tr = document.createElement('tr');

        var menuTd = document.createElement('td');
        menuTd.innerHTML = '<div class="fw-semibold item-name"></div><div class="muted-note item-note"></div>';
        menuTd.querySelector('.item-name').textContent = item.item_name_snapshot;
        menuTd.querySelector('.item-note').textContent = item.note || '-';
        if (item.cancel_reason) {
          var cancelDiv = document.createElement('div');
          cancelDiv.className = 'text-danger small';
          cancelDiv.textContent = 'เหตุผลที่ยกเลิก: ' + item.cancel_reason;
          menuTd.appendChild(cancelDiv);
        }
        tr.appendChild(menuTd);

        var statusTd = document.createElement('td');
        var statusBadge = document.createElement('span');
        statusBadge.className = 'badge ' + getKitchenBadgeClass(item.kitchen_status);
        statusBadge.textContent = getKitchenStatusLabel(item.kitchen_status);
        statusTd.appendChild(statusBadge);
        tr.appendChild(statusTd);

        var priceTd = document.createElement('td');
        priceTd.innerHTML = '<span class="item-qty-price"></span><div class="muted-note item-total"></div>';
        priceTd.querySelector('.item-qty-price').textContent = item.quantity + ' x ' + formatMoney(item.unit_price_snapshot);
        priceTd.querySelector('.item-total').textContent = 'รวม ' + formatMoney(item.line_total);
        tr.appendChild(priceTd);

        var actionTd = document.createElement('td');
        actionTd.style.minWidth = '280px';

        if (editable && item.kitchen_status !== 'cancelled') {
          var updateForm = document.createElement('form');
          updateForm.className = 'row g-2 mb-2 js-customer-item-update-form';
          updateForm.setAttribute('data-item-id', item.id);
          updateForm.innerHTML = '<div class="col-md-3"><input class="form-control form-control-sm" type="number" name="quantity" min="1" required></div><div class="col-md-9"><input class="form-control form-control-sm" type="text" name="note"></div><div class="col-12"><button class="btn btn-sm btn-primary" type="submit">อัปเดต</button></div>';
          updateForm.querySelector('input[name="quantity"]').value = item.quantity;
          updateForm.querySelector('input[name="note"]').value = item.note || '';
          actionTd.appendChild(updateForm);

          var cancelForm = document.createElement('form');
          cancelForm.className = 'row g-2 js-customer-item-cancel-form';
          cancelForm.setAttribute('data-item-id', item.id);
          cancelForm.innerHTML = '<div class="col-12"><input class="form-control form-control-sm" type="text" name="cancel_reason" placeholder="เหตุผลการยกเลิก" required></div><div class="col-12"><button class="btn btn-sm btn-outline-danger" type="submit">ยกเลิกรายการ</button></div>';
          actionTd.appendChild(cancelForm);
        }

        tr.appendChild(actionTd);
        itemsTbody.appendChild(tr);
      });
    } else {
      var emptyTr = document.createElement('tr');
      emptyTr.innerHTML = '<td colspan="4" class="text-center text-secondary py-4">ยังไม่มีรายการอาหารในออเดอร์นี้</td>';
      itemsTbody.appendChild(emptyTr);
    }

    leftCol.appendChild(itemsCard);
    section.appendChild(leftCol);

    // Right column
    var rightCol = document.createElement('div');
    rightCol.className = 'col-xl-4';

    // Summary
    var summaryCard = document.createElement('div');
    summaryCard.className = 'card form-card mb-4';
    summaryCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">สรุปราคา</h2><div class="d-flex justify-content-between mb-2"><span>Subtotal</span><strong class="subtotal"></strong></div><div class="d-flex justify-content-between mb-2"><span>Discount</span><strong class="discount"></strong></div><div class="d-flex justify-content-between mb-2"><span>Service</span><strong class="service"></strong></div><div class="d-flex justify-content-between mb-2"><span>VAT</span><strong class="vat"></strong></div><hr><div class="d-flex justify-content-between h5 mb-0"><span>Net Total</span><strong class="net-total"></strong></div></div>';
    summaryCard.querySelector('.subtotal').textContent = formatMoney(order.subtotal);
    summaryCard.querySelector('.discount').textContent = formatMoney(order.discount_amount);
    summaryCard.querySelector('.service').textContent = formatMoney(order.service_amount);
    summaryCard.querySelector('.vat').textContent = formatMoney(order.vat_amount);
    summaryCard.querySelector('.net-total').textContent = formatMoney(order.net_total);
    rightCol.appendChild(summaryCard);

    // Submit button (if editable and has items)
    if (editable && activeItems.length) {
      var submitDiv = document.createElement('div');
      submitDiv.className = 'd-grid mb-4';
      submitDiv.innerHTML = '<button class="btn btn-warning btn-lg" type="button" id="customer-submit-order-button">ยืนยันและส่งเข้าครัว</button>';
      rightCol.appendChild(submitDiv);
    }

    // Logs
    var logsCard = document.createElement('div');
    logsCard.className = 'card form-card';
    logsCard.innerHTML = '<div class="card-body"><h2 class="h5 fw-bold mb-3">ประวัติการทำรายการ</h2><ul class="list-group list-group-flush"></ul></div>';

    var logsUl = logsCard.querySelector('ul');
    if (logs.length) {
      logs.forEach(function (log) {
        var li = document.createElement('li');
        li.className = 'list-group-item px-0';
        li.innerHTML = '<div class="fw-semibold log-action"></div><div class="log-desc"></div><div class="muted-note log-time"></div>';
        li.querySelector('.log-action').textContent = log.action;
        li.querySelector('.log-desc').textContent = log.description || '-';
        li.querySelector('.log-time').textContent = formatDateTime(log.created_at);
        logsUl.appendChild(li);
      });
    } else {
      var emptyLi = document.createElement('li');
      emptyLi.className = 'list-group-item px-0 text-secondary';
      emptyLi.textContent = 'ยังไม่มีประวัติการทำรายการ';
      logsUl.appendChild(emptyLi);
    }

    rightCol.appendChild(logsCard);
    section.appendChild(rightCol);
    root.appendChild(section);

    // Event listeners
    root.addEventListener('submit', function (event) {
      var form = event.target;
      if (form.id === 'customer-order-add-item-form') {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items', Object.fromEntries(new FormData(form).entries()), 'เพิ่มรายการอาหารสำเร็จ');
        return;
      }

      if (form.classList.contains('js-customer-item-update-form')) {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.getAttribute('data-item-id')) + '/update', Object.fromEntries(new FormData(form).entries()), 'อัปเดตรายการสำเร็จ');
        return;
      }

      if (form.classList.contains('js-customer-item-cancel-form')) {
        event.preventDefault();
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/items/' + encodeURIComponent(form.getAttribute('data-item-id')) + '/cancel', Object.fromEntries(new FormData(form).entries()), 'ยกเลิกรายการสำเร็จ');
      }
    });

    root.addEventListener('click', function (event) {
      var submitOrderButton = event.target.closest('#customer-submit-order-button');
      if (submitOrderButton) {
        submitJson('/api/orders/' + encodeURIComponent(orderId) + '/submit', {}, 'ส่งออเดอร์เข้าครัวแล้ว');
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
          document.getElementById('customer-order-detail-alert').appendChild(alertDiv);
          return;
        }

        window.location.href = '/customer/orders/' + encodeURIComponent(orderId) + '?success=' + encodeURIComponent(saveResult.message || fallbackMessage);
      });
    }
  });
};
loadCustomerOrderDetail();
