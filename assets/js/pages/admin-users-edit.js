const userId = window.location.pathname.split('/')[3];

loadUserEdit();

function saveUserEdit() {
  var submitBtn = document.getElementById('save-user-edit-btn');

  submitBtn.disabled = true;
  submitBtn.textContent = 'กำลังบันทึก...';

  fetch(`/api/admin/users/save/${userId}`, {
    credentials: 'include',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      role: document.getElementById('user-role').value,
      display_name: document.getElementById('user-display-name').value,
      phone: document.getElementById('user-phone').value,
      is_active: document.getElementById('user-is-active').value,
      password: document.getElementById('user-password').value
    })
  }).then(res => res.json()).then(data => {
    if (data.ok) {
      document.getElementById('user-password').value = '';
      loadUserEdit();
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'บันทึกข้อมูล';
  });
}

function loadUserEdit() {
  fetch(`/api/user/${userId}`, {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    document.getElementById('user-role').value = data.role || '';
    document.getElementById('user-username').value = data.username || '';
    document.getElementById('user-display-name').value = data.display_name || '';
    document.getElementById('user-phone').value = data.phone || '';
    document.getElementById('user-is-active').value = data.is_active ? '1' : '0';
  });
}
