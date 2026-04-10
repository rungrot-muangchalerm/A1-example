var loadAdminCategoriesNew = function() {
  var root = document.getElementById('admin-categories-new-root');
  if (!root) return;

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('categories-new-alert-template');
  if (alertFragment) root.appendChild(alertFragment);

  var formFragment = cloneTemplate('categories-new-form-template');
  if (!formFragment) return;

  var form = formFragment.querySelector('#admin-categories-new-form');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังบันทึก...';

    var formData = new FormData(form);
    var data = {
      name: String(formData.get('name') || '').trim(),
      sort_order: parseInt(formData.get('sort_order') || 0, 10),
      is_active: formData.get('is_active') === '1'
    };

    fetch('/api/admin/categories/save', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(function (res) {
      return res.json();
    }).then(function (saveResult) {
      if (!saveResult.ok) {
        var alertDiv = document.getElementById('admin-categories-new-alert');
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
        submitBtn.textContent = 'บันทึกหมวดหมู่';
        return;
      }

      window.location.href = '/admin/categories?success=' + encodeURIComponent('เพิ่มหมวดหมู่สำเร็จ');
    });
  });

  root.appendChild(formFragment);
};

loadAdminCategoriesNew();
