function loadAdminUsersNew() {
  var root = document.getElementById('admin-users-new-root');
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

  var alertFragment = cloneTemplate('users-new-alert-template');
  if (alertFragment) {
    root.appendChild(alertFragment);
  }

  var formFragment = cloneTemplate('users-new-form-template');
  if (!formFragment) {
    return;
  }

  var roleSelect = formFragment.querySelector('select[name="role"]');

  fetch('/api/admin/users', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (data.ok && data.data?.roles) {
      data.data.roles.forEach(function (role) {
        var option = document.createElement('option');
        option.value = role.name;
        option.textContent = role.display_name;
        roleSelect.appendChild(option);
      });
    }
  });

  var form = formFragment.querySelector('#admin-users-new-form');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'กำลังบันทึก...';

    var formData = new FormData(form);
    var payload = {
      role: String(formData.get('role') || '').trim(),
      username: String(formData.get('username') || '').trim(),
      password: String(formData.get('password') || ''),
      display_name: String(formData.get('display_name') || '').trim(),
      phone: String(formData.get('phone') || '').trim()
    };

    fetch('/api/admin/users/save', {
      credentials: 'include',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(res => res.json()).then(saveResult => {
      if (!saveResult.ok) {
        var alertDiv = document.getElementById('admin-users-new-alert');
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
        submitBtn.textContent = 'บันทึกผู้ใช้';
        return;
      }

      window.location.href = '/admin/users?success=' + encodeURIComponent('เพิ่มผู้ใช้สำเร็จ');
    });
  });

  root.appendChild(formFragment);
}

loadAdminUsersNew();
