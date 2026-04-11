var loadDashboard = function () {
  var shell = window.AppShell;
  var root = document.getElementById('dashboard-root');
  if (!root) return;

  function cloneTemplate(id) {
    var tpl = document.getElementById(id);
    if (!tpl) return null;
    return tpl.content.cloneNode(true);
  }

  function clearContent() {
    root.innerHTML = '';
  }

  fetch('/api/dashboard/summary', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    clearContent();

    if (!data.response.ok) {
      var errorFragment = cloneTemplate('dashboard-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) msgEl.textContent = data.result.message || 'โหลดข้อมูลไม่สำเร็จ';
        root.appendChild(errorFragment);
      }
      return;
    }

    var resultData = data.result.data || {};
    var stats = resultData.stats || {};
    var recentOrders = resultData.recentOrders || [];
    var currentUser = shell.context.currentUser || {};

    var roleGreetings = {
      admin: 'ยินดีต้อนรับผู้ดูแลระบบ',
      staff: 'ยินดีต้อนรับพนักงาน',
      cashier: 'ยินดีต้อนรับแคชเชียร์',
      kitchen: 'ยินดีต้อนรับพ่อครัว',
      customer: 'ยินดีต้อนรับ'
    };

    var greeting = roleGreetings[currentUser.role] || 'ยินดีต้อนรับ';

    var welcomeFragment = cloneTemplate('dashboard-welcome-template');
    if (welcomeFragment) {
      var greetingEl = welcomeFragment.querySelector('.greeting');
      var userInfoEl = welcomeFragment.querySelector('.user-info');
      if (greetingEl) greetingEl.textContent = greeting;
      if (userInfoEl) userInfoEl.textContent = shell.escapeHtml(currentUser.display_name || '') + ' - ร้านอาหารบ้านสวน พร้อมให้บริการคุณ';
      root.appendChild(welcomeFragment);
    }

    var actionsFragment = cloneTemplate('dashboard-actions-template');
    if (actionsFragment) {
      if (currentUser.role === 'customer') {
        var customerMenu = actionsFragment.querySelector('.action-customer-menu');
        var customerHistory = actionsFragment.querySelector('.action-customer-history');
        if (customerMenu) customerMenu.style.display = 'block';
        if (customerHistory) customerHistory.style.display = 'block';
      }
      if (['admin', 'staff', 'cashier'].includes(currentUser.role)) {
        var ordersNew = actionsFragment.querySelector('.action-orders-new');
        var ordersList = actionsFragment.querySelector('.action-orders-list');
        if (ordersNew) ordersNew.style.display = 'block';
        if (ordersList) ordersList.style.display = 'block';
      }
      if (['admin', 'kitchen', 'staff'].includes(currentUser.role)) {
        var kitchen = actionsFragment.querySelector('.action-kitchen');
        if (kitchen) kitchen.style.display = 'block';
      }
      if (['admin', 'cashier'].includes(currentUser.role)) {
        var reports = actionsFragment.querySelector('.action-reports');
        if (reports) reports.style.display = 'block';
      }
      if (currentUser.role === 'admin') {
        var adminMenu = actionsFragment.querySelector('.action-admin-menu');
        if (adminMenu) adminMenu.style.display = 'block';
      }
      root.appendChild(actionsFragment);
    }

    if (stats && ['admin', 'staff', 'cashier', 'kitchen'].includes(currentUser.role)) {
      var statsFragment = cloneTemplate('dashboard-stats-template');
      if (statsFragment) {
        var ordersEl = statsFragment.querySelector('.stat-orders');
        var revenueEl = statsFragment.querySelector('.stat-revenue');
        var pendingEl = statsFragment.querySelector('.stat-pending');
        var tablesEl = statsFragment.querySelector('.stat-tables');
        if (ordersEl) ordersEl.textContent = stats.todayOrders || 0;
        if (revenueEl) revenueEl.textContent = shell.formatMoney(stats.todayRevenue || 0);
        if (pendingEl) pendingEl.textContent = stats.pendingOrders || 0;
        if (tablesEl) tablesEl.textContent = stats.activeTables || 0;
        root.appendChild(statsFragment);
      }
    }

    if (recentOrders.length > 0) {
      var ordersFragment = cloneTemplate('dashboard-orders-template');
      if (ordersFragment) {
        var tbody = ordersFragment.querySelector('.orders-tbody');
        if (tbody) {
          recentOrders.forEach(function (order) {
            var rowFragment = cloneTemplate('dashboard-order-row-template');
            if (rowFragment) {
              var numberEl = rowFragment.querySelector('.order-number');
              var contactEl = rowFragment.querySelector('.contact-name');
              var typeEl = rowFragment.querySelector('.order-type');
              var tableEl = rowFragment.querySelector('.table-number');
              var statusEl = rowFragment.querySelector('.order-status');
              var totalEl = rowFragment.querySelector('.order-total');
              var timeEl = rowFragment.querySelector('.order-time');
              var linkEl = rowFragment.querySelector('.order-link');

              if (numberEl) numberEl.textContent = shell.escapeHtml(order.order_number);
              if (contactEl) contactEl.textContent = shell.escapeHtml(order.contact_name || '-');
              if (typeEl) typeEl.textContent = shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type));
              if (tableEl) {
                if (order.table_number) {
                  tableEl.style.display = 'inline';
                  tableEl.textContent = 'โต๊ะ ' + shell.escapeHtml(order.table_number);
                } else {
                  tableEl.style.display = 'none';
                }
              }
              if (statusEl) {
                statusEl.className = 'badge order-status ' + shell.getOrderBadgeClass(order.status);
                statusEl.textContent = shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status));
              }
              if (totalEl) totalEl.textContent = shell.formatMoney(order.net_total);
              if (timeEl) timeEl.textContent = shell.formatDateTime(order.opened_at);
              if (linkEl) linkEl.href = '/orders/' + order.id;

              tbody.appendChild(rowFragment);
            }
          });
        }
        root.appendChild(ordersFragment);
      }
    } else {
      var emptyFragment = cloneTemplate('dashboard-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
    }
  });
};

loadDashboard();
