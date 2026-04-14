function loadAdminMenuEdit() {
  var root = document.getElementById('admin-menu-edit-root');
  if (!root) {
    return;
  }

  var menuItemId = root.getAttribute('data-menu-item-id');
  if (!menuItemId) {
    var errorFragment = cloneTemplate('menu-edit-error-template');
    if (errorFragment) {
      errorFragment.querySelector('.alert').textContent = 'ไม่พบรหัสเมนู';
      root.appendChild(errorFragment);
    }
    return;
  }

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) {
      return null;
    }
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('menu-edit-alert-template');
  if (alertFragment) {
    root.appendChild(alertFragment);
  }

  var formFragment = cloneTemplate('menu-edit-form-template');
  if (!formFragment) {
    return;
  }

  var form = formFragment.querySelector('#admin-menu-edit-form');

  fetch('/api/admin/menu', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var errorFrag = cloneTemplate('menu-edit-error-template');
      if (errorFrag) {
        errorFrag.querySelector('.alert').textContent = data.message || 'โหลดข้อมูลไม่สำเร็จ';
        root.appendChild(errorFrag);
      }
      return;
    }

    var menuItems = data.data?.menuItems || [];
    var categories = data.data?.categories || [];
    var item = menuItems.find(function (i) { return String(i.id) === String(menuItemId); });

    if (!item) {
      var notFoundFrag = cloneTemplate('menu-edit-error-template');
      if (notFoundFrag) {
        notFoundFrag.querySelector('.alert').textContent = 'ไม่พบเมนูนี้';
        root.appendChild(notFoundFrag);
      }
      return;
    }

    var categorySelect = form.querySelector('.menu-category-select');
    categories.forEach(function (cat) {
      var option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      if (String(cat.id) === String(item.category_id)) {
        option.selected = true;
      }
      categorySelect.appendChild(option);
    });

    form.querySelector('input[name="menu_item_id"]').value = item.id;
    form.querySelector('input[name="name"]').value = item.name || '';
    form.querySelector('input[name="price"]').value = item.price || '';
    form.querySelector('textarea[name="description"]').value = item.description || '';
    form.querySelector('select[name="is_available"]').value = item.is_available ? '1' : '0';
    form.querySelector('select[name="is_active"]').value = item.is_active ? '1' : '0';

    var currentImgDiv = form.querySelector('.current-image');
    var currentImg = form.querySelector('.current-image img');
    if (item.image_path) {
      currentImg.src = item.image_path;
      currentImgDiv.style.display = 'block';
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังบันทึก...';

      var formData = new FormData(form);

      fetch('/api/admin/menu/save', {
        credentials: 'include',
        method: 'POST',
        body: formData
      }).then(res => res.json()).then(saveResult => {
        if (!saveResult.ok) {
          var alertDiv = document.getElementById('admin-menu-edit-alert');
          alertDiv.textContent = '';
          var errorDiv = document.createElement('div');
          errorDiv.className = 'alert alert-danger alert-dismissible fade show';
          errorDiv.textContent = saveResult.message || 'บันทึกไม่สำเร็จ';
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'btn-close';
          closeBtn.setAttribute('data-bs-dismiss', 'alert');
          errorDiv.appendChild(closeBtn);
          alertDiv.appendChild(errorDiv);

          submitBtn.disabled = false;
          submitBtn.textContent = 'บันทึกข้อมูล';
          return;
        }

        window.location.href = '/admin/menu?success=' + encodeURIComponent('บันทึกข้อมูลสำเร็จ');
      });
    });

    root.appendChild(formFragment);
  });
}

loadAdminMenuEdit();
