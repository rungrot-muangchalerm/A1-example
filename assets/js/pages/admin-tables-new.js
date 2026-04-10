var loadAdminTablesNew = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-tables-new-root');
  if (!root) return;

  shell.setHtml(root, `
    <div id="admin-tables-new-alert" class="mb-3"></div>
    
    <div class="row justify-content-center">
      <div class="col-md-8 col-lg-6">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h2 class="h5 fw-bold mb-4">ข้อมูลโต๊ะ</h2>
            
            <form id="admin-tables-new-form">
              <div class="mb-3">
                <label class="form-label">หมายเลขโต๊ะ <span class="text-danger">*</span></label>
                <input type="text" class="form-control" name="table_number" placeholder="เช่น A1, 1, 01" required>
              </div>
              
              <div class="mb-3">
                <label class="form-label">จำนวนที่นั่ง <span class="text-danger">*</span></label>
                <input type="number" class="form-control" name="seat_count" min="1" max="20" value="4" required>
              </div>
              
              <div class="mb-4">
                <label class="form-label">สถานะ</label>
                <select class="form-select" name="is_active">
                  <option value="1">ใช้งาน</option>
                  <option value="0">ปิดใช้งาน</option>
                </select>
              </div>
              
              <div class="d-flex gap-2">
                <a href="/admin/tables" class="btn btn-outline-secondary">ยกเลิก</a>
                <button type="submit" class="btn btn-primary flex-fill">บันทึกโต๊ะ</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `);

  document.getElementById('admin-tables-new-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

    var formData = new FormData(form);
    var data = {
      table_number: String(formData.get('table_number') || '').trim(),
      seat_count: parseInt(formData.get('seat_count') || 0, 10),
      is_active: formData.get('is_active') === '1'
    };

    fetch('/api/admin/tables/save', {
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
        document.getElementById('admin-tables-new-alert').appendChild(alertDiv);
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'บันทึกโต๊ะ';
        return;
      }

      window.location.href = '/admin/tables?success=' + encodeURIComponent('เพิ่มโต๊ะสำเร็จ');
    });
  });
};

loadAdminTablesNew();
