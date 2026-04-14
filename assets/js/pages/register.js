function register() {
  if (document.getElementById('password').value !== document.getElementById('confirm_password').value) {
    alert('รหัสผ่านไม่ตรงกัน');
    return;
  }

  document.getElementById('register-btn').disabled = true;
  document.getElementById('register-btn').innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังสมัคร...';

  fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: document.getElementById('username').value,
      password: document.getElementById('password').value,
      confirm_password: document.getElementById('confirm_password').value,
      display_name: document.getElementById('display_name').value,
      phone: document.getElementById('phone').value
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.user) {
        if (data.user.role === 'customer') {
          window.location.href = '/customer/menu';
          return;
        }
        if (data.user.role === 'kitchen') {
          window.location.href = '/kitchen';
          return;
        }
        if (data.user.role === 'admin') {
          window.location.href = '/dashboard';
          return;
        }
        if (data.user.role === 'staff') {
          window.location.href = '/dashboard';
          return;
        }
        if (data.user.role === 'cashier') {
          window.location.href = '/dashboard';
          return;
        }
        window.location.href = '/';
        return;
      }
      alert(data.message || 'สมัครสมาชิกไม่สำเร็จ');
      document.getElementById('register-btn').disabled = false;
      document.getElementById('register-btn').innerHTML = 'สมัครสมาชิก';
    });
}
