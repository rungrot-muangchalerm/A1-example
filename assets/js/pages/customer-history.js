var loadCustomerHistory = function () {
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
  var root = document.getElementById('customer-history-root');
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

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
  }

  root.textContent = '';
  var loadingDiv = document.createElement('div');
  loadingDiv.className = 'card form-card';
  loadingDiv.innerHTML = '<div class="card-body py-5 text-center text-secondary">กำลังโหลดประวัติออเดอร์...</div>';
  root.appendChild(loadingDiv);

  fetch('/api/customer/orders', {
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
      alertDiv.textContent = data.result.message || 'โหลดประวัติออเดอร์ไม่สำเร็จ';
      root.appendChild(alertDiv);
      return;
    }

    var orders = data.result.data?.orders || [];

    root.textContent = '';
    var section = document.createElement('section');
    section.className = 'card form-card';

    var cardBody = document.createElement('div');
    cardBody.className = 'card-body';

    var title = document.createElement('h1');
    title.className = 'h3 fw-bold mb-3';
    title.textContent = 'ประวัติออเดอร์ของฉัน';
    cardBody.appendChild(title);

    var tableResponsive = document.createElement('div');
    tableResponsive.className = 'table-responsive';

    var table = document.createElement('table');
    table.className = 'table align-middle';
    table.innerHTML = '<thead><tr><th>เลขที่ออเดอร์</th><th>ประเภท</th><th>สถานะ</th><th>ยอดสุทธิ</th></tr></thead>';

    var tbody = document.createElement('tbody');

    if (orders.length) {
      orders.forEach(function (order) {
        var tr = document.createElement('tr');

        var orderTd = document.createElement('td');
        orderTd.innerHTML = '<a class="text-decoration-none fw-semibold order-link"></a><div class="muted-note order-date"></div>';
        orderTd.querySelector('.order-link').href = '/customer/orders/' + order.id;
        orderTd.querySelector('.order-link').textContent = order.order_number;
        orderTd.querySelector('.order-date').textContent = formatDateTime(order.opened_at);
        tr.appendChild(orderTd);

        var typeTd = document.createElement('td');
        typeTd.textContent = getOrderTypeLabel(order.order_type) + (order.table_number ? ' | โต๊ะ ' + order.table_number : '');
        tr.appendChild(typeTd);

        var statusTd = document.createElement('td');
        var statusBadge = document.createElement('span');
        statusBadge.className = 'badge ' + getOrderBadgeClass(order.status);
        statusBadge.textContent = getOrderStatusLabel(order.status);
        statusTd.appendChild(statusBadge);
        tr.appendChild(statusTd);

        var totalTd = document.createElement('td');
        var totalStrong = document.createElement('strong');
        totalStrong.textContent = formatMoney(order.net_total);
        totalTd.appendChild(totalStrong);
        tr.appendChild(totalTd);

        tbody.appendChild(tr);
      });
    } else {
      var emptyTr = document.createElement('tr');
      emptyTr.innerHTML = '<td colspan="4" class="text-center text-secondary py-4">ยังไม่มีประวัติออเดอร์</td>';
      tbody.appendChild(emptyTr);
    }

    table.appendChild(tbody);
    tableResponsive.appendChild(table);
    cardBody.appendChild(tableResponsive);
    section.appendChild(cardBody);
    root.appendChild(section);
  });
};
loadCustomerHistory();
