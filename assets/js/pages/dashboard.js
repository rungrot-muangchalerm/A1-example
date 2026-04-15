document.getElementById('dashboard').classList.add('active');
fetch('/api/dashboard/summary', {
  method: 'GET',
  credentials: 'include'
}).then(res => res.json()).then(data => {
  document.getElementById('active_users').innerText = data.active_users || '0';
  document.getElementById('active_menu_items').innerText = data.active_menu_items || '0';
  document.getElementById('today_orders').innerText = data.today_orders || '0';
  document.getElementById('today_sales').innerText = data.today_sales || '0';
})