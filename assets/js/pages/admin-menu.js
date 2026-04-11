var loadAdminMenu = function() {
  var shell = window.AppShell;
  var root = document.getElementById('admin-menu-root');
  if (!root) return;

  // Helper to clone template from root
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

  // Helper to format money
  function formatMoney(value) {
    var num = Number(value || 0);
    return num.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  }

  // Show loading
  clearContent();
  var loadingFragment = cloneTemplate('menu-loading-template');
  if (loadingFragment) {
    root.appendChild(loadingFragment);
  }

  fetch('/api/admin/menu', {
    credentials: 'include',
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
        var msgEl = errorFragment.querySelector('.message');
        if (msgEl) msgEl.textContent = data.result.message || 'โหลดข้อมูลเมนูไม่สำเร็จ';
        root.appendChild(errorFragment);
      }
      return;
    }

    var menuItems = data.result.data?.menuItems || [];

    if (menuItems.length === 0) {
      var emptyFragment = cloneTemplate('menu-empty-template');
      if (emptyFragment) {
        root.appendChild(emptyFragment);
      }
      return;
    }

    // Build table
    var tableFragment = cloneTemplate('menu-table-template');
    if (!tableFragment) return;

    var tbody = tableFragment.querySelector('.menu-tbody');
    if (!tbody) return;

    menuItems.forEach(function (item) {
      var rowFragment = cloneTemplate('menu-row-template');
      if (!rowFragment) return;

      // Set image
      var img = rowFragment.querySelector('.menu-img');
      var noImg = rowFragment.querySelector('.menu-no-image');
      if (item.image_path) {
        img.src = item.image_path;
        img.style.display = 'block';
        if (noImg) noImg.style.display = 'none';
      }

      // Set name and description
      var nameEl = rowFragment.querySelector('.menu-name');
      if (nameEl) nameEl.textContent = item.name || '';

      var descEl = rowFragment.querySelector('.menu-description');
      if (descEl) descEl.textContent = item.description || 'ไม่มีคำอธิบาย';

      // Set category
      var catEl = rowFragment.querySelector('.menu-category');
      if (catEl) catEl.textContent = item.category_name || '';

      // Set price
      var priceEl = rowFragment.querySelector('.menu-price');
      if (priceEl) priceEl.textContent = formatMoney(item.price);

      // Set available status
      var availEl = rowFragment.querySelector('.menu-available-badge');
      if (availEl) {
        availEl.textContent = item.is_available ? 'พร้อมขาย' : 'ปิดขาย';
        availEl.classList.add(item.is_available ? 'bg-success' : 'bg-warning');
      }

      // Set active status
      var activeEl = rowFragment.querySelector('.menu-active-badge');
      if (activeEl) {
        activeEl.textContent = item.is_active ? 'ใช้งาน' : 'ปิดใช้งาน';
        activeEl.classList.add(item.is_active ? 'bg-success' : 'bg-danger');
      }

      // Set edit link
      var editLink = rowFragment.querySelector('.menu-edit-link');
      if (editLink) {
        editLink.href = '/admin/menu/' + item.id + '/edit';
      }

      // Set deactivate button
      var deactivateBtn = rowFragment.querySelector('.menu-deactivate-btn');
      if (deactivateBtn && item.is_active) {
        deactivateBtn.style.display = 'inline-block';
        deactivateBtn.addEventListener('click', function () {
          if (!confirm('ต้องการปิดใช้งานเมนูนี้?')) return;
          
          fetch('/api/admin/menu/deactivate', {
            credentials: 'include',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ menu_item_id: item.id }),
          }).then(function (res) {
            return res.json();
          }).then(function (saveResult) {
            if (!saveResult.ok) {
              alert(saveResult.message || 'ปิดใช้งานเมนูไม่สำเร็จ');
              return;
            }
            window.location.reload();
          });
        });
      }

      tbody.appendChild(rowFragment);
    });

    root.appendChild(tableFragment);
  });
};

loadAdminMenu();
