var loadAdminMenuNew = function() {
  var root = document.getElementById('admin-menu-new-root');
  if (!root) return;

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('menu-new-alert-template');
  if (alertFragment) root.appendChild(alertFragment);

  var formFragment = cloneTemplate('menu-new-form-template');
  if (!formFragment) return;

  var form = formFragment.querySelector('#admin-menu-new-form');
  var categorySelect = form.querySelector('.menu-category-select');

  // Load categories
  fetch('/api/admin/menu', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (data.response.ok && data.result.data?.categories) {
      data.result.data.categories.forEach(function (cat) {
        var option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        categorySelect.appendChild(option);
      });
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

    var formData = new FormData(form);

    fetch('/api/admin/menu/save', {
      credentials: 'include',
      method: 'POST',
      body: formData,
    }).then(function (res) {
      return res.json();
    }).then(function (saveResult) {
      if (!saveResult.ok) {
        var alertDiv = document.getElementById('admin-menu-new-alert');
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
        submitBtn.textContent = 'บันทึกเมนู';
        return;
      }

      window.location.href = '/admin/menu?success=' + encodeURIComponent('เพิ่มเมนูสำเร็จ');
    });
  });

  root.appendChild(formFragment);
};

loadAdminMenuNew();
