var loadAdminTablesNew = function() {
  var root = document.getElementById('admin-tables-new-root');
  if (!root) return;

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('tables-new-alert-template');
  if (alertFragment) root.appendChild(alertFragment);

  var formFragment = cloneTemplate('tables-new-form-template');
  if (!formFragment) return;

  var form = formFragment.querySelector('#admin-tables-new-form');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังบันทึก...';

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
        var alertDiv = document.getElementById('admin-tables-new-alert');
        alertDiv.innerHTML = '';
        var errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger alert-dismissible fade show';
        errorDiv.textContent = saveResult.message || 'บันทึกไม่สำเร็จ';
        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'btn-close';
        closeBtn.setAttribute('data-bs-dismiss', 'alert');
        errorDiv.appendChild(closeBtn);
        alertDiv.appendChild(errorDiv);
        
        submitBtn.disabled = false;
        submitBtn.textContent = 'บันทึกโต๊ะ';
        return;
      }

      window.location.href = '/admin/tables?success=' + encodeURIComponent('เพิ่มโต๊ะสำเร็จ');
    });
  });

  root.appendChild(formFragment);
};

loadAdminTablesNew();
