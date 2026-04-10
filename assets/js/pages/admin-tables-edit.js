var loadAdminTablesEdit = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-tables-edit-root');
  if (!root) return;

  var tableId = root.getAttribute('data-table-id');
  if (!tableId) {
    shell.setHtml(root, '<div class="alert alert-danger">ไม่พบรหัสโต๊ะ</div>');
    return;
  }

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
      shell.setHtml(root, '<div class="alert alert-danger">โหลดข้อมูลไม่สำเร็จ</div>');
      return;
    }

    var tables = result.data?.tables || [];
    var table = tables.find(function (t) { return String(t.id) === String(tableId); });
    
    if (!table) {
      shell.setHtml(root, '<div class="alert alert-danger">ไม่พบโต๊ะนี้</div>');
      return;
    }

    shell.setHtml(root, `
      <div id="admin-tables-edit-alert" class="mb-3"></div>
      
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-6">
          <div class="card shadow-sm">
            <div class="card-body p-4">
              <h2 class="h5 fw-bold mb-4">ข้อมูลโต๊ะ</h2>
              
              <form id="admin-tables-edit-form">
                <input type="hidden" name="table_id" value="${table.id}">
                
                <div class="mb-3">
                  <label class="form-label">หมายเลขโต๊ะ <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" name="table_number" value="${shell.escapeHtml(table.table_number)}" required>
                </div>
                
                <div class="mb-3">
                  <label class="form-label">จำนวนที่นั่ง <span class="text-danger">*</span></label>
                  <input type="number" class="form-control" name="seat_count" min="1" max="20" value="${table.seat_count}" required>
                </div>
                
                <div class="mb-4">
                  <label class="form-label">สถานะ</label>
                  <select class="form-select" name="is_active">
                    <option value="1" ${table.is_active ? 'selected' : ''}>ใช้งาน</option>
                    <option value="0" ${!table.is_active ? 'selected' : ''}>ปิดใช้งาน</option>
                  </select>
                </div>
                
                <div class="d-flex gap-2">
                  <a href="/admin/tables" class="btn btn-outline-secondary">ยกเลิก</a>
                  <button type="submit" class="btn btn-primary flex-fill">บันทึกข้อมูล</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `);

    document.getElementById('admin-tables-edit-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var form = event.currentTarget;
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

      var formData = new FormData(form);
      var data = {
        table_id: parseInt(formData.get('table_id') || 0, 10),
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
          document.getElementById('admin-tables-edit-alert').appendChild(alertDiv);
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'บันทึกข้อมูล';
          return;
        }

        window.location.href = '/admin/tables?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });
  });
};

loadAdminTablesEdit();
