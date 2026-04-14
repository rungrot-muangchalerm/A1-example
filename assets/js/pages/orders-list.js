var loadOrdersList = function () {
  var ORDER_STATUSES = ['open', 'submitted', 'preparing', 'ready', 'served', 'paid', 'closed', 'cancelled'];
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
  var ORDER_TYPES = ['dine_in', 'takeaway', 'delivery'];
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  };
  var root = document.getElementById('orders-list-root');
  if (!root) return;

  var urlParams = new URLSearchParams(window.location.search);
  var currentPage = parseInt(urlParams.get('page')) || 1;
  var currentStatus = urlParams.get('status') || '';
  var currentType = urlParams.get('type') || '';
  var currentSearch = urlParams.get('search') || '';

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

  function getOrderStatusLabel(value) {
    return ORDER_STATUS_LABELS[value] || value || '-';
  }

  function getOrderTypeLabel(value) {
    return ORDER_TYPE_LABELS[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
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

  function createLoadingHtml() {
    var div = document.createElement('div');
    div.className = 'd-flex justify-content-center py-5';
    div.innerHTML = '<div class="text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">กำลังโหลด...</span></div><p class="mt-3 text-muted">กำลังโหลดรายการออเดอร์...</p></div>';
    return div;
  }

  function createErrorHtml(message) {
    var div = document.createElement('div');
    div.className = 'alert alert-danger';
    div.textContent = message;
    return div;
  }

  function loadOrders() {
    root.textContent = '';
    root.appendChild(createLoadingHtml());

    var query = buildQuery({
      page: currentPage,
      status: currentStatus,
      type: currentType,
      search: currentSearch,
    });

    fetch('/api/orders?' + query, {
      credentials: 'include',
      method: 'GET',
    }).then(function (res) {
      return res.json().then(function (result) {
        return { response: res, result: result };
      });
    }).then(function (data) {
      if (!data.response.ok) {
        root.textContent = '';
        root.appendChild(createErrorHtml(data.result.message || 'โหลดรายการออเดอร์ไม่สำเร็จ'));
        return;
      }

      var resultData = data.result.data || {};
      var orders = resultData.orders || [];
      var pagination = resultData.pagination || {};

      // Build content
      root.textContent = '';

      // Filters Card
      var filtersCard = document.createElement('div');
      filtersCard.className = 'card shadow-sm mb-4';
      filtersCard.innerHTML = '<div class="card-body"><form id="orders-filter-form" class="row g-3"><div class="col-md-4"><label class="form-label">ค้นหา</label><input type="text" class="form-control" name="search" placeholder="เลขออเดอร์, ชื่อลูกค้า..."></div><div class="col-md-3"><label class="form-label">สถานะ</label><select class="form-select" name="status"><option value="">ทั้งหมด</option></select></div><div class="col-md-3"><label class="form-label">ประเภท</label><select class="form-select" name="type"><option value="">ทั้งหมด</option></select></div><div class="col-md-2 d-flex align-items-end"><button type="submit" class="btn btn-primary w-100">กรอง</button></div></form></div>';
      root.appendChild(filtersCard);

      // Set filter values
      var searchInput = filtersCard.querySelector('input[name="search"]');
      searchInput.value = currentSearch;

      var statusSelect = filtersCard.querySelector('select[name="status"]');
      ORDER_STATUSES.forEach(function (status) {
        var option = document.createElement('option');
        option.value = status;
        option.textContent = getOrderStatusLabel(status);
        if (currentStatus === status) option.selected = true;
        statusSelect.appendChild(option);
      });

      var typeSelect = filtersCard.querySelector('select[name="type"]');
      ORDER_TYPES.forEach(function (type) {
        var option = document.createElement('option');
        option.value = type;
        option.textContent = getOrderTypeLabel(type);
        if (currentType === type) option.selected = true;
        typeSelect.appendChild(option);
      });

      // Orders Grid
      if (orders.length > 0) {
        var ordersRow = document.createElement('div');
        ordersRow.className = 'row g-3';

        orders.forEach(function (order) {
          var orderCol = document.createElement('div');
          orderCol.className = 'col-md-6 col-lg-4';

          var typeBadge = document.createElement('span');
          typeBadge.className = 'badge bg-light text-dark me-1';
          typeBadge.textContent = getOrderTypeLabel(order.order_type);

          var tableBadge = '';
          if (order.table_number) {
            tableBadge = document.createElement('span');
            tableBadge.className = 'badge bg-light text-dark';
            tableBadge.textContent = 'โต๊ะ ' + order.table_number;
          }

          orderCol.innerHTML = '<div class="card h-100 border-0 shadow-sm"><div class="card-body"><div class="d-flex justify-content-between align-items-start mb-2"><div><div class="fw-bold fs-5"></div><div class="small text-muted"></div></div><span class="badge"></span></div><div class="mb-3 order-badges"></div><div class="d-flex justify-content-between align-items-center"><div><div class="text-primary fw-bold fs-5"></div><small class="text-muted"></small></div><a href="/orders/' + order.id + '" class="btn btn-outline-primary">ดูรายละเอียด &rarr;</a></div></div></div>';

          orderCol.querySelector('.fw-bold.fs-5').textContent = order.order_number;
          orderCol.querySelector('.small.text-muted').textContent = order.contact_name || 'ไม่ระบุชื่อ';

          var statusBadge = orderCol.querySelector('.badge');
          statusBadge.className = 'badge ' + getOrderBadgeClass(order.status);
          statusBadge.textContent = getOrderStatusLabel(order.status);

          var badgesDiv = orderCol.querySelector('.order-badges');
          badgesDiv.appendChild(typeBadge);
          if (tableBadge) badgesDiv.appendChild(tableBadge);

          orderCol.querySelector('.text-primary.fw-bold.fs-5').textContent = formatMoney(order.net_total);
          orderCol.querySelector('small.text-muted').textContent = formatDateTime(order.opened_at);

          ordersRow.appendChild(orderCol);
        });

        root.appendChild(ordersRow);
      } else {
        var emptyCard = document.createElement('div');
        emptyCard.className = 'card shadow-sm';
        emptyCard.innerHTML = '<div class="card-body text-center py-5"><div class="display-4 mb-3">&#128203;</div><h5 class="text-muted">ไม่พบออเดอร์</h5><p class="text-muted mb-3">ลองเปลี่ยนเงื่อนไขการค้นหาหรือเปิดออเดอร์ใหม่</p><a href="/orders/new" class="btn btn-primary">เปิดออเดอร์ใหม่</a></div>';
        root.appendChild(emptyCard);
      }

      // Pagination
      if (pagination.totalPages > 1) {
        var nav = document.createElement('nav');
        nav.className = 'mt-4';

        var ul = document.createElement('ul');
        ul.className = 'pagination justify-content-center';

        if (pagination.page > 1) {
          var prevLi = document.createElement('li');
          prevLi.className = 'page-item';
          var prevLink = document.createElement('a');
          prevLink.className = 'page-link';
          prevLink.href = '?page=' + (pagination.page - 1) + (currentStatus ? '&status=' + currentStatus : '') + (currentType ? '&type=' + currentType : '') + (currentSearch ? '&search=' + encodeURIComponent(currentSearch) : '');
          prevLink.innerHTML = '&larr; ก่อนหน้า';
          prevLi.appendChild(prevLink);
          ul.appendChild(prevLi);
        }

        for (var i = 1; i <= pagination.totalPages; i++) {
          var pageLi = document.createElement('li');
          pageLi.className = 'page-item' + (i === pagination.page ? ' active' : '');
          var pageLink = document.createElement('a');
          pageLink.className = 'page-link';
          pageLink.href = '?page=' + i + (currentStatus ? '&status=' + currentStatus : '') + (currentType ? '&type=' + currentType : '') + (currentSearch ? '&search=' + encodeURIComponent(currentSearch) : '');
          pageLink.textContent = i;
          pageLi.appendChild(pageLink);
          ul.appendChild(pageLi);
        }

        if (pagination.page < pagination.totalPages) {
          var nextLi = document.createElement('li');
          nextLi.className = 'page-item';
          var nextLink = document.createElement('a');
          nextLink.className = 'page-link';
          nextLink.href = '?page=' + (pagination.page + 1) + (currentStatus ? '&status=' + currentStatus : '') + (currentType ? '&type=' + currentType : '') + (currentSearch ? '&search=' + encodeURIComponent(currentSearch) : '');
          nextLink.innerHTML = 'ถัดไป &rarr;';
          nextLi.appendChild(nextLink);
          ul.appendChild(nextLi);
        }

        nav.appendChild(ul);
        root.appendChild(nav);
      }

      // Bind filter form
      document.getElementById('orders-filter-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var formData = new FormData(this);
        var params = new URLSearchParams();

        if (formData.get('search')) params.set('search', formData.get('search'));
        if (formData.get('status')) params.set('status', formData.get('status'));
        if (formData.get('type')) params.set('type', formData.get('type'));

        window.location.href = '/orders?' + params.toString();
      });
    });
  }

  loadOrders();
};
loadOrdersList();
