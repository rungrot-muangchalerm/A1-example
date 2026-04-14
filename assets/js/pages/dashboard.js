function loadDashboard() {
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี'
  };
  var ORDER_STATUS_LABELS = {
    open: 'เปิดออเดอร์',
    submitted: 'ส่งครัวแล้ว',
    preparing: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    paid: 'ชำระเงินแล้ว',
    closed: 'ปิดบิลแล้ว',
    cancelled: 'ยกเลิก'
  };

  var root = document.getElementById('dashboard-root');
  if (!root) {
    return;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function formatMoney(value) {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(value || 0));
  }

  function formatDateTime(value) {
    if (!value) {
      return '-';
    }
    return new Date(value).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function getOrderTypeLabel(value) {
    return ORDER_TYPE_LABELS[value] || value || '-';
  }

  function getOrderStatusLabel(value) {
    return ORDER_STATUS_LABELS[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') {
      return 'text-bg-danger';
    }
    if (status === 'closed') {
      return 'text-bg-dark';
    }
    if (status === 'paid' || status === 'served') {
      return 'text-bg-success';
    }
    if (status === 'ready') {
      return 'text-bg-info';
    }
    if (status === 'preparing' || status === 'submitted' || status === 'open') {
      return 'text-bg-secondary';
    }
    return 'text-bg-secondary';
  }

  function cloneTemplate(id) {
    var tpl = document.getElementById(id);
    if (!tpl) {
      return null;
    }
    return tpl.content.cloneNode(true);
  }

  function clearContent() {
    root.innerHTML = '';
  }

  fetch('/api/dashboard/summary', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    clearContent();

    if (!data.ok) {
      var errorFragment = cloneTemplate('dashboard-error-template');
      if (errorFragment) {
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) {
          msgEl.textContent = data.message || 'โหลดข้อมูลไม่สำเร็จ';
        }
        root.appendChild(errorFragment);
      }
      return;
    }

    var resultData = data.data || {};
    var stats = resultData.stats || {};
    var recentOrders = resultData.recentOrders || [];
    var currentUser = window.CURRENT_USER || {};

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
      if (greetingEl) {
        greetingEl.textContent = greeting;
      }
      if (userInfoEl) {
        userInfoEl.textContent = escapeHtml(currentUser.display_name || '') + ' - ร้านอาหารบ้านสวน พร้อมให้บริการคุณ';
      }
      root.appendChild(welcomeFragment);
    }

    var actionsFragment = cloneTemplate('dashboard-actions-template');
    if (actionsFragment) {
      if (currentUser.role === 'customer') {
        var customerMenu = actionsFragment.querySelector('.action-customer-menu');
        var customerHistory = actionsFragment.querySelector('.action-customer-history');
        if (customerMenu) {
          customerMenu.style.display = 'block';
        }
        if (customerHistory) {
          customerHistory.style.display = 'block';
        }
      }
      if (['admin', 'staff', 'cashier'].includes(currentUser.role)) {
        var ordersNew = actionsFragment.querySelector('.action-orders-new');
        var ordersList = actionsFragment.querySelector('.action-orders-list');
        if (ordersNew) {
          ordersNew.style.display = 'block';
        }
        if (ordersList) {
          ordersList.style.display = 'block';
        }
      }
      if (['admin', 'kitchen', 'staff'].includes(currentUser.role)) {
        var kitchen = actionsFragment.querySelector('.action-kitchen');
        if (kitchen) {
          kitchen.style.display = 'block';
        }
      }
      if (['admin', 'cashier'].includes(currentUser.role)) {
        var reports = actionsFragment.querySelector('.action-reports');
        if (reports) {
          reports.style.display = 'block';
        }
      }
      if (currentUser.role === 'admin') {
        var adminMenu = actionsFragment.querySelector('.action-admin-menu');
        if (adminMenu) {
          adminMenu.style.display = 'block';
        }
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
        if (ordersEl) {
          ordersEl.textContent = stats.todayOrders || 0;
        }
        if (revenueEl) {
          revenueEl.textContent = formatMoney(stats.todayRevenue || 0);
        }
        if (pendingEl) {
          pendingEl.textContent = stats.pendingOrders || 0;
        }
        if (tablesEl) {
          tablesEl.textContent = stats.activeTables || 0;
        }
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

              if (numberEl) {
                numberEl.textContent = escapeHtml(order.order_number);
              }
              if (contactEl) {
                contactEl.textContent = escapeHtml(order.contact_name || '-');
              }
              if (typeEl) {
                typeEl.textContent = escapeHtml(getOrderTypeLabel(order.order_type));
              }
              if (tableEl) {
                if (order.table_number) {
                  tableEl.style.display = 'inline';
                  tableEl.textContent = 'โต๊ะ ' + escapeHtml(order.table_number);
                } else {
                  tableEl.style.display = 'none';
                }
              }
              if (statusEl) {
                statusEl.className = 'badge order-status ' + getOrderBadgeClass(order.status);
                statusEl.textContent = escapeHtml(getOrderStatusLabel(order.status));
              }
              if (totalEl) {
                totalEl.textContent = formatMoney(order.net_total);
              }
              if (timeEl) {
                timeEl.textContent = formatDateTime(order.opened_at);
              }
              if (linkEl) {
                linkEl.href = '/orders/' + order.id;
              }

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
}

loadDashboard();
