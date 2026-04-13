window.APP_CONFIG = {
  appName: 'ร้านอาหารบ้านสวน',
  roleLabels: {
    admin: 'ผู้ดูแลระบบ',
    staff: 'พนักงานรับออเดอร์',
    cashier: 'แคชเชียร์',
    kitchen: 'ครัว',
    customer: 'ลูกค้า',
  },
  orderTypes: ['dine_in', 'takeaway', 'delivery'],
  orderTypeLabels: {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  },
  orderStatuses: ['open', 'submitted', 'preparing', 'ready', 'served', 'paid', 'closed', 'cancelled'],
  orderStatusLabels: {
    open: 'เปิดออเดอร์',
    submitted: 'ส่งครัวแล้ว',
    preparing: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    paid: 'ชำระเงินแล้ว',
    closed: 'ปิดบิลแล้ว',
    cancelled: 'ยกเลิก',
  },
  paymentStatusLabels: {
    unpaid: 'ยังไม่ชำระ',
    paid: 'ชำระแล้ว',
  },
  kitchenStatusLabels: {
    waiting: 'รอปรุง',
    cooking: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    cancelled: 'ยกเลิก',
  },
  paymentMethods: ['cash', 'transfer', 'card'],
  paymentMethodLabels: {
    cash: 'เงินสด',
    transfer: 'โอนเงิน',
    card: 'บัตร',
  },
  discountTypes: ['fixed', 'percent'],
  discountTypeLabels: {
    fixed: 'จำนวนเงิน',
    percent: 'เปอร์เซ็นต์',
  },
};

document.addEventListener('DOMContentLoaded', function () {
  var currentUser = window.CURRENT_USER || null;
  var appConfig = window.APP_CONFIG || {};
  var currentPath = window.location.pathname;
  var query = Object.fromEntries(new URLSearchParams(window.location.search).entries());
  var navLinksRoot = document.getElementById('main-nav-links');
  var navUserRoot = document.getElementById('main-nav-user');

  function getRoleLabel(role) {
    return appConfig.roleLabels?.[role] || role || '-';
  }

  function buildNavLinks(user) {
    if (!user) return [];
    if (user.role === 'admin') {
      return [
        { href: '/dashboard', label: 'แดชบอร์ด' },
        { href: '/admin/users', label: 'ผู้ใช้' },
        { href: '/admin/categories', label: 'หมวดหมู่' },
        { href: '/admin/menu', label: 'เมนู' },
        { href: '/admin/tables', label: 'โต๊ะ' },
        { href: '/orders', label: 'ออเดอร์' },
        { href: '/kitchen', label: 'ครัว' },
        { href: '/reports', label: 'รายงาน' },
      ];
    }

    if (user.role === 'staff' || user.role === 'cashier') {
      var links = [
        { href: '/dashboard', label: 'แดชบอร์ด' },
        { href: '/orders/new', label: 'เปิดออเดอร์' },
        { href: '/orders', label: 'ค้นหาออเดอร์' },
        { href: '/kitchen', label: 'ครัว' },
      ];
      if (user.role === 'cashier') {
        links.push({ href: '/reports', label: 'รายงาน' });
      }
      return links;
    }

    if (user.role === 'kitchen') {
      return [
        { href: '/dashboard', label: 'แดชบอร์ด' },
        { href: '/kitchen', label: 'คิวครัว' },
      ];
    }

    if (user.role === 'customer') {
      return [
        { href: '/customer/menu', label: 'สั่งอาหาร' },
        { href: '/customer/orders', label: 'ประวัติ' },
      ];
    }

    return [];
  }

  function renderNavLinks() {
    if (!navLinksRoot) return;
    navLinksRoot.textContent = '';

    buildNavLinks(currentUser).forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'nav-item';

      var link = document.createElement('a');
      link.className = 'nav-link';
      link.href = item.href;
      link.textContent = item.label;

      if (currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href + '/'))) {
        link.classList.add('active');
      }

      li.appendChild(link);
      navLinksRoot.appendChild(li);
    });
  }

  function renderUserArea() {
    if (!navUserRoot) return;
    navUserRoot.textContent = '';

    if (currentUser) {
      var label = document.createElement('span');
      label.className = 'small text-white-50 d-none d-lg-inline';

      var name = document.createElement('strong');
      name.textContent = currentUser.display_name || currentUser.username || '-';
      label.appendChild(name);

      var role = document.createElement('span');
      role.className = 'ms-1';
      role.textContent = '(' + getRoleLabel(currentUser.role) + ')';
      label.appendChild(role);

      var button = document.createElement('button');
      button.className = 'btn btn-outline-light btn-sm';
      button.type = 'button';
      button.setAttribute('data-logout-button', '');
      button.textContent = 'ออกจากระบบ';

      navUserRoot.appendChild(label);
      navUserRoot.appendChild(button);
      return;
    }

    var loginLink = document.createElement('a');
    loginLink.className = 'btn btn-light btn-sm';
    loginLink.href = '/login';
    loginLink.textContent = 'เข้าสู่ระบบ';

    var registerLink = document.createElement('a');
    registerLink.className = 'btn btn-outline-light btn-sm';
    registerLink.href = '/register';
    registerLink.textContent = 'สมัครสมาชิก';

    navUserRoot.appendChild(loginLink);
    navUserRoot.appendChild(registerLink);
  }

  function showQueryAlert() {
    if (query.success) {
      setTimeout(function () {
        window.alert(query.success);
      }, 100);
      return;
    }

    if (query.error) {
      setTimeout(function () {
        window.alert(query.error);
      }, 100);
      return;
    }

    if (query.info) {
      setTimeout(function () {
        window.alert(query.info);
      }, 100);
    }
  }

  function bindLogoutButton() {
    var logoutButton = document.querySelector('[data-logout-button]');
    if (!logoutButton) return;

    logoutButton.addEventListener('click', function () {
      fetch('/api/auth/logout', {
        credentials: 'include',
        method: 'POST',
      }).then(function (res) {
        return res.json().then(function (result) {
          return { response: res, result: result };
        });
      }).then(function (data) {
        if (data.response.ok) {
          window.location.href = '/?success=' + encodeURIComponent(data.result.message || 'ออกจากระบบเรียบร้อยแล้ว');
          return;
        }

        window.location.href = '/?error=' + encodeURIComponent(data.result.message || 'เกิดข้อผิดพลาดในการออกจากระบบ');
      });
    });
  }

  renderNavLinks();
  renderUserArea();
  showQueryAlert();
  bindLogoutButton();
});
