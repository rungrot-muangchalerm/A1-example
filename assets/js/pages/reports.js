var loadReports = function() {
  var shell = window.AppShell;
  var root = document.getElementById('reports-root');
  if (!root) return;

  var queryString = shell.buildQuery({
    date_from: shell.context.query?.date_from || '',
    date_to: shell.context.query?.date_to || '',
  });

  shell.setHtml(root, shell.createLoadingCard('กำลังโหลดรายงาน...'));

  fetch('/api/reports' + (queryString ? '?' + queryString : ''), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      shell.showInlineAlert(root, 'danger', data.result.message || 'โหลดรายงานไม่สำเร็จ');
      return;
    }

    var resultData = data.result.data || {};
    var filters = resultData.filters || {};

    shell.setHtml(root, `
      <section class="card form-card mb-4">
        <div class="card-body">
          <h1 class="h3 fw-bold mb-3">รายงาน</h1>
          <form id="reports-filter-form" class="row g-3">
            <div class="col-md-3">
              <label class="form-label">วันที่เริ่มต้น</label>
              <input class="form-control" type="date" name="date_from" value="${shell.escapeHtml(filters.dateFrom || '')}">
            </div>
            <div class="col-md-3">
              <label class="form-label">วันที่สิ้นสุด</label>
              <input class="form-control" type="date" name="date_to" value="${shell.escapeHtml(filters.dateTo || '')}">
            </div>
            <div class="col-md-6 d-flex align-items-end gap-2">
              <button class="btn btn-primary" type="submit">ดูรายงาน</button>
              <a class="btn btn-outline-secondary" href="/reports">ล้างตัวกรอง</a>
            </div>
          </form>
        </div>
      </section>
      <section class="row g-4 mb-4">
        <div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ทั้งหมด</p><h2 class="h4 fw-bold mb-0">${shell.escapeHtml(resultData.summary?.total_orders || 0)}</h2></div></div></div>
        <div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ยอดขายรวม</p><h2 class="h4 fw-bold mb-0">${shell.formatMoney(resultData.summary?.total_sales || 0)}</h2></div></div></div>
        <div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ยกเลิก</p><h2 class="h4 fw-bold mb-0">${shell.escapeHtml(resultData.summary?.cancelled_orders || 0)}</h2></div></div></div>
        <div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ค้างชำระ</p><h2 class="h4 fw-bold mb-0">${shell.escapeHtml(resultData.summary?.unpaid_orders || 0)}</h2></div></div></div>
      </section>
      <section class="row g-4">
        <div class="col-xl-6">
          <div class="card form-card h-100"><div class="card-body"><h2 class="h5 fw-bold mb-3">ยอดขายรายวัน</h2><div class="table-responsive"><table class="table"><thead><tr><th>วันที่</th><th>จำนวนออเดอร์</th><th>ยอดขาย</th></tr></thead><tbody>${(resultData.dailySales || []).map(function (row) { return `<tr><td>${shell.escapeHtml(row.sale_date)}</td><td>${shell.escapeHtml(row.total_orders)}</td><td>${shell.formatMoney(row.total_sales)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="text-center text-secondary py-4">ไม่มีข้อมูล</td></tr>'}</tbody></table></div></div></div>
        </div>
        <div class="col-xl-6">
          <div class="card form-card h-100"><div class="card-body"><h2 class="h5 fw-bold mb-3">เมนูขายดี</h2><div class="table-responsive"><table class="table"><thead><tr><th>เมนู</th><th>จำนวน</th><th>ยอดขาย</th></tr></thead><tbody>${(resultData.topMenuItems || []).map(function (row) { return `<tr><td>${shell.escapeHtml(row.item_name_snapshot)}</td><td>${shell.escapeHtml(row.total_quantity)}</td><td>${shell.formatMoney(row.total_sales)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="text-center text-secondary py-4">ไม่มีข้อมูล</td></tr>'}</tbody></table></div></div></div>
        </div>
        <div class="col-xl-6">
          <div class="card form-card h-100"><div class="card-body"><h2 class="h5 fw-bold mb-3">จำนวนออเดอร์ตามประเภท</h2><div class="table-responsive"><table class="table"><thead><tr><th>ประเภท</th><th>จำนวนออเดอร์</th><th>ยอดขาย</th></tr></thead><tbody>${(resultData.ordersByType || []).map(function (row) { return `<tr><td>${shell.escapeHtml(shell.getLabel('orderTypeLabels', row.order_type))}</td><td>${shell.escapeHtml(row.total_orders)}</td><td>${shell.formatMoney(row.total_sales)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="text-center text-secondary py-4">ไม่มีข้อมูล</td></tr>'}</tbody></table></div></div></div>
        </div>
        <div class="col-xl-6">
          <div class="card form-card h-100"><div class="card-body"><h2 class="h5 fw-bold mb-3">ยอดขายตามวิธีชำระเงิน</h2><div class="table-responsive"><table class="table"><thead><tr><th>วิธีชำระ</th><th>จำนวนครั้ง</th><th>ยอดเงิน</th></tr></thead><tbody>${(resultData.salesByPaymentMethod || []).map(function (row) { return `<tr><td>${shell.escapeHtml(shell.getLabel('paymentMethodLabels', row.payment_method))}</td><td>${shell.escapeHtml(row.total_payments)}</td><td>${shell.formatMoney(row.total_amount)}</td></tr>`; }).join('') || '<tr><td colspan="3" class="text-center text-secondary py-4">ไม่มีข้อมูล</td></tr>'}</tbody></table></div></div></div>
        </div>
        <div class="col-12">
          <div class="card form-card"><div class="card-body"><h2 class="h5 fw-bold mb-3">ออเดอร์ที่ถูกแก้ไขหรือยกเลิก</h2><div class="table-responsive"><table class="table"><thead><tr><th>เวลา</th><th>ออเดอร์</th><th>การกระทำ</th><th>ผู้ทำรายการ</th></tr></thead><tbody>${(resultData.editedOrCancelledOrders || []).map(function (row) { return `<tr><td>${shell.formatDateTime(row.created_at)}</td><td>${shell.escapeHtml(row.order_number)}</td><td>${shell.escapeHtml(row.description || row.action)}</td><td>${shell.escapeHtml(row.actor_display_name || '-')}</td></tr>`; }).join('') || '<tr><td colspan="4" class="text-center text-secondary py-4">ไม่มีข้อมูล</td></tr>'}</tbody></table></div></div></div>
        </div>
      </section>
    `);

    document.getElementById('reports-filter-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(event.currentTarget).entries());
      var nextQuery = shell.buildQuery(payload);
      window.location.href = '/reports' + (nextQuery ? '?' + nextQuery : '');
    });
  });
};
loadReports();
