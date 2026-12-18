/**
 * PestNova Notification Center
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  function render(container, audience = 'contractor') {
    const db = window.PestStorage.getData();
    const list = (db.notifications || []).filter(n =>
      audience === 'superadmin' ? (n.audience === 'superadmin' || n.audience === 'all') : n.audience !== 'superadmin'
    );

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Notification Center</h1>
          <p class="small text-secondary mb-0">Alerts for services, renewals, follow-ups, attendance, and approvals</p>
        </div>
        <button class="btn btn-sm btn-pn-outline" id="btnMarkAllRead"><i class="bi bi-check2-all me-1"></i>Mark All Read</button>
      </div>

      <div class="pn-card p-3">
        ${list.length ? list.map(n => `
          <div class="d-flex justify-content-between align-items-start gap-3 p-3 border-bottom ${n.read ? '' : 'bg-light rounded'}">
            <div class="d-flex gap-3">
              <div class="pn-kpi-icon ${n.read ? 'bg-secondary bg-opacity-10 text-secondary' : 'bg-success bg-opacity-10 text-success'}">
                <i class="bi bi-bell-fill"></i>
              </div>
              <div>
                <div class="d-flex align-items-center gap-2 mb-1">
                  <span class="fw-bold small">${window.PestUI.escapeHtml(n.title)}</span>
                  <span class="pn-badge pn-badge-primary" style="font-size:0.68rem;">${window.PestUI.escapeHtml(n.type || 'Alert')}</span>
                  ${!n.read ? '<span class="badge bg-danger rounded-pill" style="font-size:0.62rem;">New</span>' : ''}
                </div>
                <div class="small text-secondary">${window.PestUI.escapeHtml(n.message)}</div>
                <div class="text-secondary mt-1" style="font-size:0.72rem;">${window.PestUI.escapeHtml(n.createdAt)}</div>
              </div>
            </div>
            <div class="d-flex gap-1 flex-shrink-0">
              ${!n.read ? `<button class="btn btn-sm btn-light border notif-read-btn" data-id="${n.id}" title="Mark as Read"><i class="bi bi-check2"></i></button>` : ''}
              <button class="btn btn-sm btn-light border text-danger notif-del-btn" data-id="${n.id}" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        `).join('') : '<div class="pn-empty-state"><i class="bi bi-bell-slash"></i>No notifications available.</div>'}
      </div>
    `;

    document.getElementById('btnMarkAllRead')?.addEventListener('click', () => {
      const data = window.PestStorage.getData();
      data.notifications = (data.notifications || []).map(n => {
        const match = audience === 'superadmin' ? (n.audience === 'superadmin' || n.audience === 'all') : n.audience !== 'superadmin';
        return match ? Object.assign({}, n, { read: true }) : n;
      });
      window.PestStorage.setData(data);
      window.PestUI.showToast('All notifications marked as read.', 'success');
      window.PestDashboard?.updateNotifBadge();
      render(container, audience);
    });

    container.querySelectorAll('.notif-read-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('notifications', btn.dataset.id, { read: true });
        window.PestDashboard?.updateNotifBadge();
        render(container, audience);
      });
    });

    container.querySelectorAll('.notif-del-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.deleteRecord('notifications', btn.dataset.id);
        window.PestUI.showToast('Notification deleted.', 'info');
        window.PestDashboard?.updateNotifBadge();
        render(container, audience);
      });
    });
  }

  window.PestNotifications = { render };
})(window);
