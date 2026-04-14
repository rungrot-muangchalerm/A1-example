var loadReports = function () {
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  };
  var PAYMENT_METHOD_LABELS = {
    cash: 'เงินสด',
    transfer: 'โอนเงิน',
    card: 'บัตร',
  };
  var root = document.getElementById('reports-root');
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

  function getPaymentMethodLabel(value) {
    return PAYMENT_METHOD_LABELS[value] || value || '-';
  }

  function buildQuery(query) {
    var params = new URLSearchParams();
    Object.entries(query || {}).forEach(function (entry) {
      var key = entry[0];
      var value = entry[1];
      if (value === undefined || value === null || value === '') return;
      params.set(key, value);
    });
    return params.toString();
  }

  var urlParams = new URLSearchParams(window.location.search);
  var queryString = buildQuery({
    date_from: urlParams.get('date_from') || '',
    date_to: urlParams.get('date_to') || '',
  });

  root.textContent = '';
  var loadingDiv = document.createElement('div');
  loadingDiv.className = 'card form-card';
  loadingDiv.innerHTML = '<div class="card-body py-5 text-center text-secondary">กำลังโหลดรายงาน...</div>';
  root.appendChild(loadingDiv);

  fetch('/api/reports' + (queryString ? '?' + queryString : ''), {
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
      alertDiv.textContent = data.result.message || 'โหลดรายงานไม่สำเร็จ';
      root.appendChild(alertDiv);
      return;
    }

    var resultData = data.result.data || {};
    var filters = resultData.filters || {};

    root.textContent = '';

    // Filter section
    var filterSection = document.createElement('section');
    filterSection.className = 'card form-card mb-4';
    filterSection.innerHTML = '<div class="card-body"><h1 class="h3 fw-bold mb-3">รายงาน</h1><form id="reports-filter-form" class="row g-3"><div class="col-md-3"><label class="form-label">วันที่เริ่มต้น</label><input class="form-control" type="date" name="date_from"></div><div class="col-md-3"><label class="form-label">วันที่สิ้นสุด</label><input class="form-control" type="date" name="date_to"></div><div class="col-md-6 d-flex align-items-end gap-2"><button class="btn btn-primary" type="submit">ดูรายงาน</button><a class="btn btn-outline-secondary" href="/reports">ล้างตัวกรอง</a></div></form></div>';
    filterSection.querySelector('input[name="date_from"]').value = filters.dateFrom || '';
    filterSection.querySelector('input[name="date_to"]').value = filters.dateTo || '';
    root.appendChild(filterSection);

    // Summary section
    var summarySection = document.createElement('section');
    summarySection.className = 'row g-4 mb-4';
    summarySection.innerHTML = '<div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ทั้งหมด</p><h2 class="h4 fw-bold mb-0 summary-orders"></h2></div></div></div><div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ยอดขายรวม</p><h2 class="h4 fw-bold mb-0 summary-sales"></h2></div></div></div><div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ยกเลิก</p><h2 class="h4 fw-bold mb-0 summary-cancelled"></h2></div></div></div><div class="col-md-3"><div class="card summary-card h-100"><div class="card-body"><p class="muted-note mb-2">ออเดอร์ค้างชำระ</p><h2 class="h4 fw-bold mb-0 summary-unpaid"></h2></div></div></div>';
    summarySection.querySelector('.summary-orders').textContent = resultData.summary?.total_orders || 0;
    summarySection.querySelector('.summary-sales').textContent = formatMoney(resultData.summary?.total_sales || 0);
    summarySection.querySelector('.summary-cancelled').textContent = resultData.summary?.cancelled_orders || 0;
    summarySection.querySelector('.summary-unpaid').textContent = resultData.summary?.unpaid_orders || 0;
    root.appendChild(summarySection);

    // Tables section
    var tablesSection = document.createElement('section');
    tablesSection.className = 'row g-4';

    // Daily Sales
    var dailySalesCol = document.createElement('div');
    dailySalesCol.className = 'col-xl-6';
    var dailySalesTable = createDataTable('ยอดขายรายวัน', ['วันที่', 'จำนวนออเดอร์', 'ยอดขาย'], resultData.dailySales || [], function (row) {
      return [row.sale_date, row.total_orders, formatMoney(row.total_sales)];
    });
    dailySalesCol.appendChild(dailySalesTable);
    tablesSection.appendChild(dailySalesCol);

    // Top Menu Items
    var topItemsCol = document.createElement('div');
    topItemsCol.className = 'col-xl-6';
    var topItemsTable = createDataTable('เมนูขายดี', ['เมนู', 'จำนวน', 'ยอดขาย'], resultData.topMenuItems || [], function (row) {
      return [row.item_name_snapshot, row.total_quantity, formatMoney(row.total_sales)];
    });
    topItemsCol.appendChild(topItemsTable);
    tablesSection.appendChild(topItemsCol);

    // Orders by Type
    var ordersTypeCol = document.createElement('div');
    ordersTypeCol.className = 'col-xl-6';
    var ordersTypeTable = createDataTable('จำนวนออเดอร์ตามประเภท', ['ประเภท', 'จำนวนออเดอร์', 'ยอดขาย'], resultData.ordersByType || [], function (row) {
      return [getOrderTypeLabel(row.order_type), row.total_orders, formatMoney(row.total_sales)];
    });
    ordersTypeCol.appendChild(ordersTypeTable);
    tablesSection.appendChild(ordersTypeCol);

    // Sales by Payment Method
    var salesPaymentCol = document.createElement('div');
    salesPaymentCol.className = 'col-xl-6';
    var salesPaymentTable = createDataTable('ยอดขายตามวิธีชำระเงิน', ['วิธีชำระ', 'จำนวนครั้ง', 'ยอดเงิน'], resultData.salesByPaymentMethod || [], function (row) {
      return [getPaymentMethodLabel(row.payment_method), row.total_payments, formatMoney(row.total_amount)];
    });
    salesPaymentCol.appendChild(salesPaymentTable);
    tablesSection.appendChild(salesPaymentCol);

    // Edited or Cancelled Orders
    var editedCol = document.createElement('div');
    editedCol.className = 'col-12';
    var editedTable = createDataTable('ออเดอร์ที่ถูกแก้ไขหรือยกเลิก', ['เวลา', 'ออเดอร์', 'การกระทำ', 'ผู้ทำรายการ'], resultData.editedOrCancelledOrders || [], function (row) {
      return [formatDateTime(row.created_at), row.order_number, row.description || row.action, row.actor_display_name || '-'];
    });
    editedCol.appendChild(editedTable);
    tablesSection.appendChild(editedCol);

    root.appendChild(tablesSection);

    // Bind filter form
    document.getElementById('reports-filter-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var payload = Object.fromEntries(new FormData(event.currentTarget).entries());
      var nextQuery = buildQuery(payload);
      window.location.href = '/reports' + (nextQuery ? '?' + nextQuery : '');
    });
  });

  function createDataTable(title, headers, data, rowMapper) {
    var card = document.createElement('div');
    card.className = 'card form-card h-100';

    var cardBody = document.createElement('div');
    cardBody.className = 'card-body';

    var heading = document.createElement('h2');
    heading.className = 'h5 fw-bold mb-3';
    heading.textContent = title;
    cardBody.appendChild(heading);

    var tableResponsive = document.createElement('div');
    tableResponsive.className = 'table-responsive';

    var table = document.createElement('table');
    table.className = 'table';

    var thead = document.createElement('thead');
    var headerTr = document.createElement('tr');
    headers.forEach(function (header) {
      var th = document.createElement('th');
      th.textContent = header;
      headerTr.appendChild(th);
    });
    thead.appendChild(headerTr);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    if (data.length) {
      data.forEach(function (row) {
        var tr = document.createElement('tr');
        var cells = rowMapper(row);
        cells.forEach(function (cell) {
          var td = document.createElement('td');
          td.textContent = cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    } else {
      var emptyTr = document.createElement('tr');
      var emptyTd = document.createElement('td');
      emptyTd.colSpan = headers.length;
      emptyTd.className = 'text-center text-secondary py-4';
      emptyTd.textContent = 'ไม่มีข้อมูล';
      emptyTr.appendChild(emptyTd);
      tbody.appendChild(emptyTr);
    }
    table.appendChild(tbody);

    tableResponsive.appendChild(table);
    cardBody.appendChild(tableResponsive);
    card.appendChild(cardBody);

    return card;
  }
};
loadReports();
