var loadIndexMenu = function () {
  var shell = window.AppShell || {};
  var root = document.getElementById('index-menu-root');
  if (!root) return;

  // Check if user is logged in
  var isLoggedIn = !!(shell.context && shell.context.currentUser);
  var orderLink = isLoggedIn ? '/customer/menu' : '/login';
  var orderText = isLoggedIn ? 'สั่งเลย' : 'เข้าสู่ระบบ';

  // Helper to clone template (search from root container)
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

  // Show loading state
  clearContent();
  var loadingFragment = cloneTemplate('menu-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/menu', {
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    clearContent();

    if (!data.response.ok) {
      var errorFragment = cloneTemplate('menu-error-template');
      if (errorFragment) {
        var msgSpan = errorFragment.querySelector('.message');
        if (msgSpan) {
          msgSpan.textContent = data.result.message || 'โหลดเมนูไม่สำเร็จ';
        }
        root.appendChild(errorFragment);
      }
      return;
    }

    var menuItems = data.result.data?.menuItems || [];
    var displayItems = menuItems.slice(0, 4);

    if (displayItems.length === 0) {
      var emptyFragment = cloneTemplate('menu-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    displayItems.forEach(function (item) {
      var itemFragment = cloneTemplate('menu-item-template');
      if (!itemFragment) return;

      // Set image
      var iconSpan = itemFragment.querySelector('.menu-icon');
      var img = itemFragment.querySelector('.menu-image');
      if (item.image_path) {
        img.src = item.image_path;
        img.style.display = 'block';
        if (iconSpan) iconSpan.style.display = 'none';
      }

      // Set text content
      var categoryBadge = itemFragment.querySelector('.menu-category');
      if (categoryBadge) categoryBadge.textContent = item.category_name || '';

      var nameEl = itemFragment.querySelector('.menu-name');
      if (nameEl) nameEl.textContent = item.name || '';

      var descEl = itemFragment.querySelector('.menu-description');
      if (descEl) descEl.textContent = item.description || 'ไม่มีคำอธิบาย';

      var priceEl = itemFragment.querySelector('.menu-price');
      if (priceEl) {
        var price = Number(item.price || 0);
        priceEl.textContent = price.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
      }

      var orderBtn = itemFragment.querySelector('.menu-order-link');
      if (orderBtn) {
        orderBtn.href = orderLink;
        orderBtn.textContent = orderText;
      }

      root.appendChild(itemFragment);
    });
  });
};

// Show alert from query params (success/error)
var showQueryAlert = function () {
  var params = new URLSearchParams(window.location.search);
  var success = params.get('success');
  var error = params.get('error');
  if (success) {
    window.alert(success);
    params.delete('success');
    var newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
    window.history.replaceState({}, '', newUrl);
  }
  if (error) {
    window.alert(error);
    params.delete('error');
    var newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
    window.history.replaceState({}, '', newUrl);
  }
};

// Wait for AppShell to be ready
if (window.AppShell) {
  loadIndexMenu();
  showQueryAlert();
} else {
  var checkInterval = setInterval(function () {
    if (window.AppShell) {
      clearInterval(checkInterval);
      loadIndexMenu();
      showQueryAlert();
    }
  }, 50);
  setTimeout(function () {
    clearInterval(checkInterval);
    loadIndexMenu();
    showQueryAlert();
  }, 5000);
}
