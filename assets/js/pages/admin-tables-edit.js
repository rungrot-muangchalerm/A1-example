function loadAdminTablesEdit() {
  var root = document.getElementById('admin-tables-edit-root');
  if (!root) {
    return;
  }

  var tableId = root.getAttribute('data-table-id');
  if (!tableId) {
    var errorFragment = cloneTemplate('tables-edit-error-template');
    if (errorFragment) {
      errorFragment.querySelector('.alert').textContent = 'ไม่พบรหัสโต๊ะ';
      root.appendChild(errorFragment);
    }
    return;
  }

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) {
      return null;
    }
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('tables-edit-alert-template');
  if (alertFragment) {
    root.appendChild(alertFragment);
  }

  var formFragment = cloneTemplate('tables-edit-form-template');
  if (!formFragment) {
    return;
  }

  var form = formFragment.querySelector('#admin-tables-edit-form');

  fetch('/api/admin/tables', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var errorFrag = cloneTemplate('tables-edit-error-template');
      if (errorFrag) {
        errorFrag.querySelector('.alert').textContent = data.message || 'โหลดข้อมูลไม่สำเร็จ';
        root.appendChild(errorFrag);
      }
      return;
    }

    var tables = data.data?.tables || [];
    var table = tables.find(function (t) { return String(t.id) === String(tableId); });

    if (!table) {
      var notFoundFrag = cloneTemplate('tables-edit-error-template');
      if (notFoundFrag) {
        notFoundFrag.querySelector('.alert').textContent = 'ไม่พบโต๊ะนี้';
        root.appendChild(notFoundFrag);
      }
      return;
    }

    form.querySelector('input[name="table_id"]').value = table.id;
    form.querySelector('input[name="table_number"]').value = table.table_number || '';
    form.querySelector('input[name="seat_count"]').value = table.seat_count || 4;
    form.querySelector('select[name="is_active"]').value = table.is_active ? '1' : '0';

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึก...';

      var formData = new FormData(form);
      var payload = {
        table_id: parseInt(formData.get('table_id') || 0, 10),
        table_number: String(formData.get('table_number') || '').trim(),
        seat_count: parseInt(formData.get('seat_count') || 0, 10),
        is_active: formData.get('is_active') === '1'
      };

      fetch('/api/admin/tables/save', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(res => res.json()).then(saveResult => {
        if (!saveResult.ok) {
          var alertDiv = document.getElementById('admin-tables-edit-alert');
          alertDiv.textContent = '';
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
          submitBtn.textContent = 'บันทึกข้อมูล';
          return;
        }

        window.location.href = '/admin/tables?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });

    root.appendChild(formFragment);
  });
}

loadAdminTablesEdit();
