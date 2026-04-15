var root = document.getElementById('kitchen-root');
var autoRefresh = true;
var refreshInterval;

if (root) {
  var loadingTemplate = root.querySelector('#kitchen-loading-template');
  var loadingFragment = loadingTemplate ? loadingTemplate.content.cloneNode(true) : null;
  if (loadingFragment) {
    var currentMain = root.querySelector('#kitchen-main-content');
    if (!currentMain) {
      root.textContent = '';
      root.appendChild(loadingFragment);
    }
  }

  fetch('/api/kitchen/queue', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var errorTemplate = root.querySelector('#kitchen-error-template');
      var errorFragment = errorTemplate ? errorTemplate.content.cloneNode(true) : null;
      if (errorFragment) {
        errorFragment.querySelector('.alert').textContent = data.message || 'โหลดคิวครัวไม่สำเร็จ';
        root.textContent = '';
        root.appendChild(errorFragment);
      }
      return;
    }

    var resultData = data.data || {};
    var items = resultData.items || [];

    var waitingItems = items.filter(function (i) { return i.kitchen_status === 'waiting'; });
    var cookingItems = items.filter(function (i) { return i.kitchen_status === 'cooking'; });
    var readyItems = items.filter(function (i) { return i.kitchen_status === 'ready'; });

    var existingMain = root.querySelector('#kitchen-main-content');
    if (!existingMain) {
      var mainTemplate = root.querySelector('#kitchen-main-template');
      var mainFragment = mainTemplate ? mainTemplate.content.cloneNode(true) : null;
      if (mainFragment) {
        var mainDiv = document.createElement('div');
        mainDiv.id = 'kitchen-main-content';
        while (mainFragment.firstChild) {
          mainDiv.appendChild(mainFragment.firstChild);
        }
        root.textContent = '';
        root.appendChild(mainDiv);
      }
    }

    document.getElementById('stat-waiting').textContent = waitingItems.length;
    document.getElementById('stat-cooking').textContent = cookingItems.length;
    document.getElementById('stat-ready').textContent = readyItems.length;
    document.getElementById('stat-total').textContent = items.length;

    var autoRefreshBtn = document.getElementById('auto-refresh-btn');
    autoRefreshBtn.className = autoRefresh ? 'btn btn-success' : 'btn btn-outline-secondary';
    autoRefreshBtn.innerHTML = (autoRefresh ? '&#128276;' : '&#128277;') + ' อัปเดตอัตโนมัติ';

    document.getElementById('last-updated').textContent = 'อัปเดตล่าสุด: ' + new Date().toLocaleTimeString('th-TH');

    var queueContainer = document.getElementById('kitchen-queue');
    queueContainer.textContent = '';

    if (items.length === 0) {
      var emptyTemplate = root.querySelector('#kitchen-empty-template');
      var emptyFragment = emptyTemplate ? emptyTemplate.content.cloneNode(true) : null;
      if (emptyFragment) {
        queueContainer.appendChild(emptyFragment);
      }
    } else {
      if (waitingItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('รอปรุง', 'warning', waitingItems, true));
      }
      if (cookingItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('กำลังปรุง', 'primary', cookingItems, true));
      }
      if (readyItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('พร้อมเสิร์ฟ', 'info', readyItems, false));
      }
    }

    bindActionButtons();

    document.getElementById('refresh-btn').onclick = loadKitchenData;

    document.getElementById('auto-refresh-btn').onclick = function () {
      autoRefresh = !autoRefresh;
      this.className = autoRefresh ? 'btn btn-success' : 'btn btn-outline-secondary';
      this.innerHTML = (autoRefresh ? '&#128276;' : '&#128277;') + ' อัปเดตอัตโนมัติ';

      if (autoRefresh) {
        startAutoRefresh();
      } else {
        stopAutoRefresh();
      }
    };

    if (autoRefresh) {
      startAutoRefresh();
    }
  });

  window.addEventListener('beforeunload', stopAutoRefresh);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildStatusSection(title, color, items, showActions) {
  var sectionTemplate = root.querySelector('#kitchen-section-template');
  var sectionFragment = sectionTemplate ? sectionTemplate.content.cloneNode(true) : null;
  if (!sectionFragment) {
    return document.createElement('div');
  }

  var section = sectionFragment.querySelector('.kitchen-section');
  sectionFragment.querySelector('.section-name').textContent = title;
  sectionFragment.querySelector('.section-count').textContent = items.length;

  var titleEl = sectionFragment.querySelector('.section-title');
  titleEl.className = 'fw-bold mb-3 section-title text-' + color;

  var itemsContainer = sectionFragment.querySelector('.section-items');

  items.forEach(function (item) {
    var itemTemplate = root.querySelector('#kitchen-item-template');
    var itemFragment = itemTemplate ? itemTemplate.content.cloneNode(true) : null;
    if (itemFragment) {
      var card = itemFragment.querySelector('.kitchen-item-card');
      card.classList.add('border-' + color);

      var isUrgent = item.waiting_minutes > 20;
      if (isUrgent) {
        card.classList.add('border-danger');
      }

      itemFragment.querySelector('.item-order-number').textContent = item.order_number;
      itemFragment.querySelector('.item-table').textContent = 'โต๊ะ ' + (item.table_number || '-');

      var waitingBadge = itemFragment.querySelector('.item-waiting-time');
      waitingBadge.className = 'badge item-waiting-time ' + (isUrgent ? 'bg-danger' : 'bg-secondary');
      waitingBadge.textContent = item.waiting_minutes + ' นาที';

      itemFragment.querySelector('.item-menu-name').textContent = item.menu_name;
      itemFragment.querySelector('.item-quantity').textContent = 'x' + item.quantity;

      var instructionsDiv = itemFragment.querySelector('.item-instructions');
      if (item.special_instructions) {
        instructionsDiv.style.display = 'block';
        instructionsDiv.innerHTML = '&#128172; ' + escapeHtml(item.special_instructions);
      }

      var actionsDiv = itemFragment.querySelector('.item-actions');
      if (showActions) {
        if (item.kitchen_status === 'waiting') {
          var startBtn = document.createElement('button');
          startBtn.className = 'btn btn-primary btn-sm flex-fill';
          startBtn.textContent = 'เริ่มปรุง';
          startBtn.setAttribute('data-action', 'start');
          startBtn.setAttribute('data-id', item.id);
          actionsDiv.appendChild(startBtn);
        } else if (item.kitchen_status === 'cooking') {
          var readyBtn = document.createElement('button');
          readyBtn.className = 'btn btn-info btn-sm flex-fill text-white';
          readyBtn.textContent = 'พร้อมเสิร์ฟ';
          readyBtn.setAttribute('data-action', 'ready');
          readyBtn.setAttribute('data-id', item.id);
          actionsDiv.appendChild(readyBtn);
        }

        var cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn-outline-danger btn-sm';
        cancelBtn.innerHTML = '&#10060;';
        cancelBtn.setAttribute('data-action', 'cancel');
        cancelBtn.setAttribute('data-id', item.id);
        actionsDiv.appendChild(cancelBtn);

        actionsDiv.className = 'item-actions d-flex gap-2';
      } else {
        var servedBtn = document.createElement('button');
        servedBtn.className = 'btn btn-success btn-sm w-100';
        servedBtn.textContent = 'เสิร์ฟแล้ว';
        servedBtn.setAttribute('data-action', 'served');
        servedBtn.setAttribute('data-id', item.id);
        actionsDiv.appendChild(servedBtn);
        actionsDiv.className = 'item-actions';
      }

      itemsContainer.appendChild(itemFragment);
    }
  });

  return sectionFragment;
}

