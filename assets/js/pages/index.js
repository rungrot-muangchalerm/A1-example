var root = document.getElementById('index-menu-root');
if (root) {
  var currentUser = window.CURRENT_USER || null;
  var isLoggedIn = !!currentUser;
  var orderLink = isLoggedIn ? '/customer/menu' : '/login';
  var orderText = isLoggedIn ? 'สั่งเลย' : 'เข้าสู่ระบบ';

  var children = root.children;
  for (var i = children.length - 1; i >= 0; i--) {
    if (children[i].tagName !== 'TEMPLATE') {
      root.removeChild(children[i]);
    }
  }

  var loadingTemplate = root.querySelector('#menu-loading-template');
  var loadingFragment = loadingTemplate ? loadingTemplate.content.cloneNode(true) : null;
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/menu', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    var children = root.children;
    for (var i = children.length - 1; i >= 0; i--) {
      if (children[i].tagName !== 'TEMPLATE') {
        root.removeChild(children[i]);
      }
    }

    if (!data.ok) {
      var errorTemplate = root.querySelector('#menu-error-template');
      var errorFragment = errorTemplate ? errorTemplate.content.cloneNode(true) : null;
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
      var emptyTemplate = root.querySelector('#menu-empty-template');
      var emptyFragment = emptyTemplate ? emptyTemplate.content.cloneNode(true) : null;
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    displayItems.forEach(function (item) {
      var itemTemplate = root.querySelector('#menu-item-template');
      var itemFragment = itemTemplate ? itemTemplate.content.cloneNode(true) : null;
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
