var loadAdminCategories = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-categories-root');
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
  var loadingFragment = cloneTemplate('categories-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/admin/categories', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    clearContent();

    if (!data.response.ok) {
      var errorFragment = cloneTemplate('categories-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) msgEl.textContent = data.result.message || 'โหลดข้อมูลหมวดหมู่ไม่สำเร็จ';
        root.appendChild(errorFragment);
      }
      return;
    }

    var categories = data.result.data?.categories || [];

    if (categories.length === 0) {
      var emptyFragment = cloneTemplate('categories-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    // Build table
    var tableFragment = cloneTemplate('categories-table-template');
    if (!tableFragment) return;

    var tbody = tableFragment.querySelector('.categories-tbody');
    if (!tbody) return;

    categories.forEach(function (category) {
      var rowFragment = cloneTemplate('category-row-template');
      if (!rowFragment) return;

      // Set name
      var nameEl = rowFragment.querySelector('.category-name');
      if (nameEl) nameEl.textContent = category.name || '';

      // Set sort order
      var sortEl = rowFragment.querySelector('.category-sort-order');
      if (sortEl) sortEl.textContent = category.sort_order || 0;

      // Set status
      var statusEl = rowFragment.querySelector('.category-status-badge');
      if (statusEl) {
        statusEl.textContent = category.is_active ? 'ใช้งาน' : 'ปิดใช้งาน';
        statusEl.classList.add(category.is_active ? 'bg-success' : 'bg-danger');
      }

      // Set edit link
      var editLink = rowFragment.querySelector('.category-edit-link');
      if (editLink) {
        editLink.href = '/admin/categories/' + category.id + '/edit';
      }

      // Set deactivate button
      var deactivateBtn = rowFragment.querySelector('.category-deactivate-btn');
      if (deactivateBtn && category.is_active) {
        deactivateBtn.style.display = 'inline-block';
        deactivateBtn.addEventListener('click', function () {
          if (!confirm('ต้องการปิดใช้งานหมวดหมู่นี้?')) return;
          
          fetch('/api/admin/categories/deactivate', {
            credentials: 'include',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category_id: category.id }),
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

      tbody.appendChild(rowFragment);
    });

    root.appendChild(tableFragment);
  });
};

loadAdminCategories();
