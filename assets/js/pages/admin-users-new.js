function saveUserNew() {
  document.getElementById('save-user-new-btn').disabled = true;
  document.getElementById('save-user-new-btn').innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

  fetch('/api/admin/users/save', {
    credentials: 'include',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      role: document.getElementById('role').value,
      username: document.getElementById('username').value,
      password: document.getElementById('password').value,
      display_name: document.getElementById('display_name').value,
      phone: document.getElementById('phone').value
    })
  }).then(res => res.json()).then(data => {
    if (data.ok) {
      window.location.href = '/admin/users?success=' + encodeURIComponent('เพิ่มผู้ใช้สำเร็จ');
      return;
    }

    alert(data.message || 'บันทึกไม่สำเร็จ');
    document.getElementById('save-user-new-btn').disabled = false;
    document.getElementById('save-user-new-btn').innerHTML = 'บันทึกผู้ใช้';
  });
}
