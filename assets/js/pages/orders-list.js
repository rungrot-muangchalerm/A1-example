var loadOrdersList = function() {
  var shell = window.AppShell;
  var root = document.getElementById('orders-list-root');
  if (!root) return;

  var urlParams = new URLSearchParams(window.location.search);
  var currentPage = parseInt(urlParams.get('page')) || 1;
  var currentStatus = urlParams.get('status') || '';
  var currentType = urlParams.get('type') || '';
  var currentSearch = urlParams.get('search') || '';

  function loadOrders() {
    shell.setHtml(root, `
      <div class="d-flex justify-content-center py-5">
        <div class="text-center">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">กำลังโหลด...</span>
          </div>
          <p class="mt-3 text-muted">กำลังโหลดรายการออเดอร์...</p>
        </div>
      </div>
    `);

    var query = shell.buildQuery({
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
        shell.setHtml(root, `
          <div class="alert alert-danger" role="alert">
            ${shell.escapeHtml(data.result.message || 'โหลดรายการออเดอร์ไม่สำเร็จ')}
          </div>
        `);
        return;
      }

      var resultData = data.result.data || {};
      var orders = resultData.orders || [];
      var pagination = resultData.pagination || {};

      shell.setHtml(root, `
        <!-- Filters -->
        <div class="card shadow-sm mb-4">
          <div class="card-body">
            <form id="orders-filter-form" class="row g-3">
              <div class="col-md-4">
                <label class="form-label">ค้นหา</label>
                <input type="text" class="form-control" name="search" value="${shell.escapeHtml(currentSearch)}" placeholder="เลขออเดอร์, ชื่อลูกค้า...">
              </div>
              <div class="col-md-3">
                <label class="form-label">สถานะ</label>
                <select class="form-select" name="status">
                  <option value="">ทั้งหมด</option>
                  ${(shell.appConfig.orderStatuses || []).map(function (status) {
                    return `<option value="${status}" ${currentStatus === status ? 'selected' : ''}>${shell.escapeHtml(shell.getLabel('orderStatusLabels', status))}</option>`;
                  }).join('')}
                </select>
              </div>
              <div class="col-md-3">
                <label class="form-label">ประเภท</label>
                <select class="form-select" name="type">
                  <option value="">ทั้งหมด</option>
                  ${(shell.appConfig.orderTypes || []).map(function (type) {
                    return `<option value="${type}" ${currentType === type ? 'selected' : ''}>${shell.escapeHtml(shell.getLabel('orderTypeLabels', type))}</option>`;
                  }).join('')}
                </select>
              </div>
              <div class="col-md-2 d-flex align-items-end">
                <button type="submit" class="btn btn-primary w-100">กรอง</button>
              </div>
            </form>
          </div>
        </div>

        <!-- Orders List -->
        ${orders.length > 0 ? `
          <div class="row g-3">
            ${orders.map(function (order) {
              return `
                <div class="col-md-6 col-lg-4">
                  <div class="card h-100 border-0 shadow-sm">
                    <div class="card-body">
                      <div class="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <div class="fw-bold fs-5">${shell.escapeHtml(order.order_number)}</div>
                          <div class="small text-muted">
                            ${shell.escapeHtml(order.contact_name || 'ไม่ระบุชื่อ')}
                          </div>
                        </div>
                        <span class="badge ${shell.getOrderBadgeClass(order.status)}">
                          ${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}
                        </span>
                      </div>
                      
                      <div class="mb-3">
                        <span class="badge bg-light text-dark me-1">
                          ${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))}
                        </span>
                        ${order.table_number ? '<span class="badge bg-light text-dark">โต๊ะ ' + shell.escapeHtml(order.table_number) + '</span>' : ''}
                      </div>
                      
                      <div class="d-flex justify-content-between align-items-center">
                        <div>
                          <div class="text-primary fw-bold fs-5">${shell.formatMoney(order.net_total)}</div>
                          <small class="text-muted">${shell.formatDateTime(order.opened_at)}</small>
                        </div>
                        <a href="/orders/${order.id}" class="btn btn-outline-primary">
                          ดูรายละเอียด &rarr;
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="card shadow-sm">
            <div class="card-body text-center py-5">
              <div class="display-4 mb-3">&#128203;</div>
              <h5 class="text-muted">ไม่พบออเดอร์</h5>
              <p class="text-muted mb-3">ลองเปลี่ยนเงื่อนไขการค้นหาหรือเปิดออเดอร์ใหม่</p>
              <a href="/orders/new" class="btn btn-primary">เปิดออเดอร์ใหม่</a>
            </div>
          </div>
        `}

        <!-- Pagination -->
        ${pagination.totalPages > 1 ? `
          <nav class="mt-4">
            <ul class="pagination justify-content-center">
              ${pagination.page > 1 ? `
                <li class="page-item">
                  <a class="page-link" href="?page=${pagination.page - 1}${currentStatus ? '&status=' + currentStatus : ''}${currentType ? '&type=' + currentType : ''}${currentSearch ? '&search=' + encodeURIComponent(currentSearch) : ''}">&larr; ก่อนหน้า</a>
                </li>
              ` : ''}
              
              ${Array.from({ length: pagination.totalPages }, function(_, i) { return i + 1; }).map(function (page) {
                var isActive = page === pagination.page;
                return `
                  <li class="page-item ${isActive ? 'active' : ''}">
                    <a class="page-link" href="?page=${page}${currentStatus ? '&status=' + currentStatus : ''}${currentType ? '&type=' + currentType : ''}${currentSearch ? '&search=' + encodeURIComponent(currentSearch) : ''}">${page}</a>
                  </li>
                `;
              }).join('')}
              
              ${pagination.page < pagination.totalPages ? `
                <li class="page-item">
                  <a class="page-link" href="?page=${pagination.page + 1}${currentStatus ? '&status=' + currentStatus : ''}${currentType ? '&type=' + currentType : ''}${currentSearch ? '&search=' + encodeURIComponent(currentSearch) : ''}">ถัดไป &rarr;</a>
                </li>
              ` : ''}
            </ul>
          </nav>
        ` : ''}
      `);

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
