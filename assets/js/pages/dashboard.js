var loadDashboard = function () {
  var shell = window.AppShell;
  var root = document.getElementById('dashboard-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูลแดชบอร์ด...</p>
      </div>
    </div>
  `);

  fetch('/api/dashboard/summary', {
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

    var resultData = data.result.data || {};
    var stats = resultData.stats || {};
    var recentOrders = resultData.recentOrders || [];
    var currentUser = shell.context.currentUser || {};

    var roleGreetings = {
      admin: 'ยินดีต้อนรับผู้ดูแลระบบ',
      staff: 'ยินดีต้อนรับพนักงาน',
      cashier: 'ยินดีต้อนรับแคชเชียร์',
      kitchen: 'ยินดีต้อนรับพ่อครัว',
      customer: 'ยินดีต้อนรับ'
    };

    var greeting = roleGreetings[currentUser.role] || 'ยินดีต้อนรับ';

    shell.setHtml(root, `
      <div class="card bg-primary text-white mb-4 border-0">
        <div class="card-body p-4">
          <div class="row align-items-center">
            <div class="col-lg-8">
              <h2 class="h4 fw-bold mb-2">${greeting}</h2>
              <p class="mb-0 opacity-75">${shell.escapeHtml(currentUser.display_name || '')} - ร้านอาหารบ้านสวน พร้อมให้บริการคุณ</p>
            </div>
            <div class="col-lg-4 text-lg-end mt-3 mt-lg-0">
              <div class="d-inline-block text-center">
                <div class="display-5">&#127860;</div>
                <small class="opacity-75">อร่อยทุกเมนู<br>สดใหม่ทุกวัน</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        ${currentUser.role === 'customer' ? `
          <div class="col-6 col-md-3">
            <a href="/customer/menu" class="card h-100 text-center p-3 text-decoration-none border-primary border-2">
              <div class="display-5 mb-2">&#127836;</div>
              <div class="fw-bold text-dark">สั่งอาหาร</div>
            </a>
          </div>
          <div class="col-6 col-md-3">
            <a href="/customer/orders" class="card h-100 text-center p-3 text-decoration-none border-success border-2">
              <div class="display-5 mb-2">&#128220;</div>
              <div class="fw-bold text-dark">ประวัติ</div>
            </a>
          </div>
        ` : ''}
        
        ${['admin', 'staff', 'cashier'].includes(currentUser.role) ? `
          <div class="col-6 col-md-3">
            <a href="/orders/new" class="card h-100 text-center p-3 text-decoration-none border-primary border-2">
              <div class="display-5 mb-2">&#10133;</div>
              <div class="fw-bold text-dark">เปิดออเดอร์</div>
            </a>
          </div>
          <div class="col-6 col-md-3">
            <a href="/orders" class="card h-100 text-center p-3 text-decoration-none border-info border-2">
              <div class="display-5 mb-2">&#128269;</div>
              <div class="fw-bold text-dark">ค้นหาออเดอร์</div>
            </a>
          </div>
        ` : ''}
        
        ${['admin', 'kitchen', 'staff'].includes(currentUser.role) ? `
          <div class="col-6 col-md-3">
            <a href="/kitchen" class="card h-100 text-center p-3 text-decoration-none border-warning border-2">
              <div class="display-5 mb-2">&#128293;</div>
              <div class="fw-bold text-dark">ครัว</div>
            </a>
          </div>
        ` : ''}
        
        ${['admin', 'cashier'].includes(currentUser.role) ? `
          <div class="col-6 col-md-3">
            <a href="/reports" class="card h-100 text-center p-3 text-decoration-none border-success border-2">
              <div class="display-5 mb-2">&#128202;</div>
              <div class="fw-bold text-dark">รายงาน</div>
            </a>
          </div>
        ` : ''}
        
        ${currentUser.role === 'admin' ? `
          <div class="col-6 col-md-3">
            <a href="/admin/menu" class="card h-100 text-center p-3 text-decoration-none border-danger border-2">
              <div class="display-5 mb-2">&#127860;</div>
              <div class="fw-bold text-dark">จัดการเมนู</div>
            </a>
          </div>
        ` : ''}
      </div>

      ${stats ? `
        <h5 class="fw-bold mb-3">สรุปวันนี้</h5>
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="card border-primary border-2">
              <div class="card-body text-center">
                <div class="display-5 fw-bold text-primary">${stats.todayOrders || 0}</div>
                <div class="text-muted small">ออเดอร์วันนี้</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-success border-2">
              <div class="card-body text-center">
                <div class="display-5 fw-bold text-success">${shell.formatMoney(stats.todayRevenue || 0)}</div>
                <div class="text-muted small">รายได้วันนี้</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-warning border-2">
              <div class="card-body text-center">
                <div class="display-5 fw-bold text-warning">${stats.pendingOrders || 0}</div>
                <div class="text-muted small">ออเดอร์รอดำเนินการ</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-info border-2">
              <div class="card-body text-center">
                <div class="display-5 fw-bold text-info">${stats.activeTables || 0}</div>
                <div class="text-muted small">โต๊ะที่ใช้งาน</div>
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      ${recentOrders.length > 0 ? `
        <div class="card shadow-sm">
          <div class="card-header d-flex justify-content-between align-items-center bg-white">
            <h5 class="fw-bold mb-0">ออเดอร์ล่าสุด</h5>
            <a href="/orders" class="btn btn-sm btn-outline-primary">ดูทั้งหมด</a>
          </div>
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th>เลขออเดอร์</th>
                    <th>ประเภท</th>
                    <th>สถานะ</th>
                    <th>ยอดรวม</th>
                    <th>เวลา</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${recentOrders.map(function (order) {
      return `
                      <tr>
                        <td>
                          <div class="fw-medium">${shell.escapeHtml(order.order_number)}</div>
                          <small class="text-muted">${shell.escapeHtml(order.contact_name || '-')}</small>
                        </td>
                        <td>
                          <span class="badge bg-light text-dark">
                            ${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))}
                          </span>
                          ${order.table_number ? '<br><small class="text-muted">โต๊ะ ' + shell.escapeHtml(order.table_number) + '</small>' : ''}
                        </td>
                        <td>
                          <span class="badge ${shell.getOrderBadgeClass(order.status)}">
                            ${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}
                          </span>
                        </td>
                        <td>
                          <strong class="text-primary">${shell.formatMoney(order.net_total)}</strong>
                        </td>
                        <td>
                          <small class="text-muted">${shell.formatDateTime(order.opened_at)}</small>
                        </td>
                        <td>
                          <a href="/orders/${order.id}" class="btn btn-sm btn-outline-primary">ดู</a>
                        </td>
                      </tr>
                    `;
    }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : `
        <div class="card shadow-sm">
          <div class="card-body text-center py-5">
            <div class="display-4 mb-3">&#128203;</div>
            <h5 class="text-muted">ยังไม่มีออเดอร์</h5>
            <p class="text-muted mb-3">เริ่มต้นด้วยการเปิดออเดอร์ใหม่</p>
            <a href="/orders/new" class="btn btn-primary">เปิดออเดอร์</a>
          </div>
        </div>
      `}
    `);
  });
};

loadDashboard();
