function loadAdminCategoriesEdit() {
  var root = document.getElementById('admin-categories-edit-root');
  if (!root) {
    return;
  }

  var categoryId = root.getAttribute('data-category-id');
  if (!categoryId) {
    var errorFragment = cloneTemplate('categories-edit-error-template');
    if (errorFragment) {
      errorFragment.querySelector('.alert').textContent = 'ไม่พบรหัสหมวดหมู่';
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

  var alertFragment = cloneTemplate('categories-edit-alert-template');
  if (alertFragment) {
    root.appendChild(alertFragment);
  }

  var formFragment = cloneTemplate('categories-edit-form-template');
  if (!formFragment) {
    return;
  }

  var form = formFragment.querySelector('#admin-categories-edit-form');

  fetch('/api/admin/categories', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var errorFrag = cloneTemplate('categories-edit-error-template');
      if (errorFrag) {
        errorFrag.querySelector('.alert').textContent = data.message || 'โหลดข้อมูลไม่สำเร็จ';
        root.appendChild(errorFrag);
      }
      return;
    }

    var categories = data.data?.categories || [];
    var category = categories.find(function (c) { return String(c.id) === String(categoryId); });

    if (!category) {
      var notFoundFrag = cloneTemplate('categories-edit-error-template');
      if (notFoundFrag) {
        notFoundFrag.querySelector('.alert').textContent = 'ไม่พบหมวดหมู่นี้';
        root.appendChild(notFoundFrag);
      }
      return;
    }

    form.querySelector('input[name="category_id"]').value = category.id;
    form.querySelector('input[name="name"]').value = category.name || '';
    form.querySelector('input[name="sort_order"]').value = category.sort_order || 0;
    form.querySelector('select[name="is_active"]').value = category.is_active ? '1' : '0';

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึก...';

      var formData = new FormData(form);
      var payload = {
        category_id: parseInt(formData.get('category_id') || 0, 10),
        name: String(formData.get('name') || '').trim(),
        sort_order: parseInt(formData.get('sort_order') || 0, 10),
        is_active: formData.get('is_active') === '1'
      };

      fetch('/api/admin/categories/save', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(res => res.json()).then(saveResult => {
        if (!saveResult.ok) {
          var alertDiv = document.getElementById('admin-categories-edit-alert');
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

        window.location.href = '/admin/categories?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });

    root.appendChild(formFragment);
  });
}

loadAdminCategoriesEdit();
