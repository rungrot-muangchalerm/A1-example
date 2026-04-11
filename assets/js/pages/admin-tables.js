var loadAdminTables = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-tables-root');
  if (!root) return;

  // Helper to clone template from root
  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  // Helper to clear rendered content (keep templates)
  function clearContent() {
    var children = root.children;
    for (var i = children.length - 1; i >= 0; i--) {
      if (children[i].tagName !== 'TEMPLATE') {
        root.removeChild(children[i]);
      }
    }
  }

  // Show loading
  clearContent();
  var loadingFragment = cloneTemplate('tables-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/admin/tables', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    clearContent();

    if (!data.response.ok) {
      var errorFragment = cloneTemplate('tables-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) msgEl.textContent = data.result.message || 'โหลดข้อมูลโต๊ะไม่สำเร็จ';
        root.appendChild(errorFragment);
      }
      return;
    }

    var tables = data.result.data?.tables || [];

    if (tables.length === 0) {
      var emptyFragment = cloneTemplate('tables-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    // Build table
    var tableFragment = cloneTemplate('tables-table-template');
    if (!tableFragment) return;

    var tbody = tableFragment.querySelector('.tables-tbody');
    if (!tbody) return;

    tables.forEach(function (table) {
      var rowFragment = cloneTemplate('table-row-template');
      if (!rowFragment) return;

      // Set table number
      var numEl = rowFragment.querySelector('.table-number');
      if (numEl) numEl.textContent = 'โต๊ะ ' + (table.table_number || '');

      // Set seats
      var seatsEl = rowFragment.querySelector('.table-seats');
      if (seatsEl) seatsEl.textContent = (table.seat_count || 0) + ' ที่นั่ง';

      // Set code
      var codeEl = rowFragment.querySelector('.table-code');
      if (codeEl) codeEl.textContent = table.table_code || '';

      // Set active status
      var activeEl = rowFragment.querySelector('.table-active-badge');
      if (activeEl) {
        activeEl.textContent = table.is_active ? 'ใช้งาน' : 'ปิดใช้งาน';
        activeEl.classList.add(table.is_active ? 'bg-success' : 'bg-danger');
      }

      // Set occupied status
      var occEl = rowFragment.querySelector('.table-occupied-badge');
      if (occEl) {
        occEl.textContent = table.is_occupied ? 'ไม่ว่าง' : 'ว่าง';
        occEl.classList.add(table.is_occupied ? 'bg-warning' : 'bg-secondary');
      }

      // Set edit link
      var editLink = rowFragment.querySelector('.table-edit-link');
      if (editLink) {
        editLink.href = '/admin/tables/' + table.id + '/edit';
      }

      // Set deactivate button
      var deactivateBtn = rowFragment.querySelector('.table-deactivate-btn');
      if (deactivateBtn && table.is_active) {
        deactivateBtn.style.display = 'inline-block';
        deactivateBtn.addEventListener('click', function () {
          if (!confirm('ต้องการปิดใช้งานโต๊ะนี้?')) return;
          
          fetch('/api/admin/tables/deactivate', {
            credentials: 'include',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ table_id: table.id }),
          }).then(function (res) {
            return res.json();
          }).then(function (saveResult) {
            if (!saveResult.ok) {
              alert(saveResult.message || 'ปิดใช้งานโต๊ะไม่สำเร็จ');
              return;
            }
            window.location.reload();
          });
        });
      }

      tbody.appendChild(rowFragment);
    });

    root.appendChild(tableFragment);
  });
};

loadAdminTables();
