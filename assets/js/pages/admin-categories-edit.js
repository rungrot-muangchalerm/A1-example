var loadAdminCategoriesEdit = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-categories-edit-root');
  if (!root) return;

  var categoryId = root.getAttribute('data-category-id');
  if (!categoryId) {
    shell.setHtml(root, '<div class="alert alert-danger">ไม่พบรหัสหมวดหมู่</div>');
    return;
  }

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
      shell.setHtml(root, '<div class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</div>');
      return;
    }

    var categories = result.data?.categories || [];
    var category = categories.find(function (c) { return String(c.id) === String(categoryId); });
    
    if (!category) {
      shell.setHtml(root, '<div class="alert alert-danger">ไม่พบหมวดหมู่นี้</div>');
      return;
    }

    shell.setHtml(root, `
      <div id="admin-categories-edit-alert" class="mb-3"></div>
      
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="card shadow-sm">
            <div class="card-body p-4">
              <h2 class="h5 fw-bold mb-4">ข้อมูลหมวดหมู่</h2>
              
              <form id="admin-categories-edit-form">
                <input type="hidden" name="category_id" value="${category.id}">
                
                <div class="mb-3">
                  <label class="form-label">ชื่อหมวดหมู่ <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" name="name" value="${shell.escapeHtml(category.name)}" required>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">ลำดับการแสดงผล</label>
                  <input type="number" class="form-control" name="sort_order" min="0" value="${category.sort_order || 0}">
                  <div class="form-text">เลขน้อยแสดงก่อน</div>
                </div>
                
                <div class="mb-4">
                  <label class="form-label">สถานะ</label>
                  <select class="form-select" name="is_active">
                    <option value="1" ${category.is_active ? 'selected' : ''}>ใช้งาน</option>
                    <option value="0" ${!category.is_active ? 'selected' : ''}>ปิดใช้งาน</option>
                  </select>
                </div>
                
                <div class="d-flex gap-2">
                  <a href="/admin/categories" class="btn btn-outline-secondary">ยกเลิก</a>
                  <button type="submit" class="btn btn-primary flex-fill">บันทึกข้อมูล</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `);

    document.getElementById('admin-categories-edit-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

      var formData = new FormData(form);
      var data = {
        category_id: parseInt(formData.get('category_id') || 0, 10),
        name: String(formData.get('name') || '').trim(),
        sort_order: parseInt(formData.get('sort_order') || 0, 10),
        is_active: formData.get('is_active') === '1'
      };

      fetch('/api/admin/categories/save', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
        if (!saveResult.ok) {
          var alertDiv = document.createElement('div');
          alertDiv.className = 'alert alert-danger alert-dismissible fade show';
          alertDiv.innerHTML = shell.escapeHtml(saveResult.message || 'บันทึกไม่สำเร็จ') + '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
          document.getElementById('admin-categories-edit-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'บันทึกข้อมูล';
          return;
        }

        window.location.href = '/admin/categories?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });
  });
};

loadAdminCategoriesEdit();
