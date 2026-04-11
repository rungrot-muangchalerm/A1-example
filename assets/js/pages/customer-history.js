var loadCustomerHistory = function() {
  var shell = window.AppShell;
  var root = document.getElementById('customer-history-root');
  if (!root) return;

  shell.setHtml(root, shell.createLoadingCard('กำลังโหลดประวัติออเดอร์...'));

  fetch('/api/customer/orders', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      shell.showInlineAlert(root, 'danger', data.result.message || 'โหลดประวัติออเดอร์ไม่สำเร็จ');
      return;
    }

    var orders = data.result.data?.orders || [];

    shell.setHtml(root, `
      <section class="card form-card">
        <div class="card-body">
          <h1 class="h3 fw-bold mb-3">ประวัติออเดอร์ของฉัน</h1>
          <div class="table-responsive">
            <table class="table align-middle">
              <thead>
                <tr>
                  <th>เลขที่ออเดอร์</th>
                  <th>ประเภท</th>
                  <th>สถานะ</th>
                  <th>ยอดสุทธิ</th>
                </tr>
              </thead>
              <tbody>
                ${orders.length ? orders.map(function (order) {
                  return `
                    <tr>
                      <td>
                        <a class="text-decoration-none fw-semibold" href="/customer/orders/${order.id}">${shell.escapeHtml(order.order_number)}</a>
                        <div class="muted-note">${shell.formatDateTime(order.opened_at)}</div>
                      </td>
                      <td>${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))}${order.table_number ? ' | โต๊ะ ' + shell.escapeHtml(order.table_number) : ''}</td>
                      <td><span class="badge ${shell.getOrderBadgeClass(order.status)}">${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}</span></td>
                      <td><strong>${shell.formatMoney(order.net_total)}</strong></td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="4" class="text-center text-secondary py-4">ยังไม่มีประวัติออเดอร์</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    `);
  });
};
loadCustomerHistory();
