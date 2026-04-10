var loadAdminTables = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-tables-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูลโต๊ะ...</p>
      </div>
    </div>
  `);

  fetch('/api/admin/tables', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json();
  }).then(function (result) {
    if (!result.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(result.message || 'โหลดข้อมูลโต๊ะไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var tables = result.data?.tables || [];

    shell.setHtml(root, `
      <div id="admin-tables-alert" class="mb-3"></div>
      
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="h5 fw-bold mb-3">รายการโต๊ะอาหาร</h2>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>โต๊ะ</th>
                  <th>ที่นั่ง</th>
                  <th>Table Code</th>
                  <th>สถานะ</th>
                  <th style="width: 120px;">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${tables.length ? tables.map(function (table) {
                  return `
                    <tr>
                      <td>
                        <div class="fw-semibold">โต๊ะ ${shell.escapeHtml(table.table_number)}</div>
                      </td>
                      <td>${shell.escapeHtml(table.seat_count)} ที่นั่ง</td>
                      <td>
                        <code class="bg-light px-2 py-1 rounded">${shell.escapeHtml(table.table_code)}</code>
                      </td>
                      <td>
                        <div>
                          <span class="badge ${table.is_active ? 'bg-success' : 'bg-danger'}">
                            ${table.is_active ? 'ใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </div>
                        <div class="mt-1">
                          <span class="badge ${table.is_occupied ? 'bg-warning text-dark' : 'bg-secondary'}">
                            ${table.is_occupied ? 'ไม่ว่าง' : 'ว่าง'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div class="d-flex gap-2">
                          <a href="/admin/tables/${table.id}/edit" class="btn btn-sm btn-outline-primary">แก้ไข</a>
                          ${table.is_active ? `
                            <button class="btn btn-sm btn-outline-danger js-table-deactivate" type="button" data-table-id="${table.id}">
                              ปิด
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="5" class="text-center text-muted py-4">ยังไม่มีโต๊ะในระบบ</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `);

    // Bind deactivate buttons
    var deactivateButtons = root.querySelectorAll('.js-table-deactivate');
    for (var i = 0; i < deactivateButtons.length; i++) {
      deactivateButtons[i].addEventListener('click', function () {
        var tableId = this.getAttribute('data-table-id');
        if (!confirm('ต้องการปิดใช้งานโต๊ะนี้?')) return;
        
        fetch('/api/admin/tables/deactivate', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ table_id: tableId }),
        }).then(function (res) {
          return res.json();
        }).then(function (saveResult) {
          if (!saveResult.ok) {
            alert(saveResult.message || 'ปิดใช้งานโต๊ะไม่สำเร็จ');
            return;
          }
          window.location.reload();
        });
      });
    }
  });
};

loadAdminTables();
