function login() {
  document.getElementById('login-btn').disabled = true;
  fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: document.getElementById('username').value,
      password: document.getElementById('password').value
    })
  }).then(res => res.json()).then(data => {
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
    alert(data.message || 'เข้าสู่ระบบไม่สำเร็จ');
    document.getElementById('login-btn').disabled = false;
    document.getElementById('login-btn').innerHTML = 'เข้าสู่ระบบ';
  });
}
