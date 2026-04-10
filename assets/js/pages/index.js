var loadIndexMenu = function() {
  var shell = window.AppShell || {};
  var root = document.getElementById('index-menu-root');
  if (!root) return;
  
  // Helper functions fallback
  function escapeHtml(value) {
    if (shell.escapeHtml) return shell.escapeHtml(value);
    return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  
  function formatMoney(value) {
    if (shell.formatMoney) return shell.formatMoney(value);
    var num = Number(value || 0);
    return num.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  }

  // Check if user is logged in
  var isLoggedIn = !!(shell.context && shell.context.currentUser);
  var orderLink = isLoggedIn ? '/customer/menu' : '/login';
  var orderText = isLoggedIn ? 'สั่งเลย' : 'เข้าสู่ระบบ';

  root.innerHTML = `
    <div class="col-12 text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">กำลังโหลด...</span>
      </div>
      <p class="mt-3 text-muted">กำลังโหลดเมนู...</p>
    </div>
  `;

  fetch('/api/public/menu', {
    method: 'GET',
  }).then(function(res) {
    return res.json();
  }).then(function(result) {
    if (!result.ok) {
      root.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger" role="alert">
            ${escapeHtml(result.message || 'โหลดเมนูไม่สำเร็จ')}
          </div>
        </div>
      `;
      return;
    }

    var menuItems = result.data?.menuItems || [];
    
    // Take only first 4 items for display
    var displayItems = menuItems.slice(0, 4);

    if (displayItems.length === 0) {
      root.innerHTML = `
        <div class="col-12 text-center py-5">
          <div class="display-4 mb-3">&#127860;</div>
          <h5 class="text-muted">ยังไม่มีเมนูในระบบ</h5>
          <p class="text-muted">กรุณาติดต่อทางร้าน</p>
        </div>
      `;
      return;
    }

    root.innerHTML = displayItems.map(function(item) {
      var imageHtml = item.image_path 
        ? `<img src="${escapeHtml(item.image_path)}" alt="" style="height: 180px; object-fit: cover;" class="card-img-top">`
        : `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 180px;"><span class="display-4">&#127860;</span></div>`;
      
      return `
        <div class="col-md-6 col-lg-3">
          <div class="card h-100 shadow-sm">
            ${imageHtml}
            <div class="card-body">
              <span class="badge bg-secondary">${escapeHtml(item.category_name)}</span>
              <h5 class="card-title fw-bold mt-2">${escapeHtml(item.name)}</h5>
              <p class="card-text text-muted small">${escapeHtml(item.description || 'ไม่มีคำอธิบาย')}</p>
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold text-primary fs-5">${formatMoney(item.price)}</span>
                <a href="${orderLink}" class="btn btn-primary btn-sm">${orderText}</a>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  });
};

// Show alert from query params (success/error)
var showQueryAlert = function() {
  var params = new URLSearchParams(window.location.search);
  var success = params.get('success');
  var error = params.get('error');
  if (success) {
    window.alert(success);
    // Remove query param from URL without reloading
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
  // If AppShell not ready yet, wait for it
  var checkInterval = setInterval(function() {
    if (window.AppShell) {
      clearInterval(checkInterval);
      loadIndexMenu();
      showQueryAlert();
    }
  }, 50);
  // Timeout after 5 seconds
  setTimeout(function() {
    clearInterval(checkInterval);
    loadIndexMenu();
    showQueryAlert();
  }, 5000);
}
