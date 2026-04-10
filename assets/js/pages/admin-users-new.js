var loadAdminUsersNew = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-users-new-root');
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

  fetch('/api/admin/users', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json();
  }).then(function (result) {
    if (!result.ok) {
      shell.setHtml(root, '<div class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</div>');
      return;
    }

    var roles = result.data?.roles || [];

    shell.setHtml(root, `
      <div id="admin-users-new-alert" class="mb-3"></div>
      
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="card shadow-sm">
            <div class="card-body p-4">
              <h2 class="h5 fw-bold mb-4">ข้อมูลผู้ใช้</h2>
              
              <form id="admin-users-new-form">
                <div class="mb-3">
                  <label class="form-label">บทบาท <span class="text-danger">*</span></label>
                  <select class="form-select" name="role" required>
                    <option value="">เลือกบทบาท</option>
                    ${roles.map(function (r) {
                      return `<option value="${shell.escapeHtml(r.name)}">${shell.escapeHtml(r.display_name)}</option>`;
                    }).join('')}
                  </select>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">ชื่อผู้ใช้ <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" name="username" placeholder="ใช้สำหรับเข้าสู่ระบบ" required>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">รหัสผ่าน <span class="text-danger">*</span></label>
                  <input type="password" class="form-control" name="password" placeholder="อย่างน้อย 6 ตัวอักษร" required minlength="6">
                </div>
                
                <div class="mb-3">
                  <label class="form-label">ชื่อที่แสดง <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" name="display_name" placeholder="ชื่อที่แสดงในระบบ" required>
                </div>
                
                <div class="mb-4">
                  <label class="form-label">เบอร์โทรศัพท์</label>
                  <input type="tel" class="form-control" name="phone" placeholder="เช่น 0812345678">
                </div>
                
                <div class="d-flex gap-2">
                  <a href="/admin/users" class="btn btn-outline-secondary">ยกเลิก</a>
                  <button type="submit" class="btn btn-primary flex-fill">บันทึกผู้ใช้</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `);

    document.getElementById('admin-users-new-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

      var formData = new FormData(form);
      var data = {
        role: String(formData.get('role') || '').trim(),
        username: String(formData.get('username') || '').trim(),
        password: String(formData.get('password') || ''),
        display_name: String(formData.get('display_name') || '').trim(),
        phone: String(formData.get('phone') || '').trim()
      };

      fetch('/api/admin/users/save', {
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
          document.getElementById('admin-users-new-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'บันทึกผู้ใช้';
          return;
        }

        window.location.href = '/admin/users?success=' + encodeURIComponent('เพิ่มผู้ใช้สำเร็จ');
      });
    });
  });
};

loadAdminUsersNew();
