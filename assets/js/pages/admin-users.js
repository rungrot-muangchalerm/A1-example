var loadAdminUsers = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-users-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูลผู้ใช้...</p>
      </div>
    </div>
  `);

  fetch('/api/admin/users', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json();
  }).then(function (result) {
    if (!result.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(result.message || 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var users = result.data?.users || [];

    shell.setHtml(root, `
      <div id="admin-users-alert" class="mb-3"></div>
      
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="h5 fw-bold mb-3">รายการผู้ใช้งาน</h2>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>ชื่อผู้ใช้</th>
                  <th>บทบาท</th>
                  <th>สถานะ</th>
                  <th style="width: 120px;">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${users.length ? users.map(function (user) {
                  return `
                    <tr>
                      <td>
                        <div class="fw-semibold">${shell.escapeHtml(user.display_name)}</div>
                        <div class="small text-muted">${shell.escapeHtml(user.username)}</div>
                      </td>
                      <td>
                        <span class="badge bg-secondary">${shell.escapeHtml(user.role_display_name)}</span>
                      </td>
                      <td>
                        <span class="badge ${user.is_active ? 'bg-success' : 'bg-danger'}">
                          ${user.is_active ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td>
                        <div class="d-flex gap-2">
                          <a href="/admin/users/${user.id}/edit" class="btn btn-sm btn-outline-primary">แก้ไข</a>
                          ${user.is_active ? `
                            <button class="btn btn-sm btn-outline-danger js-user-deactivate" type="button" data-user-id="${user.id}">
                              ปิด
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="4" class="text-center text-muted py-4">ยังไม่มีผู้ใช้ในระบบ</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `);

    // Bind deactivate buttons
    var deactivateButtons = root.querySelectorAll('.js-user-deactivate');
    for (var i = 0; i < deactivateButtons.length; i++) {
      deactivateButtons[i].addEventListener('click', function () {
        var userId = this.getAttribute('data-user-id');
        if (!confirm('ต้องการปิดใช้งานผู้ใช้นี้?')) return;
        
        fetch('/api/admin/users/deactivate', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: userId }),
        }).then(function (res) {
          return res.json();
        }).then(function (saveResult) {
          if (!saveResult.ok) {
            alert(saveResult.message || 'ปิดใช้งานผู้ใช้ไม่สำเร็จ');
            return;
          }
          window.location.reload();
        });
      });
    }
  });
};

loadAdminUsers();
