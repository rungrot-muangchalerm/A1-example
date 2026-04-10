var loadAdminCategoriesNew = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-categories-new-root');
  if (!root) return;

  shell.setHtml(root, `
    <div id="admin-categories-new-alert" class="mb-3"></div>
    
    <div class="row justify-content-center">
      <div class="col-md-8 col-lg-6">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h2 class="h5 fw-bold mb-4">ข้อมูลหมวดหมู่</h2>
            
            <form id="admin-categories-new-form">
              <div class="mb-3">
                <label class="form-label">ชื่อหมวดหมู่ <span class="text-danger">*</span></label>
                <input type="text" class="form-control" name="name" placeholder="เช่น อาหารจานหลัก, เครื่องดื่ม" required>
              </div>
              
              <div class="mb-3">
                <label class="form-label">ลำดับการแสดงผล</label>
                <input type="number" class="form-control" name="sort_order" min="0" value="0">
                <div class="form-text">เลขน้อยแสดงก่อน</div>
              </div>
              
              <div class="mb-4">
                <label class="form-label">สถานะ</label>
                <select class="form-select" name="is_active">
                  <option value="1">ใช้งาน</option>
                  <option value="0">ปิดใช้งาน</option>
                </select>
              </div>
              
              <div class="d-flex gap-2">
                <a href="/admin/categories" class="btn btn-outline-secondary">ยกเลิก</a>
                <button type="submit" class="btn btn-primary flex-fill">บันทึกหมวดหมู่</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `);

  document.getElementById('admin-categories-new-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

    var formData = new FormData(form);
    var data = {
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
        document.getElementById('admin-categories-new-alert').appendChild(alertDiv);
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'บันทึกหมวดหมู่';
        return;
      }

      window.location.href = '/admin/categories?success=' + encodeURIComponent('เพิ่มหมวดหมู่สำเร็จ');
    });
  });
};

loadAdminCategoriesNew();
