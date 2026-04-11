var loadAdminUsersEdit = function () {
  var shell = window.AppShell;
  var root = document.getElementById('admin-users-edit-root');
  if (!root) return;

  var userId = root.getAttribute('data-user-id');
  if (!userId) {
    showError('ไม่พบรหัสผู้ใช้');
    return;
  }

  // Helper to clone template from root
  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  function showError(message) {
    var errorFragment = cloneTemplate('users-edit-error-template');
    if (errorFragment) {
      errorFragment.querySelector('.alert').textContent = message;
      root.appendChild(errorFragment);
    }
  }

  // Show alert container
  var alertFragment = cloneTemplate('users-edit-alert-template');
  if (alertFragment) {
    root.appendChild(alertFragment);
  }

  // Show form
  var formFragment = cloneTemplate('users-edit-form-template');
  if (!formFragment) return;

  var form = formFragment.querySelector('#admin-users-edit-form');
  var roleSelect = form.querySelector('select[name="role"]');
  var usernameInput = form.querySelector('.username-input');
  var displayNameInput = form.querySelector('input[name="display_name"]');
  var phoneInput = form.querySelector('input[name="phone"]');
  var isActiveSelect = form.querySelector('select[name="is_active"]');
  var userIdInput = form.querySelector('input[name="user_id"]');

  // Load data
  fetch('/api/admin/users', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      showError('โหลดข้อมูลไม่สำเร็จ');
      return;
    }

    var users = data.result.data?.users || [];
    var roles = data.result.data?.roles || [];
    var user = users.find(function (u) { return String(u.id) === String(userId); });

    if (!user) {
      showError('ไม่พบผู้ใช้นี้');
      return;
    }

    // Populate roles
    roles.forEach(function (role) {
      var option = document.createElement('option');
      option.value = role.name;
      option.textContent = role.display_name;
      if (user.role === role.name) option.selected = true;
      roleSelect.appendChild(option);
    });

    // Set values
    userIdInput.value = user.id;
    usernameInput.value = user.username || '';
    displayNameInput.value = user.display_name || '';
    phoneInput.value = user.phone || '';
    isActiveSelect.value = user.is_active ? '1' : '0';

    // Bind submit
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึก...';

      var formData = new FormData(form);
      var data = {
        user_id: parseInt(formData.get('user_id') || 0, 10),
        role: String(formData.get('role') || '').trim(),
        display_name: String(formData.get('display_name') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        is_active: formData.get('is_active') === '1'
      };

      var password = String(formData.get('password') || '').trim();
      if (password) {
        data.password = password;
      }

      fetch('/api/admin/users/save', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
        if (!saveResult.ok) {
          var alertDiv = document.getElementById('admin-users-edit-alert');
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

        window.location.href = '/admin/users?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });

    root.appendChild(formFragment);
  });
};

loadAdminUsersEdit();
