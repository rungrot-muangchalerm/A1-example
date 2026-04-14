function loadAdminCategories() {
  var root = document.getElementById('admin-categories-root');
  if (!root) {
    return;
  }

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) {
      return null;
    }
    return template.content.cloneNode(true);
  }

  function clearContent() {
    var children = root.children;
    for (var i = children.length - 1; i >= 0; i--) {
      if (children[i].tagName !== 'TEMPLATE') {
        root.removeChild(children[i]);
      }
    }
  }

  clearContent();
  var loadingFragment = cloneTemplate('categories-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/admin/categories', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    clearContent();

    if (!data.ok) {
      var errorFragment = cloneTemplate('categories-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) {
          msgEl.textContent = data.message || 'โหลดข้อมูลหมวดหมู่ไม่สำเร็จ';
        }
        root.appendChild(errorFragment);
      }
      return;
    }

    var categories = data.data?.categories || [];

    if (categories.length === 0) {
      var emptyFragment = cloneTemplate('categories-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    var tableFragment = cloneTemplate('categories-table-template');
    if (!tableFragment) {
      return;
    }

    var tbody = tableFragment.querySelector('.categories-tbody');
    if (!tbody) {
      return;
    }

    categories.forEach(function (category) {
      var rowFragment = cloneTemplate('category-row-template');
      if (!rowFragment) {
        return;
      }

      var nameEl = rowFragment.querySelector('.category-name');
      if (nameEl) {
        nameEl.textContent = category.name || '';
      }

      var sortEl = rowFragment.querySelector('.category-sort-order');
      if (sortEl) {
        sortEl.textContent = category.sort_order || 0;
      }

      var statusEl = rowFragment.querySelector('.category-status-badge');
      if (statusEl) {
        statusEl.textContent = category.is_active ? 'ใช้งาน' : 'ปิดใช้งาน';
        statusEl.classList.add(category.is_active ? 'bg-success' : 'bg-danger');
      }

      var editLink = rowFragment.querySelector('.category-edit-link');
      if (editLink) {
        editLink.href = '/admin/categories/' + category.id + '/edit';
      }

      var deactivateBtn = rowFragment.querySelector('.category-deactivate-btn');
      if (deactivateBtn && category.is_active) {
        deactivateBtn.style.display = 'inline-block';
        deactivateBtn.addEventListener('click', function () {
          if (!confirm('ต้องการปิดใช้งานหมวดหมู่นี้?')) {
            return;
          }

          fetch('/api/admin/categories/deactivate', {
            credentials: 'include',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category_id: category.id })
          }).then(res => res.json()).then(saveResult => {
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
}

loadAdminCategories();
