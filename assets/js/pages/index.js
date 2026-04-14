function loadIndexMenu() {
  var root = document.getElementById('index-menu-root');
  if (!root) {
    return;
  }

  var currentUser = window.CURRENT_USER || null;
  var isLoggedIn = !!currentUser;
  var orderLink = isLoggedIn ? '/customer/menu' : '/login';
  var orderText = isLoggedIn ? 'สั่งเลย' : 'เข้าสู่ระบบ';

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) {
      return null;
    }
    return template.content.cloneNode(true);
  }

  function clearContent() {
    var children = root.children;
    for (var i = children.length - 1; i >= 0; i--) {
      if (children[i].tagName !== 'TEMPLATE') {
        root.removeChild(children[i]);
      }
    }
  }

  clearContent();
  var loadingFragment = cloneTemplate('menu-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/menu', {
    method: 'GET'
  }).then(res => res.json()).then(data => {
    clearContent();

    if (!data.ok) {
      var errorFragment = cloneTemplate('menu-error-template');
      if (errorFragment) {
        var msgSpan = errorFragment.querySelector('.message');
        if (msgSpan) {
          msgSpan.textContent = data.message || 'โหลดเมนูไม่สำเร็จ';
        }
        root.appendChild(errorFragment);
      }
      return;
    }

    var menuItems = data.data?.menuItems || [];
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
      if (!itemFragment) {
        return;
      }

      var iconSpan = itemFragment.querySelector('.menu-icon');
      var img = itemFragment.querySelector('.menu-image');
      if (item.image_path) {
        img.src = item.image_path;
        img.style.display = 'block';
        if (iconSpan) {
          iconSpan.style.display = 'none';
        }
      }

      var categoryBadge = itemFragment.querySelector('.menu-category');
      if (categoryBadge) {
        categoryBadge.textContent = item.category_name || '';
      }

      var nameEl = itemFragment.querySelector('.menu-name');
      if (nameEl) {
        nameEl.textContent = item.name || '';
      }

      var descEl = itemFragment.querySelector('.menu-description');
      if (descEl) {
        descEl.textContent = item.description || 'ไม่มีคำอธิบาย';
      }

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
}

loadIndexMenu();
