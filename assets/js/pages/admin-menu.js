var loadAdminMenu = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-menu-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูลเมนู...</p>
      </div>
    </div>
  `);

  fetch('/api/admin/menu', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json();
  }).then(function (result) {
    if (!result.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(result.message || 'โหลดข้อมูลเมนูไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var menuItems = result.data?.menuItems || [];

    shell.setHtml(root, `
      <div id="admin-menu-alert" class="mb-3"></div>
      
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="h5 fw-bold mb-3">รายการเมนูทั้งหมด</h2>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>รูป</th>
                  <th>ชื่อเมนู</th>
                  <th>หมวดหมู่</th>
                  <th>ราคา</th>
                  <th>สถานะ</th>
                  <th style="width: 120px;">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${menuItems.length ? menuItems.map(function (item) {
                  var imageHtml = item.image_path 
                    ? `<img src="${shell.escapeHtml(item.image_path)}" alt="" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">`
                    : `<div class="bg-light d-flex align-items-center justify-content-center" style="width: 60px; height: 60px; border-radius: 8px;"><span class="text-muted small">ไม่มีรูป</span></div>`;
                  return `
                    <tr>
                      <td>${imageHtml}</td>
                      <td>
                        <div class="fw-semibold">${shell.escapeHtml(item.name)}</div>
                        <div class="small text-muted">${shell.escapeHtml(item.description || 'ไม่มีคำอธิบาย')}</div>
                      </td>
                      <td>
                        <span class="badge bg-secondary">${shell.escapeHtml(item.category_name)}</span>
                      </td>
                      <td>
                        <span class="fw-bold text-primary">${shell.formatMoney(item.price)}</span>
                      </td>
                      <td>
                        <div>
                          <span class="badge ${item.is_available ? 'bg-success' : 'bg-warning'}">
                            ${item.is_available ? 'พร้อมขาย' : 'ปิดขาย'}
                          </span>
                        </div>
                        <div class="mt-1">
                          <span class="badge ${item.is_active ? 'bg-success' : 'bg-danger'}">
                            ${item.is_active ? 'ใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div class="d-flex gap-2">
                          <a href="/admin/menu/${item.id}/edit" class="btn btn-sm btn-outline-primary">แก้ไข</a>
                          ${item.is_active ? `
                            <button class="btn btn-sm btn-outline-danger js-menu-deactivate" type="button" data-menu-item-id="${item.id}">
                              ปิด
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="6" class="text-center text-muted py-4">ยังไม่มีเมนูในระบบ</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `);

    // Bind deactivate buttons
    var deactivateButtons = root.querySelectorAll('.js-menu-deactivate');
    for (var i = 0; i < deactivateButtons.length; i++) {
      deactivateButtons[i].addEventListener('click', function () {
        var menuItemId = this.getAttribute('data-menu-item-id');
        if (!confirm('ต้องการปิดใช้งานเมนูนี้?')) return;
        
        fetch('/api/admin/menu/deactivate', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ menu_item_id: menuItemId }),
        }).then(function (res) {
          return res.json();
        }).then(function (saveResult) {
          if (!saveResult.ok) {
            alert(saveResult.message || 'ปิดใช้งานเมนูไม่สำเร็จ');
            return;
          }
          window.location.reload();
        });
      });
    }
  });
};

loadAdminMenu();
