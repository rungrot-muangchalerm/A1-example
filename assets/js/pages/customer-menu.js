var loadCustomerMenu = function () {
  var ORDER_TYPES = ['dine_in', 'takeaway', 'delivery'];
  var ORDER_TYPE_LABELS = {
    dine_in: 'ทานที่ร้าน',
    takeaway: 'กลับบ้าน',
    delivery: 'เดลิเวอรี',
  };
  var ORDER_STATUS_LABELS = {
    open: 'เปิดออเดอร์',
    submitted: 'ส่งครัวแล้ว',
    preparing: 'กำลังปรุง',
    ready: 'พร้อมเสิร์ฟ',
    served: 'เสิร์ฟแล้ว',
    paid: 'ชำระเงินแล้ว',
    closed: 'ปิดบิลแล้ว',
    cancelled: 'ยกเลิก',
  };
  var root = document.getElementById('customer-menu-root');
  if (!root) return;

  function formatMoney(value) {
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value || 0));
  }

  function formatDateTime(value) {
    if (!value) return '-';
    return new Date(value).toLocaleString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function getOrderTypeLabel(value) {
    return ORDER_TYPE_LABELS[value] || value || '-';
  }

  function getOrderStatusLabel(value) {
    return ORDER_STATUS_LABELS[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
  }

  function buildQuery(query) {
    var params = new URLSearchParams();
    Object.entries(query || {}).forEach(function (entry) {
      var key = entry[0];
      var value = entry[1];
      if (value === undefined || value === null || value === '') return;
      params.set(key, value);
    });
    return params.toString();
  }

  function cloneTemplate(templateId) {
    var template = root.querySelector('#' + templateId);
    if (!template) return null;
    return template.content.cloneNode(true);
  }

  var queryString = buildQuery({
    table_code: new URLSearchParams(window.location.search).get('table_code') || '',
  });

  // Show loading
  var loadingFragment = cloneTemplate('menu-loading-template');
  if (loadingFragment) {
    root.textContent = '';
    root.appendChild(loadingFragment);
  }

  fetch('/api/menu' + (queryString ? '?' + queryString : ''), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      var errorFragment = cloneTemplate('menu-error-template');
      if (errorFragment) {
        errorFragment.querySelector('.alert').textContent = data.result.message || 'โหลดเมนูไม่สำเร็จ กรุณาลองใหม่';
        root.textContent = '';
        root.appendChild(errorFragment);
      }
      return;
    }

    var resultData = data.result.data || {};
    var currentUser = window.CURRENT_USER || {};

    // Show main template
    var mainFragment = cloneTemplate('menu-main-template');
    if (!mainFragment) return;

    root.textContent = '';
    root.appendChild(mainFragment);

    // Populate order type select
    var orderTypeSelect = document.getElementById('customer-menu-order-type');
    ORDER_TYPES.forEach(function (type) {
      var option = document.createElement('option');
      option.value = type;
      option.textContent = getOrderTypeLabel(type);
      orderTypeSelect.appendChild(option);
    });

    // Populate table select
    var tableSelect = document.getElementById('customer-menu-table');
    (resultData.tables || []).forEach(function (table) {
      var option = document.createElement('option');
      option.value = table.id;
      option.textContent = 'โต๊ะ ' + table.table_number + (table.is_occupied ? ' (ไม่ว่าง)' : '');
      if (table.is_occupied) option.disabled = true;
      if (resultData.preselectedTable && String(resultData.preselectedTable.id) === String(table.id)) {
        option.selected = true;
      }
      tableSelect.appendChild(option);
    });

    // Set contact info
    document.getElementById('customer-menu-contact-name').value = currentUser.display_name || '';
    document.getElementById('customer-menu-contact-phone').value = currentUser.phone || '';

    // Populate category filters
    var filterContainer = document.getElementById('category-filters');
    (resultData.groupedMenu || []).forEach(function (group) {
      var btnFragment = cloneTemplate('category-filter-btn-template');
      if (btnFragment) {
        var btn = btnFragment.querySelector('.category-filter-btn');
        btn.textContent = group.categoryName;
        btn.setAttribute('data-filter', group.categoryName);
        filterContainer.appendChild(btnFragment);
      }
    });

    // Populate menu items
    var menuContainer = document.getElementById('menu-container');
    (resultData.groupedMenu || []).forEach(function (group) {
      var catFragment = cloneTemplate('menu-category-template');
      if (catFragment) {
        catFragment.querySelector('.category-name').textContent = group.categoryName;
        var itemsContainer = catFragment.querySelector('.category-items');

        (group.items || []).forEach(function (item) {
          var itemFragment = cloneTemplate('menu-item-template');
          if (itemFragment) {
            var card = itemFragment.querySelector('.menu-item-card');
            card.setAttribute('data-item-id', item.id);
            card.setAttribute('data-item-name', item.name);
            card.setAttribute('data-item-price', item.price);

            itemFragment.querySelector('.item-name').textContent = item.name;
            itemFragment.querySelector('.item-description').textContent = item.description || 'ไม่มีคำอธิบาย';
            itemFragment.querySelector('.item-price').textContent = formatMoney(item.price);

            var addBtn = itemFragment.querySelector('.add-to-cart-btn');
            addBtn.onclick = function () { addToCart(item.id, item.name, item.price); };

            itemsContainer.appendChild(itemFragment);
          }
        });

        menuContainer.appendChild(catFragment);
      }
    });

    // Populate orders
    var ordersContainer = document.getElementById('customer-orders-container');
    if (resultData.orders && resultData.orders.length) {
      ordersContainer.textContent = '';
      var ordersRow = document.createElement('div');
      ordersRow.className = 'row g-3';

      resultData.orders.forEach(function (order) {
        var orderFragment = cloneTemplate('menu-order-template');
        if (orderFragment) {
          orderFragment.querySelector('.order-number').textContent = order.order_number;
          orderFragment.querySelector('.order-datetime').textContent = formatDateTime(order.opened_at);

          var statusBadge = orderFragment.querySelector('.order-status');
          statusBadge.className = 'badge ' + getOrderBadgeClass(order.status);
          statusBadge.textContent = getOrderStatusLabel(order.status);

          var typeText = getOrderTypeLabel(order.order_type);
          if (order.table_number) {
            typeText += ' | โต๊ะ ' + order.table_number;
          }
          orderFragment.querySelector('.order-type').textContent = typeText;
          orderFragment.querySelector('.order-total').textContent = formatMoney(order.net_total);
          orderFragment.querySelector('.order-detail-link').href = '/customer/orders/' + order.id;

          ordersRow.appendChild(orderFragment);
        }
      });

      ordersContainer.appendChild(ordersRow);
    }

    // Cart functionality
    var cartItems = [];

    window.addToCart = function (itemId, itemName, itemPrice) {
      var existingItem = cartItems.find(function (item) { return item.id === itemId; });
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cartItems.push({ id: itemId, name: itemName, price: itemPrice, quantity: 1 });
      }
      updateCartUI();

      // Show mini notification
      var btn = document.querySelector('[data-item-id="' + itemId + '"] .add-to-cart-btn');
      if (btn) {
        var originalText = btn.textContent;
        btn.textContent = 'เพิ่มแล้ว';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-success');
        setTimeout(function () {
          btn.textContent = originalText;
          btn.classList.remove('btn-success');
          btn.classList.add('btn-primary');
        }, 1000);
      }
    };

    window.removeFromCart = function (index) {
      cartItems.splice(index, 1);
      updateCartUI();
    };

    window.updateQuantity = function (index, delta) {
      cartItems[index].quantity += delta;
      if (cartItems[index].quantity <= 0) {
        cartItems.splice(index, 1);
      }
      updateCartUI();
    };

    function updateCartUI() {
      var cartContainer = document.getElementById('cart-items');
      var cartCount = document.getElementById('cart-count');
      var cartSummary = document.getElementById('cart-summary');
      var cartTotal = document.getElementById('cart-total');

      var totalItems = cartItems.reduce(function (sum, item) { return sum + item.quantity; }, 0);
      var totalPrice = cartItems.reduce(function (sum, item) { return sum + (item.price * item.quantity); }, 0);

      cartCount.textContent = totalItems;

      if (cartItems.length === 0) {
        cartContainer.textContent = '';
        var emptyDiv = document.createElement('div');
        emptyDiv.className = 'text-center py-4 text-muted';
        emptyDiv.innerHTML = '<div class="display-6 mb-2">&#128722;</div><p class="mb-0 small">ยังไม่มีรายการ<br>เลือกเมนูเพื่อเพิ่มลงตะกร้า</p>';
        cartContainer.appendChild(emptyDiv);
        cartSummary.style.display = 'none';
      } else {
        cartContainer.textContent = '';
        cartItems.forEach(function (item, index) {
          var itemFragment = cloneTemplate('cart-item-template');
          if (itemFragment) {
            itemFragment.querySelector('.cart-item-name').textContent = item.name;
            itemFragment.querySelector('.cart-item-price').textContent = formatMoney(item.price) + ' x ' + item.quantity;
            itemFragment.querySelector('.cart-item-qty').textContent = item.quantity;

            itemFragment.querySelector('.cart-btn-minus').onclick = function () { updateQuantity(index, -1); };
            itemFragment.querySelector('.cart-btn-plus').onclick = function () { updateQuantity(index, 1); };
            itemFragment.querySelector('.cart-btn-remove').onclick = function () { removeFromCart(index); };

            cartContainer.appendChild(itemFragment);
          }
        });
        cartSummary.style.display = 'block';
        cartTotal.textContent = formatMoney(totalPrice);
      }
    }

    // Form handlers
    var form = document.getElementById('customer-create-order-form');
    var tableSelectEl = document.getElementById('customer-menu-table');
    var orderTypeSelectEl = form.querySelector('[name="order_type"]');

    orderTypeSelectEl.addEventListener('change', function () {
      var isDineIn = orderTypeSelectEl.value === 'dine_in';
      tableSelectEl.disabled = !isDineIn;
      if (!isDineIn) {
        tableSelectEl.value = '';
      }
    });
    orderTypeSelectEl.dispatchEvent(new Event('change'));

    // Submit order
    document.getElementById('submit-order-btn').addEventListener('click', function () {
      if (cartItems.length === 0) {
        var alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-warning alert-dismissible fade show';
        alertDiv.textContent = 'กรุณาเลือกเมนูก่อนสั่งอาหาร';
        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'btn-close';
        closeBtn.setAttribute('data-bs-dismiss', 'alert');
        alertDiv.appendChild(closeBtn);
        document.getElementById('customer-menu-alert').appendChild(alertDiv);
        return;
      }

      var formData = Object.fromEntries(new FormData(form).entries());
      var payload = Object.assign({}, formData, {
        items: cartItems.map(function (item) {
          return {
            menu_item_id: item.id,
            quantity: item.quantity,
            special_instructions: ''
          };
        })
      });

      var btn = document.getElementById('submit-order-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> กำลังสร้างออเดอร์...';

      fetch('/api/orders', {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(function (res) {
        return res.json();
      }).then(function (saveResult) {
        if (!saveResult.ok) {
          var alertDiv = document.createElement('div');
          alertDiv.className = 'alert alert-danger alert-dismissible fade show';
          alertDiv.textContent = saveResult.message || 'สร้างออเดอร์ไม่สำเร็จ';
          var closeBtn = document.createElement('button');
          closeBtn.type = 'button';
          closeBtn.className = 'btn-close';
          closeBtn.setAttribute('data-bs-dismiss', 'alert');
          alertDiv.appendChild(closeBtn);
          document.getElementById('customer-menu-alert').appendChild(alertDiv);
          btn.disabled = false;
          btn.innerHTML = 'ยืนยันการสั่งอาหาร';
          return;
        }

        window.location.href = '/customer/orders/' + encodeURIComponent(saveResult.data.id) + '?success=สร้างออเดอร์สำเร็จ';
      });
    });

    // Category filter
    var filterButtons = document.querySelectorAll('#category-filters button');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) {
          b.classList.remove('btn-primary', 'active');
          b.classList.add('btn-outline-secondary');
        });
        this.classList.remove('btn-outline-secondary');
        this.classList.add('btn-primary', 'active');

        var filter = this.getAttribute('data-filter');
        var menuContainerEl = document.getElementById('menu-container');
        var categories = menuContainerEl.querySelectorAll('.menu-category');

        categories.forEach(function (cat) {
          var catName = cat.querySelector('.category-name').textContent.trim();
          if (filter === 'all' || catName.indexOf(filter) !== -1) {
            cat.style.display = 'block';
          } else {
            cat.style.display = 'none';
          }
        });
      });
    });

    // Search functionality
    document.getElementById('menu-search').addEventListener('input', function () {
      var searchTerm = this.value.toLowerCase();
      var menuContainerEl = document.getElementById('menu-container');
      var items = menuContainerEl.querySelectorAll('.menu-item-card');

      items.forEach(function (item) {
        var itemName = item.querySelector('.item-name').textContent.toLowerCase();
        var itemDesc = item.querySelector('.item-description').textContent.toLowerCase();
        var parentCol = item.closest('.menu-item-col');

        if (itemName.indexOf(searchTerm) !== -1 || itemDesc.indexOf(searchTerm) !== -1) {
          parentCol.style.display = 'block';
        } else {
          parentCol.style.display = 'none';
        }
      });
    });
  });
};
loadCustomerMenu();
