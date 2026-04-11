var loadOrdersNew = function() {
  var shell = window.AppShell;
  var root = document.getElementById('orders-new-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดฟอร์มเปิดออเดอร์...</p>
      </div>
    </div>
  `);

  fetch('/api/orders/form-data', {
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
          ${shell.escapeHtml(data.result.message || 'โหลดข้อมูลไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var tables = data.result.data?.tables || [];

    shell.setHtml(root, `
      <div class="row justify-content-center">
        <div class="col-xl-8">
          <div class="card shadow-sm">
            <div class="card-body p-4">
              <div id="orders-new-alert" class="mb-3"></div>
              
              <form id="orders-new-form">
                <div class="row g-4">
                  <!-- Order Type -->
                  <div class="col-md-6">
                    <label class="form-label">
                      ประเภทออเดอร์ <span class="text-danger">*</span>
                    </label>
                    <select class="form-select form-select-lg" name="order_type" required>
                      ${(shell.appConfig.orderTypes || []).map(function (type) {
                        return `<option value="${type}">${shell.escapeHtml(shell.getLabel('orderTypeLabels', type))}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  
                  <!-- Table -->
                  <div class="col-md-6">
                    <label class="form-label">
                      โต๊ะ <small class="text-muted">(เฉพาะทานที่ร้าน)</small>
                    </label>
                    <select class="form-select form-select-lg" name="table_id" id="orders-new-table">
                      <option value="">ไม่ระบุโต๊ะ</option>
                      ${tables.map(function (table) {
                        return `<option value="${table.id}" ${table.is_occupied ? 'disabled' : ''}>โต๊ะ ${shell.escapeHtml(table.table_number)} ${table.is_occupied ? '(ไม่ว่าง)' : ''}</option>`;
                      }).join('')}
                    </select>
                    <div class="form-text">เลือกโต๊ะที่ลูกค้านั่ง</div>
                  </div>
                  
                  <!-- Customer Info -->
                  <div class="col-12">
                    <hr class="my-2">
                    <h6 class="fw-bold mb-3">ข้อมูลลูกค้า</h6>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">ชื่อลูกค้า / ผู้ติดต่อ</label>
                    <input class="form-control" type="text" name="contact_name" placeholder="เช่น คุณสมชาย">
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">เบอร์ติดต่อ</label>
                    <input class="form-control" type="text" name="contact_phone" placeholder="เช่น 0812345678">
                  </div>
                  
                  <!-- Discount -->
                  <div class="col-12">
                    <hr class="my-2">
                    <h6 class="fw-bold mb-3">ส่วนลด (ถ้ามี)</h6>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">ประเภทส่วนลด</label>
                    <select class="form-select" name="discount_type">
                      ${(shell.appConfig.discountTypes || []).map(function (type) {
                        return `<option value="${type}">${shell.escapeHtml(shell.getLabel('discountTypeLabels', type))}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">จำนวนส่วนลด</label>
                    <div class="input-group">
                      <input class="form-control" type="number" name="discount_value" value="0" min="0" step="0.01">
                      <span class="input-group-text">บาท / %</span>
                    </div>
                  </div>
                  
                  <!-- Notes -->
                  <div class="col-12">
                    <hr class="my-2">
                    <label class="form-label">หมายเหตุ</label>
                    <textarea class="form-control" name="notes" rows="2" placeholder="หมายเหตุพิเศษ (ถ้ามี)"></textarea>
                  </div>
                  
                  <!-- Submit -->
                  <div class="col-12">
                    <hr class="my-2">
                    <div class="d-flex gap-2">
                      <a href="/orders" class="btn btn-outline-secondary btn-lg">ยกเลิก</a>
                      <button class="btn btn-primary btn-lg flex-fill" type="submit">
                        สร้างออเดอร์
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `);

    var form = document.getElementById('orders-new-form');
    var tableSelect = document.getElementById('orders-new-table');
    var orderTypeSelect = form.querySelector('[name="order_type"]');

    orderTypeSelect.addEventListener('change', function (event) {
      var isDineIn = event.currentTarget.value === 'dine_in';
      tableSelect.disabled = !isDineIn;
      if (!isDineIn) {
        tableSelect.value = '';
      }
    });

    orderTypeSelect.dispatchEvent(new Event('change'));

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(form).entries());
      
      var submitBtn = form.querySelector('button[type="submit"]');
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
          alertDiv.innerHTML = `${shell.escapeHtml(saveResult.message || 'สร้างออเดอร์ไม่สำเร็จ')} <button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
          document.getElementById('orders-new-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'สร้างออเดอร์';
          return;
        }

        window.location.href = '/orders/' + encodeURIComponent(saveResult.data.id) + '?success=สร้างออเดอร์สำเร็จ';
      });
    });
  });
};
loadOrdersNew();
