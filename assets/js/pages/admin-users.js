var loadAdminUsers = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-users-root');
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
  var loadingFragment = cloneTemplate('users-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/admin/users', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    clearContent();

    if (!data.response.ok) {
      var errorFragment = cloneTemplate('users-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) msgEl.textContent = data.result.message || 'โหลดข้อมูลผู้ใช้ไม่สำเร็จ';
        root.appendChild(errorFragment);
      }
      return;
    }

    var users = data.result.data?.users || [];

    if (users.length === 0) {
      var emptyFragment = cloneTemplate('users-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    // Build table
    var tableFragment = cloneTemplate('users-table-template');
    if (!tableFragment) return;

    var tbody = tableFragment.querySelector('.users-tbody');
    if (!tbody) return;

    users.forEach(function (user) {
      var rowFragment = cloneTemplate('user-row-template');
      if (!rowFragment) return;

      // Set display name and username
      var displayNameEl = rowFragment.querySelector('.user-display-name');
      if (displayNameEl) displayNameEl.textContent = user.display_name || '';

      var usernameEl = rowFragment.querySelector('.user-username');
      if (usernameEl) usernameEl.textContent = user.username || '';

      // Set role
      var roleEl = rowFragment.querySelector('.user-role');
      if (roleEl) roleEl.textContent = user.role_display_name || user.role || '';

      // Set status
      var statusEl = rowFragment.querySelector('.user-status-badge');
      if (statusEl) {
        statusEl.textContent = user.is_active ? 'ใช้งาน' : 'ปิดใช้งาน';
        statusEl.classList.add(user.is_active ? 'bg-success' : 'bg-danger');
      }

      // Set edit link
      var editLink = rowFragment.querySelector('.user-edit-link');
      if (editLink) {
        editLink.href = '/admin/users/' + user.id + '/edit';
      }

      // Set deactivate button
      var deactivateBtn = rowFragment.querySelector('.user-deactivate-btn');
      if (deactivateBtn && user.is_active) {
        deactivateBtn.style.display = 'inline-block';
        deactivateBtn.setAttribute('data-user-id', user.id);
        deactivateBtn.addEventListener('click', function () {
          if (!confirm('ต้องการปิดใช้งานผู้ใช้นี้?')) return;
          
          fetch('/api/admin/users/deactivate', {
            credentials: 'include',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: user.id }),
          }).then(function (res) {
            return res.json();
          }).then(function (saveResult) {
            if (!saveResult.ok) {
              alert(saveResult.message || 'ปิดใช้งานผู้ใช้ไม่สำเร็จ');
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

loadAdminUsers();
