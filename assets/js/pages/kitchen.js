var loadKitchen = function() {
  var shell = window.AppShell;
  var root = document.getElementById('kitchen-root');
  if (!root) return;

  var autoRefresh = true;
  var refreshInterval;

  function loadKitchenData() {
    shell.setHtml(root, `
      <div class="d-flex justify-content-center py-5">
        <div class="text-center">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">กำลังโหลด...</span>
          </div>
          <p class="mt-3 text-muted">กำลังโหลดคิวครัว...</p>
        </div>
      </div>
    `);

    fetch('/api/kitchen/queue', {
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
            ${shell.escapeHtml(data.result.message || 'โหลดคิวครัวไม่สำเร็จ')}
          </div>
        `);
        return;
      }

      var resultData = data.result.data || {};
      var items = resultData.items || [];

      // Group by status
      var waitingItems = items.filter(function(i) { return i.kitchen_status === 'waiting'; });
      var cookingItems = items.filter(function(i) { return i.kitchen_status === 'cooking'; });
      var readyItems = items.filter(function(i) { return i.kitchen_status === 'ready'; });

      // Stats
      var statsHtml = `
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="card border-warning border-2">
              <div class="card-body text-center">
                <div class="display-6 fw-bold text-warning">${waitingItems.length}</div>
                <div class="text-muted small">รอปรุง</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-primary border-2">
              <div class="card-body text-center">
                <div class="display-6 fw-bold text-primary">${cookingItems.length}</div>
                <div class="text-muted small">กำลังปรุง</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-info border-2">
              <div class="card-body text-center">
                <div class="display-6 fw-bold text-info">${readyItems.length}</div>
                <div class="text-muted small">พร้อมเสิร์ฟ</div>
              </div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card border-success border-2">
              <div class="card-body text-center">
                <div class="display-6 fw-bold text-success">${items.length}</div>
                <div class="text-muted small">ทั้งหมด</div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Kitchen queue HTML
      var queueHtml = '';
      
      if (items.length === 0) {
        queueHtml = `
          <div class="card">
            <div class="card-body text-center py-5">
              <div class="display-4 mb-3">&#9749;</div>
              <h5 class="text-muted">ไม่มีคิวอาหารตอนนี้</h5>
              <p class="text-muted mb-0">พักผ่อนก่อนนะ พ่อครัว!</p>
            </div>
          </div>
        `;
      } else {
        // Waiting section
        if (waitingItems.length > 0) {
          queueHtml += buildStatusSection('รอปรุง', 'warning', waitingItems, true);
        }
        
        // Cooking section
        if (cookingItems.length > 0) {
          queueHtml += buildStatusSection('กำลังปรุง', 'primary', cookingItems, true);
        }
        
        // Ready section
        if (readyItems.length > 0) {
          queueHtml += buildStatusSection('พร้อมเสิร์ฟ', 'info', readyItems, false);
        }
      }

      shell.setHtml(root, `
        <div id="kitchen-alert" class="mb-3"></div>
        
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
          <div>
            <h1 class="h3 fw-bold mb-1">คิวครัว</h1>
            <p class="text-muted mb-0">จัดการคิวอาหารและอัปเดตสถานะ</p>
          </div>
          <div class="d-flex gap-2">
            <button class="btn ${autoRefresh ? 'btn-success' : 'btn-outline-secondary'}" id="auto-refresh-btn">
              ${autoRefresh ? '&#128276;' : '&#128277;'} อัปเดตอัตโนมัติ
            </button>
            <button class="btn btn-primary" id="refresh-btn">
              &#128260; รีเฟรช
            </button>
          </div>
        </div>

        <!-- Stats -->
        ${statsHtml}

        <!-- Queue -->
        <div id="kitchen-queue">
          ${queueHtml}
        </div>

        <!-- Last Updated -->
        <div class="text-center text-muted small mt-3">
          อัปเดตล่าสุด: ${new Date().toLocaleTimeString('th-TH')}
        </div>
      `);

      // Bind events
      bindActionButtons();
      
      document.getElementById('refresh-btn').addEventListener('click', loadKitchenData);
      
      document.getElementById('auto-refresh-btn').addEventListener('click', function() {
        autoRefresh = !autoRefresh;
        this.className = autoRefresh ? 'btn btn-success' : 'btn btn-outline-secondary';
        this.innerHTML = `${autoRefresh ? '&#128276;' : '&#128277;'} อัปเดตอัตโนมัติ`;
        
        if (autoRefresh) {
          startAutoRefresh();
        } else {
          stopAutoRefresh();
        }
      });

      if (autoRefresh) {
        startAutoRefresh();
      }
    });
  }

  function buildStatusSection(title, color, items, showActions) {
    var borderColor = `border-${color}`;
    var textColor = `text-${color}`;

    return `
      <div class="mb-4">
        <h5 class="fw-bold mb-3 ${textColor}">
          ${title} <span class="badge bg-secondary">${items.length}</span>
        </h5>
        <div class="row g-3">
          ${items.map(function(item) {
            var isUrgent = item.waiting_minutes > 20;
            return `
              <div class="col-md-6 col-lg-4">
                <div class="card ${borderColor} border-3 border-start-0 border-end-0 border-bottom-0 ${isUrgent ? 'border-danger' : ''}">
                  <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <div class="fw-bold">${shell.escapeHtml(item.order_number)}</div>
                        <div class="small text-muted">โต๊ะ ${shell.escapeHtml(item.table_number || '-')}</div>
                      </div>
                      <span class="badge ${isUrgent ? 'bg-danger' : 'bg-secondary'}">
                        ${item.waiting_minutes} นาที
                      </span>
                    </div>
                    
                    <div class="mb-3">
                      <div class="fw-medium">${shell.escapeHtml(item.menu_name)}</div>
                      <div class="text-primary fw-bold">x${item.quantity}</div>
                      ${item.special_instructions ? `<div class="small text-warning mt-1">&#128172; ${shell.escapeHtml(item.special_instructions)}</div>` : ''}
                    </div>

                    ${showActions ? `
                      <div class="d-flex gap-2">
                        ${item.kitchen_status === 'waiting' ? `
                          <button class="btn btn-primary btn-sm flex-fill" data-action="start" data-id="${item.id}">
                            เริ่มปรุง
                          </button>
                        ` : ''}
                        ${item.kitchen_status === 'cooking' ? `
                          <button class="btn btn-info btn-sm flex-fill text-white" data-action="ready" data-id="${item.id}">
                            พร้อมเสิร์ฟ
                          </button>
                        ` : ''}
                        <button class="btn btn-outline-danger btn-sm" data-action="cancel" data-id="${item.id}">
                          &#10060;
                        </button>
                      </div>
                    ` : `
                      <button class="btn btn-success btn-sm w-100" data-action="served" data-id="${item.id}">
                        เสิร์ฟแล้ว
                      </button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function bindActionButtons() {
    var buttons = root.querySelectorAll('[data-action]');
    buttons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var action = this.dataset.action;
        var id = this.dataset.id;
        updateItemStatus(id, action);
      });
    });
  }

  function updateItemStatus(id, status) {
    var actionLabels = {
      start: 'เริ่มปรุง',
      ready: 'พร้อมเสิร์ฟ',
      served: 'เสิร์ฟแล้ว',
      cancel: 'ยกเลิก'
    };

    fetch('/api/kitchen/items/' + id + '/status', {
      credentials: 'include',
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: status })
    }).then(function(res) {
      return res.json().then(function(result) {
        return { response: res, result: result };
      });
    }).then(function(data) {
      if (!data.response.ok) {
        var alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-danger alert-dismissible fade show';
        alertDiv.innerHTML = `${shell.escapeHtml(data.result.message || 'อัปเดตสถานะไม่สำเร็จ')} <button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
        document.getElementById('kitchen-alert').appendChild(alertDiv);
        return;
      }
      
      // Show success notification
      var alert = document.createElement('div');
      alert.className = 'alert alert-success alert-dismissible fade show';
      alert.innerHTML = `
        อัปเดตเป็น "${actionLabels[status]}" สำเร็จ
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
      `;
      document.getElementById('kitchen-alert').appendChild(alert);
      
      setTimeout(function() { alert.remove(); }, 3000);
      
      // Refresh data
      loadKitchenData();
    });
  }

  function startAutoRefresh() {
    stopAutoRefresh();
    refreshInterval = setInterval(loadKitchenData, 10000);
  }

  function stopAutoRefresh() {
    if (refreshInterval) {
      clearInterval(refreshInterval);
      refreshInterval = null;
    }
  }

  // Initial load
  loadKitchenData();

  // Cleanup on page unload
  window.addEventListener('beforeunload', stopAutoRefresh);
};
loadKitchen();
