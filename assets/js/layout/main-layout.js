fetch('/api/auth/me', {
  method: 'GET',
  credentials: 'include'
}).then(res => res.json()).then(data => {
  // console.log(data);
  if (data.message === 'ไม่ได้เข้าสู่ระบบ') {
    document.getElementById('logout').classList.add('d-none');
    return;
  }
  if (data.role === 'admin') {
    // console.log('ผู้ใช้เป็นแอดมิน');
    document.getElementById('dashboard').classList.remove('d-none');
    document.getElementById('users').classList.remove('d-none');
    document.getElementById('categories').classList.remove('d-none');
    document.getElementById('menu').classList.remove('d-none');
    document.getElementById('tables').classList.remove('d-none');
    document.getElementById('orders').classList.remove('d-none');
    document.getElementById('orders-list').classList.remove('d-none');
    document.getElementById('kitchen').classList.remove('d-none');
    document.getElementById('reports').classList.remove('d-none');
    document.getElementById('customer-menu').classList.remove('d-none');
    document.getElementById('customer-orders').classList.remove('d-none');

    document.getElementById('register').classList.add('d-none');
    document.getElementById('login').classList.add('d-none');
    document.getElementById('usernamea').classList.remove('d-none');
    document.getElementById('main-nav-user-name').textContent = data.display_name || data.username;
    document.getElementById('main-nav-user-role').textContent = '(' + data.role + ')';
    document.getElementById('logout').classList.remove('d-none');
    document.getElementById('logout').classList.remove('d-none');
  }
  if (data.role === 'staff') {
    console.log('ผู้ใช้เป็นพนักงานรับออเดอร์');
    document.getElementById('dashboard').classList.remove('d-none');
    document.getElementById('tables').classList.remove('d-none');
    document.getElementById('orders').classList.remove('d-none');
    document.getElementById('orders-list').classList.remove('d-none');
    document.getElementById('kitchen').classList.remove('d-none');
    document.getElementById('customer-menu').classList.remove('d-none');
    document.getElementById('customer-orders').classList.remove('d-none');

    document.getElementById('register').classList.add('d-none');
    document.getElementById('login').classList.add('d-none');
    document.getElementById('usernamea').classList.remove('d-none');
    document.getElementById('main-nav-user-name').textContent = data.display_name || data.username;
    document.getElementById('main-nav-user-role').textContent = '(' + data.role + ')';
    document.getElementById('logout').classList.remove('d-none');
    document.getElementById('logout').classList.remove('d-none');
  }
  if (data.role === 'cashier') {
    console.log('ผู้ใช้เป็นแคชเชียร์');
    document.getElementById('dashboard').classList.remove('d-none');
    document.getElementById('orders').classList.remove('d-none');
    document.getElementById('orders-list').classList.remove('d-none');
    document.getElementById('reports').classList.remove('d-none');
    document.getElementById('customer-menu').classList.remove('d-none');
    document.getElementById('customer-orders').classList.remove('d-none');

    document.getElementById('register').classList.add('d-none');
    document.getElementById('login').classList.add('d-none');
    document.getElementById('usernamea').classList.remove('d-none');
    document.getElementById('main-nav-user-name').textContent = data.display_name || data.username;
    document.getElementById('main-nav-user-role').textContent = '(' + data.role + ')';
    document.getElementById('logout').classList.remove('d-none');
    document.getElementById('logout').classList.remove('d-none');
  }
  if (data.role === 'kitchen') {
    console.log('ผู้ใช้เป็นครัว');
    document.getElementById('orders-list').classList.remove('d-none');
    document.getElementById('kitchen').classList.remove('d-none');

    document.getElementById('register').classList.add('d-none');
    document.getElementById('login').classList.add('d-none');
    document.getElementById('usernamea').classList.remove('d-none');
    document.getElementById('main-nav-user-name').textContent = data.display_name || data.username;
    document.getElementById('main-nav-user-role').textContent = '(' + data.role + ')';
    document.getElementById('logout').classList.remove('d-none');
    document.getElementById('logout').classList.remove('d-none');
  }
  if (data.role === 'customer') {
    console.log('ผู้ใช้เป็นลูกค้า');
    document.getElementById('customer-menu').classList.remove('d-none');
    document.getElementById('customer-orders').classList.remove('d-none');

    document.getElementById('register').classList.add('d-none');
    document.getElementById('login').classList.add('d-none');
    document.getElementById('usernamea').classList.remove('d-none');
    document.getElementById('main-nav-user-name').textContent = data.display_name || data.username;
    document.getElementById('main-nav-user-role').textContent = '(' + data.role + ')';
    document.getElementById('logout').classList.remove('d-none');
    document.getElementById('logout').classList.remove('d-none');
  }
});

function logout() {
  fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include'
  }).then(res => res.json()).then(data => {
    console.log(data);
    location.reload();
  });
}
