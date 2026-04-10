var loadAdminMenuNew = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-menu-new-root');
  if (!root) return;

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดข้อมูล...</p>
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
      shell.setHtml(root, '<div class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</div>');
      return;
    }

    var categories = result.data?.categories || [];

    shell.setHtml(root, `
      <div id="admin-menu-new-alert" class="mb-3"></div>
      
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="card shadow-sm">
            <div class="card-body p-4">
              <h2 class="h5 fw-bold mb-4">ข้อมูลเมนู</h2>
              
              <form id="admin-menu-new-form" enctype="multipart/form-data">
                <div class="mb-3">
                  <label class="form-label">หมวดหมู่ <span class="text-danger">*</span></label>
                  <select class="form-select" name="category_id" required>
                    <option value="">เลือกหมวดหมู่</option>
                    ${categories.map(function (cat) {
                      return `<option value="${cat.id}">${shell.escapeHtml(cat.name)}</option>`;
                    }).join('')}
                  </select>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">ชื่อเมนู <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" name="name" placeholder="เช่น ข้าวผัดไก่" required>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">ราคา <span class="text-danger">*</span></label>
                  <div class="input-group">
                    <input type="number" class="form-control" name="price" step="0.01" min="0.01" placeholder="0.00" required>
                    <span class="input-group-text">บาท</span>
                  </div>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">รายละเอียด</label>
                  <textarea class="form-control" name="description" rows="3" placeholder="คำอธิบายเกี่ยวกับเมนู"></textarea>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">รูปภาพ</label>
                  <input type="file" class="form-control" name="image" accept="image/*">
                </div>
                
                <div class="row mb-4">
                  <div class="col-md-6">
                    <label class="form-label">สถานะขาย</label>
                    <select class="form-select" name="is_available">
                      <option value="1">พร้อมขาย</option>
                      <option value="0">ปิดขาย</option>
                    </select>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">สถานะระบบ</label>
                    <select class="form-select" name="is_active">
                      <option value="1">ใช้งาน</option>
                      <option value="0">ปิดใช้งาน</option>
                    </select>
                  </div>
                </div>
                
                <div class="d-flex gap-2">
                  <a href="/admin/menu" class="btn btn-outline-secondary">ยกเลิก</a>
                  <button type="submit" class="btn btn-primary flex-fill">บันทึกเมนู</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `);

    document.getElementById('admin-menu-new-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

      var formData = new FormData(form);

      fetch('/api/admin/menu/save', {
        credentials: 'include',
        method: 'POST',
        body: formData,
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
        if (!saveResult.ok) {
          var alertDiv = document.createElement('div');
          alertDiv.className = 'alert alert-danger alert-dismissible fade show';
          alertDiv.innerHTML = shell.escapeHtml(saveResult.message || 'บันทึกไม่สำเร็จ') + '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
          document.getElementById('admin-menu-new-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'บันทึกเมนู';
          return;
        }

        window.location.href = '/admin/menu?success=' + encodeURIComponent('เพิ่มเมนูสำเร็จ');
      });
    });
  });
};

loadAdminMenuNew();
