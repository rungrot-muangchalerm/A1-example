var loadOrdersNew = function () {
  var ORDER_TYPES = ['dine_in', 'takeaway', 'delivery'];
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  };
  var DISCOUNT_TYPES = ['fixed', 'percent'];
  var DISCOUNT_TYPE_LABELS = {
    fixed: 'จำนวนเงิน',
    percent: 'เปอร์เซ็นต์',
  };
  var root = document.getElementById('orders-new-root');
  if (!root) return;

  function getOrderTypeLabel(value) {
    return ORDER_TYPE_LABELS[value] || value || '-';
  }

  function getDiscountTypeLabel(value) {
    return DISCOUNT_TYPE_LABELS[value] || value || '-';
  }

  function createLoadingHtml() {
    var div = document.createElement('div');
    div.className = 'd-flex justify-content-center py-5';
    div.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">กำลังโหลด...</span></div><p class="mt-3 text-muted">กำลังโหลดฟอร์มเปิดออเดอร์...</p></div>';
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

  fetch('/api/orders/form-data', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      root.textContent = '';
      root.appendChild(createErrorHtml(data.result.message || 'โหลดข้อมูลไม่สำเร็จ'));
      return;
    }

    var tables = data.result.data?.tables || [];

    // Build form
    root.textContent = '';

    var container = document.createElement('div');
    container.className = 'row justify-content-center';

    var col = document.createElement('div');
    col.className = 'col-xl-8';

    var card = document.createElement('div');
    card.className = 'card shadow-sm';

    var cardBody = document.createElement('div');
    cardBody.className = 'card-body p-4';

    var alertDiv = document.createElement('div');
    alertDiv.id = 'orders-new-alert';
    alertDiv.className = 'mb-3';
    cardBody.appendChild(alertDiv);

    var form = document.createElement('form');
    form.id = 'orders-new-form';

    var row = document.createElement('div');
    row.className = 'row g-4';

    // Order Type
    var orderTypeCol = document.createElement('div');
    orderTypeCol.className = 'col-md-6';
    orderTypeCol.innerHTML = '<label class="form-label">ประเภทออเดอร์ <span class="text-danger">*</span></label><select class="form-select form-select-lg" name="order_type" required></select>';
    var orderTypeSelect = orderTypeCol.querySelector('select');
    ORDER_TYPES.forEach(function (type) {
      var option = document.createElement('option');
      option.value = type;
      option.textContent = getOrderTypeLabel(type);
      orderTypeSelect.appendChild(option);
    });
    row.appendChild(orderTypeCol);

    // Table
    var tableCol = document.createElement('div');
    tableCol.className = 'col-md-6';
    tableCol.innerHTML = '<label class="form-label">โต๊ะ <small class="text-muted">(เฉพาะทานที่ร้าน)</small></label><select class="form-select form-select-lg" name="table_id" id="orders-new-table"><option value="">ไม่ระบุโต๊ะ</option></select><div class="form-text">เลือกโต๊ะที่ลูกค้านั่ง</div>';
    var tableSelect = tableCol.querySelector('select');
    tables.forEach(function (table) {
      var option = document.createElement('option');
      option.value = table.id;
      option.textContent = 'โต๊ะ ' + table.table_number + (table.is_occupied ? ' (ไม่ว่าง)' : '');
      if (table.is_occupied) option.disabled = true;
      tableSelect.appendChild(option);
    });
    row.appendChild(tableCol);

    // Customer Info Header
    var customerHeader = document.createElement('div');
    customerHeader.className = 'col-12';
    customerHeader.innerHTML = '<hr class="my-2"><h6 class="fw-bold mb-3">ข้อมูลลูกค้า</h6>';
    row.appendChild(customerHeader);

    // Contact Name
    var nameCol = document.createElement('div');
    nameCol.className = 'col-md-6';
    nameCol.innerHTML = '<label class="form-label">ชื่อลูกค้า / ผู้ติดต่อ</label><input class="form-control" type="text" name="contact_name" placeholder="เช่น คุณสมชาย">';
    row.appendChild(nameCol);

    // Contact Phone
    var phoneCol = document.createElement('div');
    phoneCol.className = 'col-md-6';
    phoneCol.innerHTML = '<label class="form-label">เบอร์ติดต่อ</label><input class="form-control" type="text" name="contact_phone" placeholder="เช่น 0812345678">';
    row.appendChild(phoneCol);

    // Discount Header
    var discountHeader = document.createElement('div');
    discountHeader.className = 'col-12';
    discountHeader.innerHTML = '<hr class="my-2"><h6 class="fw-bold mb-3">ส่วนลด (ถ้ามี)</h6>';
    row.appendChild(discountHeader);

    // Discount Type
    var discountTypeCol = document.createElement('div');
    discountTypeCol.className = 'col-md-6';
    discountTypeCol.innerHTML = '<label class="form-label">ประเภทส่วนลด</label><select class="form-select" name="discount_type"></select>';
    var discountTypeSelect = discountTypeCol.querySelector('select');
    DISCOUNT_TYPES.forEach(function (type) {
      var option = document.createElement('option');
      option.value = type;
      option.textContent = getDiscountTypeLabel(type);
      discountTypeSelect.appendChild(option);
    });
    row.appendChild(discountTypeCol);

    // Discount Value
    var discountValueCol = document.createElement('div');
    discountValueCol.className = 'col-md-6';
    discountValueCol.innerHTML = '<label class="form-label">จำนวนส่วนลด</label><div class="input-group"><input class="form-control" type="number" name="discount_value" value="0" min="0" step="0.01"><span class="input-group-text">บาท / %</span></div>';
    row.appendChild(discountValueCol);

    // Notes
    var notesCol = document.createElement('div');
    notesCol.className = 'col-12';
    notesCol.innerHTML = '<hr class="my-2"><label class="form-label">หมายเหตุ</label><textarea class="form-control" name="notes" rows="2" placeholder="หมายเหตุพิเศษ (ถ้ามี)"></textarea>';
    row.appendChild(notesCol);

    // Submit
    var submitCol = document.createElement('div');
    submitCol.className = 'col-12';
    submitCol.innerHTML = '<hr class="my-2"><div class="d-flex gap-2"><a href="/orders" class="btn btn-outline-secondary btn-lg">ยกเลิก</a><button class="btn btn-primary btn-lg flex-fill" type="submit">สร้างออเดอร์</button></div>';
    row.appendChild(submitCol);

    form.appendChild(row);
    cardBody.appendChild(form);
    card.appendChild(cardBody);
    col.appendChild(card);
    container.appendChild(col);
    root.appendChild(container);

    var formEl = document.getElementById('orders-new-form');
    var tableSelectEl = document.getElementById('orders-new-table');
    var orderTypeSelectEl = formEl.querySelector('[name="order_type"]');

    orderTypeSelectEl.addEventListener('change', function (event) {
      var isDineIn = event.currentTarget.value === 'dine_in';
      tableSelectEl.disabled = !isDineIn;
      if (!isDineIn) {
        tableSelectEl.value = '';
      }
    });

    orderTypeSelectEl.dispatchEvent(new Event('change'));

    formEl.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(formEl).entries());

      var submitBtn = formEl.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังสร้างออเดอร์...';

      fetch('/api/orders', {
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
          alertDiv.textContent = saveResult.message || 'สร้างออเดอร์ไม่สำเร็จ';
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'btn-close';
          closeBtn.setAttribute('data-bs-dismiss', 'alert');
          alertDiv.appendChild(closeBtn);
          document.getElementById('orders-new-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.textContent = 'สร้างออเดอร์';
          return;
        }

        window.location.href = '/orders/' + encodeURIComponent(saveResult.data.id) + '?success=สร้างออเดอร์สำเร็จ';
      });
    });
  });
};
loadOrdersNew();
