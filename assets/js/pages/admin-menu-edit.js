var loadAdminMenuEdit = function () {
  var root = document.getElementById('admin-menu-edit-root');
  if (!root) return;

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
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  var alertFragment = cloneTemplate('menu-edit-alert-template');
  if (alertFragment) root.appendChild(alertFragment);

  var formFragment = cloneTemplate('menu-edit-form-template');
  if (!formFragment) return;

  var form = formFragment.querySelector('#admin-menu-edit-form');
  var categorySelect = form.querySelector('.menu-category-select');
  var nameInput = form.querySelector('input[name="name"]');
  var priceInput = form.querySelector('input[name="price"]');
  var descInput = form.querySelector('textarea[name="description"]');
  var isAvailSelect = form.querySelector('select[name="is_available"]');
  var isActiveSelect = form.querySelector('select[name="is_active"]');
  var idInput = form.querySelector('input[name="menu_item_id"]');
  var currentImgDiv = form.querySelector('.current-image');
  var currentImg = form.querySelector('.current-image img');

  fetch('/api/admin/menu', {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      var errorFrag = cloneTemplate('menu-edit-error-template');
      if (errorFrag) {
        errorFrag.querySelector('.alert').textContent = 'โหลดข้อมูลไม่สำเร็จ';
        root.appendChild(errorFrag);
      }
      return;
    }

    var menuItems = data.result.data?.menuItems || [];
    var categories = data.result.data?.categories || [];
    var item = menuItems.find(function (i) { return String(i.id) === String(menuItemId); });

    if (!item) {
      var notFoundFrag = cloneTemplate('menu-edit-error-template');
      if (notFoundFrag) {
        notFoundFrag.querySelector('.alert').textContent = 'ไม่พบเมนูนี้';
        root.appendChild(notFoundFrag);
      }
      return;
    }

    // Populate categories
    categories.forEach(function (cat) {
      var option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      if (String(cat.id) === String(item.category_id)) option.selected = true;
      categorySelect.appendChild(option);
    });

    // Set values
    idInput.value = item.id;
    nameInput.value = item.name || '';
    priceInput.value = item.price || '';
    descInput.value = item.description || '';
    isAvailSelect.value = item.is_available ? '1' : '0';
    isActiveSelect.value = item.is_active ? '1' : '0';

    // Show current image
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
        body: formData,
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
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
};

loadAdminMenuEdit();
