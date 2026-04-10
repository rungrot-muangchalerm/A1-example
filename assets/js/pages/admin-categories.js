var loadAdminCategories = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-categories-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูลหมวดหมู่...</p>
      </div>
    </div>
  `);

  fetch('/api/admin/categories', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json();
  }).then(function (result) {
    if (!result.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(result.message || 'โหลดข้อมูลหมวดหมู่ไม่สำเร็จ')}
        </div>
      `);
      return;
    }

    var categories = result.data?.categories || [];

    shell.setHtml(root, `
      <div id="admin-categories-alert" class="mb-3"></div>
      
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="h5 fw-bold mb-3">รายการหมวดหมู่</h2>
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>ชื่อหมวดหมู่</th>
                  <th>ลำดับ</th>
                  <th>สถานะ</th>
                  <th style="width: 120px;">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${categories.length ? categories.map(function (category) {
                  return `
                    <tr>
                      <td>
                        <div class="fw-semibold">${shell.escapeHtml(category.name)}</div>
                      </td>
                      <td>${shell.escapeHtml(category.sort_order)}</td>
                      <td>
                        <span class="badge ${category.is_active ? 'bg-success' : 'bg-danger'}">
                          ${category.is_active ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td>
                        <div class="d-flex gap-2">
                          <a href="/admin/categories/${category.id}/edit" class="btn btn-sm btn-outline-primary">แก้ไข</a>
                          ${category.is_active ? `
                            <button class="btn btn-sm btn-outline-danger js-category-deactivate" type="button" data-category-id="${category.id}">
                              ปิด
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') : `
                  <tr>
                    <td colspan="4" class="text-center text-muted py-4">ยังไม่มีหมวดหมู่ในระบบ</td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `);

    // Bind deactivate buttons
    var deactivateButtons = root.querySelectorAll('.js-category-deactivate');
    for (var i = 0; i < deactivateButtons.length; i++) {
      deactivateButtons[i].addEventListener('click', function () {
        var categoryId = this.getAttribute('data-category-id');
        if (!confirm('ต้องการปิดใช้งานหมวดหมู่นี้?')) return;
        
        fetch('/api/admin/categories/deactivate', {
          credentials: 'include',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category_id: categoryId }),
        }).then(function (res) {
          return res.json();
        }).then(function (saveResult) {
          if (!saveResult.ok) {
            alert(saveResult.message || 'ปิดใช้งานหมวดหมู่ไม่สำเร็จ');
            return;
          }
          window.location.reload();
        });
      });
    }
  });
};

loadAdminCategories();