function bindActionButtons() {
  var buttons = root.querySelectorAll('[data-action]');
  buttons.forEach(function (btn) {
    btn.onclick = function () {
      var action = this.getAttribute('data-action');
      var id = this.getAttribute('data-id');
      updateItemStatus(id, action);
    };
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
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var alertDiv = document.createElement('div');
      alertDiv.className = 'alert alert-danger alert-dismissible fade show';
      alertDiv.textContent = data.message || 'อัปเดตสถานะไม่สำเร็จ';
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-close';
      closeBtn.setAttribute('data-bs-dismiss', 'alert');
      alertDiv.appendChild(closeBtn);
      document.getElementById('kitchen-alert').appendChild(alertDiv);
      return;
    }

    var alert = document.createElement('div');
    alert.className = 'alert alert-success alert-dismissible fade show';
    alert.textContent = 'อัปเดตเป็น "' + actionLabels[status] + '" สำเร็จ';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn-close';
    closeBtn.setAttribute('data-bs-dismiss', 'alert');
    alert.appendChild(closeBtn);
    document.getElementById('kitchen-alert').appendChild(alert);

    setTimeout(function () { alert.remove(); }, 3000);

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

function loadKitchenData() {
  var loadingTemplate = root.querySelector('#kitchen-loading-template');
  var loadingFragment = loadingTemplate ? loadingTemplate.content.cloneNode(true) : null;
  if (loadingFragment) {
    var currentMain = root.querySelector('#kitchen-main-content');
    if (!currentMain) {
      root.textContent = '';
      root.appendChild(loadingFragment);
    }
  }

  fetch('/api/kitchen/queue', {
    credentials: 'include',
    method: 'GET'
  }).then(res => res.json()).then(data => {
    if (!data.ok) {
      var errorTemplate = root.querySelector('#kitchen-error-template');
      var errorFragment = errorTemplate ? errorTemplate.content.cloneNode(true) : null;
      if (errorFragment) {
        errorFragment.querySelector('.alert').textContent = data.message || 'โหลดคิวครัวไม่สำเร็จ';
        root.textContent = '';
        root.appendChild(errorFragment);
      }
      return;
    }

    var resultData = data.data || {};
    var items = resultData.items || [];

    var waitingItems = items.filter(function (i) { return i.kitchen_status === 'waiting'; });
    var cookingItems = items.filter(function (i) { return i.kitchen_status === 'cooking'; });
    var readyItems = items.filter(function (i) { return i.kitchen_status === 'ready'; });

    var existingMain = root.querySelector('#kitchen-main-content');
    if (!existingMain) {
      var mainTemplate = root.querySelector('#kitchen-main-template');
      var mainFragment = mainTemplate ? mainTemplate.content.cloneNode(true) : null;
      if (mainFragment) {
        var mainDiv = document.createElement('div');
        mainDiv.id = 'kitchen-main-content';
        while (mainFragment.firstChild) {
          mainDiv.appendChild(mainFragment.firstChild);
        }
        root.textContent = '';
        root.appendChild(mainDiv);
      }
    }

    document.getElementById('stat-waiting').textContent = waitingItems.length;
    document.getElementById('stat-cooking').textContent = cookingItems.length;
    document.getElementById('stat-ready').textContent = readyItems.length;
    document.getElementById('stat-total').textContent = items.length;

    var autoRefreshBtn = document.getElementById('auto-refresh-btn');
    autoRefreshBtn.className = autoRefresh ? 'btn btn-success' : 'btn btn-outline-secondary';
    autoRefreshBtn.innerHTML = (autoRefresh ? '&#128276;' : '&#128277;') + ' อัปเดตอัตโนมัติ';

    document.getElementById('last-updated').textContent = 'อัปเดตล่าสุด: ' + new Date().toLocaleTimeString('th-TH');

    var queueContainer = document.getElementById('kitchen-queue');
    queueContainer.textContent = '';

    if (items.length === 0) {
      var emptyTemplate = root.querySelector('#kitchen-empty-template');
      var emptyFragment = emptyTemplate ? emptyTemplate.content.cloneNode(true) : null;
      if (emptyFragment) {
        queueContainer.appendChild(emptyFragment);
      }
    } else {
      if (waitingItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('รอปรุง', 'warning', waitingItems, true));
      }
      if (cookingItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('กำลังปรุง', 'primary', cookingItems, true));
      }
      if (readyItems.length > 0) {
        queueContainer.appendChild(buildStatusSection('พร้อมเสิร์ฟ', 'info', readyItems, false));
      }
    }

    bindActionButtons();

    document.getElementById('refresh-btn').onclick = loadKitchenData;

    document.getElementById('auto-refresh-btn').onclick = function () {
      autoRefresh = !autoRefresh;
      this.className = autoRefresh ? 'btn btn-success' : 'btn btn-outline-secondary';
      this.innerHTML = (autoRefresh ? '&#128276;' : '&#128277;') + ' อัปเดตอัตโนมัติ';

      if (autoRefresh) {
        startAutoRefresh();
      } else {
        stopAutoRefresh();
      }
    };

    if (autoRefresh) {
      startAutoRefresh();
    }
  });
}
