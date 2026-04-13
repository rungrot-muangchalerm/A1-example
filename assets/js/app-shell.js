(function () {
  const context = Object.assign({}, window.__APP_CONTEXT__ || {});
  context.currentPath = window.location.pathname;
  context.query = Object.fromEntries(new URLSearchParams(window.location.search).entries());
  context.alert = null;
  if (context.query.success) {
    context.alert = { type: 'success', message: context.query.success };
  } else if (context.query.error) {
    context.alert = { type: 'danger', message: context.query.error };
  } else if (context.query.info) {
    context.alert = { type: 'info', message: context.query.info };
  }

  const appConfig = context.appConfig || {};

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function formatMoney(value) {
    const number = Number(value || 0);
    return new Intl.NumberFormat('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(number) ? number : 0);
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

  function setHtml(target, html) {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) return null;
    element.innerHTML = html;
    return element;
  }

  function setText(target, value) {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (!element) return null;
    element.textContent = value;
    return element;
  }

  function showInlineAlert(target, type, message) {
    setHtml(target, `
      <div class="alert alert-${type}" role="alert">${escapeHtml(message)}</div>
    `);
  }

  function getLabel(collectionName, value) {
    const labels = appConfig[collectionName] || {};
    return labels[value] || value || '-';
  }

  function getOrderBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'closed') return 'text-bg-dark';
    if (status === 'paid' || status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'preparing' || status === 'submitted' || status === 'open') return 'text-bg-secondary';
    return 'text-bg-secondary';
  }

  function getPaymentBadgeClass(status) {
    return status === 'paid' ? 'text-bg-success' : 'text-bg-warning';
  }

  function getKitchenBadgeClass(status) {
    if (status === 'cancelled') return 'text-bg-danger';
    if (status === 'served') return 'text-bg-success';
    if (status === 'ready') return 'text-bg-info';
    if (status === 'cooking') return 'text-bg-warning';
    return 'text-bg-secondary';
  }

  function buildQuery(query) {
    const params = new URLSearchParams();
    Object.entries(query || {}).forEach(function ([key, value]) {
      if (value === undefined || value === null || value === '') return;
      params.set(key, value);
    });
    return params.toString();
  }

  function createLoadingCard(message) {
    return `
      <section class="card shadow-sm">
        <div class="card-body py-5 text-center text-secondary">${escapeHtml(message || 'กำลังโหลดข้อมูล...')}</div>
      </section>
    `;
  }

  function createEmptyState(message) {
    return `<div class="text-center text-secondary py-4">${escapeHtml(message || 'ยังไม่มีข้อมูล')}</div>`;
  }

  window.AppShell = {
    context,
    appConfig,
    escapeHtml,
    formatMoney,
    formatDateTime,
    setHtml,
    setText,
    showInlineAlert,
    getLabel,
    getOrderBadgeClass,
    getPaymentBadgeClass,
    getKitchenBadgeClass,
    buildQuery,
    createLoadingCard,
    createEmptyState,
  };

  if (context.alert && context.alert.message) {
    setTimeout(function () {
      window.alert(context.alert.message);
    }, 100);
  }

  document.querySelectorAll('[data-nav-link]').forEach(function (link) {
    var href = link.getAttribute('data-nav-link') || link.getAttribute('href') || '';
    if (!href) return;
    if (context.currentPath === href || (href !== '/' && context.currentPath.startsWith(href + '/'))) {
      link.classList.add('active');
    }
  });

  const logoutButton = document.querySelector('[data-logout-button]');
  if (logoutButton) {
    logoutButton.addEventListener('click', function () {
      fetch('/api/auth/logout', {
        credentials: 'include',
        method: 'POST',
      }).then(function (res) {
        return res.json().then(function (result) {
          return { response: res, result: result };
        });
      }).then(function (data) {
        if (data.response.ok) {
          window.location.href = '/?success=' + encodeURIComponent(data.result.message || 'ออกจากระบบเรียบร้อยแล้ว');
          return;
        }

        window.location.href = '/?error=' + encodeURIComponent(data.result.message || 'เกิดข้อผิดพลาดในการออกจากระบบ');
      });
    });
  }
})();
