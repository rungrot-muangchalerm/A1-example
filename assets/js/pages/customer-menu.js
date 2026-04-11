var loadCustomerMenu = function() {
  var shell = window.AppShell;
  var root = document.getElementById('customer-menu-root');
  if (!root) return;

  var queryString = shell.buildQuery({
    table_code: new URLSearchParams(window.location.search).get('table_code') || '',
  });

  shell.setHtml(root, `
    <div class="d-flex justify-content-center py-5">
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">กำลังโหลด...</span>
        </div>
        <p class="mt-3 text-muted">กำลังโหลดเมนูร้านอาหารบ้านสวน...</p>
      </div>
    </div>
  `);

  fetch('/api/menu' + (queryString ? '?' + queryString : ''), {
    credentials: 'include',
    method: 'GET',
  }).then(function (res) {
    return res.json().then(function (result) {
      return { response: res, result: result };
    });
  }).then(function (data) {
    if (!data.response.ok) {
      shell.setHtml(root, `
        <div class="alert alert-danger" role="alert">
          ${shell.escapeHtml(data.result.message || 'โหลดเมนูไม่สำเร็จ กรุณาลองใหม่')}
        </div>
      `);
      return;
    }

    var resultData = data.result.data || {};
    var currentUser = shell.context.currentUser || {};

    // Build menu HTML
    var menuHtml = '';
    (resultData.groupedMenu || []).forEach(function (group) {
      menuHtml += `
        <div class="mb-4">
          <h3 class="h5 fw-bold mb-3">${shell.escapeHtml(group.categoryName)}</h3>
          <div class="row g-3">
            ${(group.items || []).map(function (item) {
              return `
                <div class="col-md-6 col-lg-4">
                  <div class="card h-100 shadow-sm" data-item-id="${item.id}" data-item-name="${shell.escapeHtml(item.name)}" data-item-price="${item.price}">
                    <div class="bg-light d-flex align-items-center justify-content-center" style="height: 150px;">
                      <span class="display-4">&#127860;</span>
                    </div>
                    <div class="card-body">
                      <h5 class="card-title fw-bold">${shell.escapeHtml(item.name)}</h5>
                      <p class="card-text text-muted small">${shell.escapeHtml(item.description || 'ไม่มีคำอธิบาย')}</p>
                      <div class="d-flex justify-content-between align-items-center">
                        <span class="fw-bold text-primary">${shell.formatMoney(item.price)}</span>
                        <button class="btn btn-primary btn-sm" onclick="addToCart(${item.id}, '${shell.escapeHtml(item.name)}', ${item.price})">
                          เพิ่ม
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

    // Build orders HTML
    var ordersHtml = '';
    if (resultData.orders && resultData.orders.length) {
      ordersHtml = `
        <div class="row g-3">
          ${resultData.orders.map(function (order) {
            return `
              <div class="col-12">
                <div class="card border-0 shadow-sm">
                  <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <div class="fw-bold">${shell.escapeHtml(order.order_number)}</div>
                        <div class="small text-muted">${shell.formatDateTime(order.opened_at)}</div>
                      </div>
                      <span class="badge ${shell.getOrderBadgeClass(order.status)}">
                        ${shell.escapeHtml(shell.getLabel('orderStatusLabels', order.status))}
                      </span>
                    </div>
                    <div class="small text-muted mt-2">
                      ${shell.escapeHtml(shell.getLabel('orderTypeLabels', order.order_type))}
                      ${order.table_number ? ' | โต๊ะ ' + shell.escapeHtml(order.table_number) : ''}
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                      <strong class="text-primary">${shell.formatMoney(order.net_total)}</strong>
                      <a class="btn btn-sm btn-outline-primary" href="/customer/orders/${order.id}">
                        ดูรายละเอียด &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      ordersHtml = `
        <div class="text-center py-4 text-muted">
          <div class="display-6 mb-2">&#127860;</div>
          <p class="mb-0">ยังไม่มีออเดอร์</p>
          <small>เลือกเมนูด้านล่างเพื่อสั่งอาหาร</small>
        </div>
      `;
    }

    shell.setHtml(root, `
      <div id="customer-menu-alert" class="mb-3"></div>
      
      <div class="row g-4">
        <!-- Left Sidebar - Create Order & Cart -->
        <div class="col-xl-4">
          <div class="sticky-top" style="top: 80px; z-index: 100;">
            <!-- Create Order Form -->
            <div class="card shadow-sm mb-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">สร้างออเดอร์ใหม่</h2>
                <form id="customer-create-order-form" class="row g-3">
                  <div class="col-12">
                    <label class="form-label">ประเภทออเดอร์</label>
                    <select class="form-select" name="order_type" required>
                      ${(shell.appConfig.orderTypes || []).map(function (type) {
                        return `<option value="${type}">${shell.escapeHtml(shell.getLabel('orderTypeLabels', type))}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  <div class="col-12">
                    <label class="form-label">โต๊ะ <small class="text-muted">(เฉพาะทานที่ร้าน)</small></label>
                    <select class="form-select" name="table_id" id="customer-menu-table">
                      <option value="">ไม่ระบุโต๊ะ</option>
                      ${(resultData.tables || []).map(function (table) {
                        return `<option value="${table.id}" ${table.is_occupied ? 'disabled' : ''} ${resultData.preselectedTable && String(resultData.preselectedTable.id) === String(table.id) ? 'selected' : ''}>โต๊ะ ${shell.escapeHtml(table.table_number)} ${table.is_occupied ? '(ไม่ว่าง)' : ''}</option>`;
                      }).join('')}
                    </select>
                  </div>
                  <div class="col-12">
                    <label class="form-label">ชื่อผู้ติดต่อ</label>
                    <input class="form-control" type="text" name="contact_name" value="${shell.escapeHtml(currentUser.display_name || '')}" placeholder="เช่น คุณสมชาย">
                  </div>
                  <div class="col-12">
                    <label class="form-label">เบอร์ติดต่อ</label>
                    <input class="form-control" type="text" name="contact_phone" value="${shell.escapeHtml(currentUser.phone || '')}" placeholder="เช่น 0812345678">
                  </div>
                </form>
              </div>
            </div>

            <!-- Cart -->
            <div class="card shadow-sm">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3 d-flex justify-content-between align-items-center">
                  <span>รายการที่สั่ง</span>
                  <span id="cart-count" class="badge bg-primary">0</span>
                </h2>
                <div id="cart-items" class="mb-3">
                  <div class="text-center py-4 text-muted">
                    <div class="display-6 mb-2">&#128722;</div>
                    <p class="mb-0 small">ยังไม่มีรายการ<br>เลือกเมนูเพื่อเพิ่มลงตะกร้า</p>
                  </div>
                </div>
                <div id="cart-summary" style="display: none;">
                  <hr class="my-3">
                  <div class="d-flex justify-content-between mb-2">
                    <span>รวม</span>
                    <strong id="cart-total">฿0.00</strong>
                  </div>
                  <button id="submit-order-btn" class="btn btn-primary w-100">
                    ยืนยันการสั่งอาหาร
                  </button>
                </div>
              </div>
            </div>

            <!-- My Orders -->
            <div class="card shadow-sm mt-4">
              <div class="card-body">
                <h2 class="h5 fw-bold mb-3">ออเดอร์ของฉัน</h2>
                ${ordersHtml}
              </div>
            </div>
          </div>
        </div>

        <!-- Right Content - Menu -->
        <div class="col-xl-8">
          <div class="card shadow-sm">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <h2 class="h4 fw-bold mb-0">เมนูร้านอาหารบ้านสวน</h2>
                <div class="input-group" style="max-width: 250px;">
                  <span class="input-group-text">&#128269;</span>
                  <input type="text" class="form-control" id="menu-search" placeholder="ค้นหาเมนู...">
                </div>
              </div>
              
              <!-- Category Filter -->
              <div class="mb-4">
                <div class="d-flex flex-wrap gap-2" id="category-filters">
                  <button class="btn btn-primary btn-sm active" data-filter="all">ทั้งหมด</button>
                  ${(resultData.groupedMenu || []).map(function (group) {
                    return `<button class="btn btn-outline-secondary btn-sm" data-filter="${shell.escapeHtml(group.categoryName)}">${shell.escapeHtml(group.categoryName)}</button>`;
                  }).join('')}
                </div>
              </div>

              <!-- Menu Items -->
              <div id="menu-container">
                ${menuHtml}
              </div>
            </div>
          </div>
        </div>
      </div>
    `);

    // Cart functionality
    var cartItems = [];
    
    window.addToCart = function(itemId, itemName, itemPrice) {
      var existingItem = cartItems.find(function(item) { return item.id === itemId; });
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cartItems.push({ id: itemId, name: itemName, price: itemPrice, quantity: 1 });
      }
      updateCartUI();
      
      // Show mini notification
      var btn = document.querySelector(`[data-item-id="${itemId}"] .btn`);
      if (btn) {
        var originalText = btn.innerHTML;
        btn.innerHTML = 'เพิ่มแล้ว';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-success');
        setTimeout(function() {
          btn.innerHTML = originalText;
          btn.classList.remove('btn-success');
          btn.classList.add('btn-primary');
        }, 1000);
      }
    };

    window.removeFromCart = function(index) {
      cartItems.splice(index, 1);
      updateCartUI();
    };

    window.updateQuantity = function(index, delta) {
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

      var totalItems = cartItems.reduce(function(sum, item) { return sum + item.quantity; }, 0);
      var totalPrice = cartItems.reduce(function(sum, item) { return sum + (item.price * item.quantity); }, 0);

      cartCount.textContent = totalItems;

      if (cartItems.length === 0) {
        cartContainer.innerHTML = `
          <div class="text-center py-4 text-muted">
            <div class="display-6 mb-2">&#128722;</div>
            <p class="mb-0 small">ยังไม่มีรายการ<br>เลือกเมนูเพื่อเพิ่มลงตะกร้า</p>
          </div>
        `;
        cartSummary.style.display = 'none';
      } else {
        cartContainer.innerHTML = cartItems.map(function(item, index) {
          return `
            <div class="d-flex gap-3 py-2 border-bottom">
              <div class="flex-grow-1">
                <div class="fw-medium">${shell.escapeHtml(item.name)}</div>
                <div class="small text-muted">${shell.formatMoney(item.price)} x ${item.quantity}</div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${index}, -1)">-</button>
                <span class="fw-medium" style="min-width: 24px; text-align: center;">${item.quantity}</span>
                <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${index}, 1)">+</button>
                <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">&#128465;</button>
              </div>
            </div>
          `;
        }).join('');
        cartSummary.style.display = 'block';
        cartTotal.textContent = shell.formatMoney(totalPrice);
      }
    }

    // Form handlers
    var form = document.getElementById('customer-create-order-form');
    var tableSelect = document.getElementById('customer-menu-table');
    var orderTypeSelect = form.querySelector('[name="order_type"]');

    orderTypeSelect.addEventListener('change', function () {
      var isDineIn = orderTypeSelect.value === 'dine_in';
      tableSelect.disabled = !isDineIn;
      if (!isDineIn) {
        tableSelect.value = '';
      }
    });
    orderTypeSelect.dispatchEvent(new Event('change'));

    // Submit order
    document.getElementById('submit-order-btn').addEventListener('click', function() {
      if (cartItems.length === 0) {
        var alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-warning alert-dismissible fade show';
        alertDiv.innerHTML = 'กรุณาเลือกเมนูก่อนสั่งอาหาร <button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
        document.getElementById('customer-menu-alert').appendChild(alertDiv);
        return;
      }

      var formData = Object.fromEntries(new FormData(form).entries());
      var payload = Object.assign({}, formData, {
        items: cartItems.map(function(item) {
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
          alertDiv.innerHTML = shell.escapeHtml(saveResult.message || 'สร้างออเดอร์ไม่สำเร็จ') + '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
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
    filterButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        filterButtons.forEach(function(b) {
          b.classList.remove('btn-primary', 'active');
          b.classList.add('btn-outline-secondary');
        });
        this.classList.remove('btn-outline-secondary');
        this.classList.add('btn-primary', 'active');
        
        var filter = this.dataset.filter;
        var menuContainer = document.getElementById('menu-container');
        var categories = menuContainer.querySelectorAll('.mb-4');
        
        categories.forEach(function(cat) {
          var catName = cat.querySelector('h3').textContent.trim();
          if (filter === 'all' || catName.includes(filter)) {
            cat.style.display = 'block';
          } else {
            cat.style.display = 'none';
          }
        });
      });
    });

    // Search functionality
    document.getElementById('menu-search').addEventListener('input', function() {
      var searchTerm = this.value.toLowerCase();
      var menuContainer = document.getElementById('menu-container');
      var items = menuContainer.querySelectorAll('.card');
      
      items.forEach(function(item) {
        var itemName = item.querySelector('.card-title').textContent.toLowerCase();
        var itemDesc = item.querySelector('.card-text').textContent.toLowerCase();
        var parentCol = item.closest('.col-md-6');
        
        if (itemName.includes(searchTerm) || itemDesc.includes(searchTerm)) {
          parentCol.style.display = 'block';
        } else {
          parentCol.style.display = 'none';
        }
      });
    });
  });
};
loadCustomerMenu();
