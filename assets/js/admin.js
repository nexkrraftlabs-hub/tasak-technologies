/**
 * PestNova Super Admin Panel
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let currentView = 'dashboard';
  const charts = {};

  const SA_MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { id: 'contractors', label: 'Contractors', icon: 'bi-building' },
    { id: 'approvals', label: 'Approvals', icon: 'bi-check-circle' },
    { id: 'plans', label: 'Subscription Plans', icon: 'bi-tags' },
    { id: 'payments', label: 'Payments', icon: 'bi-credit-card' },
    { id: 'offers', label: 'Offers', icon: 'bi-percent' },
    { id: 'cms', label: 'Website CMS', icon: 'bi-layout-text-window' },
    { id: 'notifications', label: 'Notifications', icon: 'bi-bell' },
    { id: 'reports', label: 'Reports', icon: 'bi-bar-chart' },
    { id: 'settings', label: 'Settings', icon: 'bi-gear' }
  ];

  function destroyCharts() {
    Object.keys(charts).forEach(k => { if (charts[k]) charts[k].destroy(); });
  }

  function init() {
    const session = window.PestAuth.getSession();
    if (!session || session.role !== 'superadmin') {
      window.PestAuth.demoLogin('superadmin');
    }

    document.getElementById('btnSaToggle').addEventListener('click', () => {
      const sb = document.getElementById('saSidebar');
      const bd = document.getElementById('saSidebarBackdrop');
      if (window.innerWidth < 992) { sb.classList.toggle('mobile-open'); bd.classList.toggle('show'); }
      else sb.classList.toggle('collapsed');
    });
    document.getElementById('saSidebarBackdrop').addEventListener('click', () => {
      document.getElementById('saSidebar').classList.remove('mobile-open');
      document.getElementById('saSidebarBackdrop').classList.remove('show');
    });
    document.getElementById('btnSaLogout').addEventListener('click', () => window.PestAuth.logout('login.html'));

    navigate('dashboard');
  }

  function renderSidebar() {
    const db = window.PestStorage.getData();
    const pendingCount = (db.contractors || []).filter(c => c.approvalStatus === 'Pending Approval').length;
    const nav = document.getElementById('saSidebarNav');
    nav.innerHTML = SA_MENU.map(m => `
      <button type="button" class="pn-nav-item ${m.id === currentView ? 'active' : ''}" data-view="${m.id}">
        <i class="bi ${m.icon}"></i>
        <span class="pn-sidebar-label">${m.label}</span>
        ${m.id === 'approvals' && pendingCount > 0 ? `<span class="pn-sidebar-badge bg-warning text-dark">${pendingCount}</span>` : ''}
      </button>
    `).join('');
    nav.querySelectorAll('.pn-nav-item').forEach(b => {
      b.addEventListener('click', () => {
        navigate(b.dataset.view);
        if (window.innerWidth < 992) {
          document.getElementById('saSidebar').classList.remove('mobile-open');
          document.getElementById('saSidebarBackdrop').classList.remove('show');
        }
      });
    });
  }

  function navigate(viewId) {
    currentView = viewId;
    renderSidebar();
    destroyCharts();
    const container = document.getElementById('saViewContainer');
    if (viewId === 'dashboard') renderDashboard(container);
    else if (viewId === 'contractors') renderContractors(container, false);
    else if (viewId === 'approvals') renderContractors(container, true);
    else if (viewId === 'plans') renderPlans(container);
    else if (viewId === 'payments') renderPayments(container);
    else if (viewId === 'offers') renderOffers(container);
    else if (viewId === 'cms') renderCMS(container);
    else if (viewId === 'notifications') renderNotificationsComposer(container);
    else if (viewId === 'reports') renderSaReports(container);
    else if (viewId === 'settings') renderSaSettings(container);
  }

  function renderDashboard(container) {
    const db = window.PestStorage.getData();
    const contractors = db.contractors || [];
    const payments = db.payments || [];
    const plans = db.plans || [];
    const today = window.PestStorage.formatDateISO(new Date());
    const in30 = window.PestStorage.addDaysISO(today, 30);

    const active = contractors.filter(c => c.approvalStatus === 'Approved').length;
    const pending = contractors.filter(c => c.approvalStatus === 'Pending Approval').length;
    const revenue = payments.filter(p => p.status === 'Successful').reduce((s, p) => s + Number(p.amount || 0), 0);
    const expiring = contractors.filter(c => c.subscriptionExpiry && c.subscriptionExpiry <= in30).length;

    container.innerHTML = `
      <h1 class="h4 fw-bold mb-1">Super Admin Dashboard</h1>
      <p class="small text-secondary mb-4">Platform-wide SaaS metrics, contractor approvals, and subscription revenue</p>

      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Total Contractors</span><div class="pn-kpi-value">${contractors.length}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Active Contractors</span><div class="pn-kpi-value text-success">${active}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Pending Approvals</span><div class="pn-kpi-value text-warning">${pending}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Subscription Revenue</span><div class="pn-kpi-value text-success">${window.PestUI.formatCurrency(revenue)}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Active Subscriptions</span><div class="pn-kpi-value text-primary">${active}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Expiring (30d)</span><div class="pn-kpi-value text-danger">${expiring}</div></div></div>
      </div>

      <div class="row g-3">
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Contractor Growth</h6><canvas id="saGrowth" height="170"></canvas></div></div>
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Subscription Revenue (₹)</h6><canvas id="saRev" height="170"></canvas></div></div>
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Plan Distribution</h6><canvas id="saPlans" height="170"></canvas></div></div>
      </div>
    `;

    charts.g = new Chart(document.getElementById('saGrowth'), {
      type: 'line',
      data: { labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Current'], datasets: [{ label: 'Contractors', data: [1, 2, 3, 4, contractors.length], borderColor: '#16845B', tension: 0.35 }] },
      options: { plugins: { legend: { display: false } } }
    });
    charts.r = new Chart(document.getElementById('saRev'), {
      type: 'bar',
      data: { labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Current'], datasets: [{ label: 'Revenue', data: [4500, 7900, 12500, 18000, revenue], backgroundColor: '#3977D5', borderRadius: 6 }] },
      options: { plugins: { legend: { display: false } } }
    });
    charts.p = new Chart(document.getElementById('saPlans'), {
      type: 'doughnut',
      data: {
        labels: plans.map(p => p.name),
        datasets: [{ data: plans.map(p => contractors.filter(c => c.planId === p.id).length), backgroundColor: ['#3977D5', '#16845B', '#7C3AED'] }]
      }
    });
  }

  function renderContractors(container, onlyPending) {
    const db = window.PestStorage.getData();
    const plans = db.plans || [];
    const list = onlyPending
      ? (db.contractors || []).filter(c => c.approvalStatus === 'Pending Approval')
      : (db.contractors || []);

    container.innerHTML = `
      <h1 class="h4 fw-bold mb-1">${onlyPending ? 'Pending Contractor Approvals' : 'Contractor Management'}</h1>
      <p class="small text-secondary mb-3">Approve, reject, suspend, or change subscription plans</p>
      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Contractor</th><th>Business</th><th>Phone / Email</th><th>Plan</th><th>Payment</th><th>Status</th><th>Reg. Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map(c => {
                const plan = plans.find(p => p.id === c.planId);
                return `
                  <tr>
                    <td class="fw-semibold">${window.PestUI.escapeHtml(c.name)}</td>
                    <td>${window.PestUI.escapeHtml(c.businessName)}</td>
                    <td class="small">${window.PestUI.escapeHtml(c.phone)}<br><span class="text-secondary">${window.PestUI.escapeHtml(c.email)}</span></td>
                    <td>
                      <select class="form-select form-select-sm sa-plan-sel" data-id="${c.id}" style="width:140px;">
                        ${plans.map(p => `<option value="${p.id}" ${c.planId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
                      </select>
                    </td>
                    <td><span class="pn-badge ${c.paymentStatus === 'Successful' ? 'pn-badge-success' : 'pn-badge-warning'}">${c.paymentStatus}</span></td>
                    <td><span class="pn-badge ${c.approvalStatus === 'Approved' ? 'pn-badge-success' : c.approvalStatus === 'Pending Approval' ? 'pn-badge-warning' : 'pn-badge-danger'}">${c.approvalStatus}</span></td>
                    <td class="text-nowrap small">${window.PestUI.formatDateReadable(c.registrationDate)}</td>
                    <td class="text-nowrap">
                      ${c.approvalStatus !== 'Approved' ? `<button class="btn btn-sm btn-pn-primary sa-approve" data-id="${c.id}">Approve</button>` : ''}
                      ${c.approvalStatus === 'Pending Approval' ? `<button class="btn btn-sm btn-outline-danger sa-reject" data-id="${c.id}">Reject</button>` : ''}
                      ${c.approvalStatus === 'Approved' ? `<button class="btn btn-sm btn-light border text-danger sa-suspend" data-id="${c.id}">Suspend</button>` : ''}
                    </td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="8" class="text-center text-secondary py-4">No contractors in this view.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelectorAll('.sa-plan-sel').forEach(sel => {
      sel.addEventListener('change', () => {
        window.PestStorage.updateRecord('contractors', sel.dataset.id, { planId: sel.value });
        window.PestUI.showToast('Contractor plan updated.', 'success');
      });
    });

    container.querySelectorAll('.sa-approve').forEach(btn => {
      btn.addEventListener('click', () => {
        const c = (db.contractors || []).find(x => x.id === btn.dataset.id);
        window.PestStorage.updateRecord('contractors', c.id, { approvalStatus: 'Approved', paymentStatus: 'Successful' });
        window.PestStorage.addRecord('notifications', {
          type: 'Contractor approved',
          title: `Account Approved — ${c.businessName}`,
          message: `Your PestNova subscription is now active.`,
          audience: 'contractor',
          read: false,
          createdAt: `${window.PestStorage.formatDateISO(new Date())} Just now`
        });
        window.PestUI.showToast(`Approved ${c.businessName}!`, 'success');
        navigate(currentView);
      });
    });

    container.querySelectorAll('.sa-reject').forEach(btn => {
      btn.addEventListener('click', () => {
        const reason = prompt('Enter rejection reason (Demo):', 'Incomplete GST/business verification');
        if (reason === null) return;
        window.PestStorage.updateRecord('contractors', btn.dataset.id, { approvalStatus: 'Rejected', rejectionReason: reason });
        window.PestUI.showToast('Contractor rejected.', 'warning');
        navigate(currentView);
      });
    });

    container.querySelectorAll('.sa-suspend').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('contractors', btn.dataset.id, { approvalStatus: 'Suspended' });
        window.PestUI.showToast('Contractor suspended.', 'warning');
        navigate(currentView);
      });
    });
  }

  function renderPlans(container) {
    const db = window.PestStorage.getData();
    const plans = db.plans || [];

    container.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Subscription Plan Management</h1>
          <p class="small text-secondary mb-0">Changes immediately reflect on the public Pricing page</p>
        </div>
        <button class="btn btn-sm btn-pn-primary" id="btnAddPlan"><i class="bi bi-plus-lg me-1"></i>Create Plan</button>
      </div>
      <div class="row g-3">
        ${plans.map(p => `
          <div class="col-md-4">
            <div class="pn-card p-3 h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <h6 class="fw-bold mb-0">${window.PestUI.escapeHtml(p.name)}</h6>
                  <span class="pn-badge ${p.active !== false ? 'pn-badge-success' : 'pn-badge-neutral'}">${p.active !== false ? 'Active' : 'Disabled'}</span>
                </div>
                <div class="small text-secondary mb-2">Monthly: <strong>${window.PestUI.formatCurrency(p.monthlyPrice)}</strong> | Yearly: <strong>${window.PestUI.formatCurrency(p.yearlyPrice)}</strong></div>
                <ul class="small text-secondary ps-3 mb-3">
                  ${(p.features || []).map(f => `<li>${window.PestUI.escapeHtml(f)}</li>`).join('')}
                </ul>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-pn-soft flex-grow-1 plan-edit" data-id="${p.id}">Edit</button>
                <button class="btn btn-sm btn-light border plan-toggle" data-id="${p.id}">${p.active !== false ? 'Disable' : 'Enable'}</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('btnAddPlan').addEventListener('click', () => openPlanModal(null, container));
    container.querySelectorAll('.plan-edit').forEach(b => b.addEventListener('click', () => openPlanModal(b.dataset.id, container)));
    container.querySelectorAll('.plan-toggle').forEach(b => b.addEventListener('click', () => {
      const p = plans.find(x => x.id === b.dataset.id);
      window.PestStorage.updateRecord('plans', p.id, { active: p.active === false });
      window.PestUI.showToast('Plan visibility updated.', 'success');
      renderPlans(container);
    }));
  }

  function openPlanModal(planId, container) {
    const db = window.PestStorage.getData();
    const p = planId ? (db.plans || []).find(x => x.id === planId) : null;
    const wrap = document.getElementById('saDynamicModals');
    wrap.innerHTML = `
      <div class="modal fade" id="saPlanModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="saPlanForm">
            <div class="modal-header"><h6 class="modal-title fw-bold">${p ? 'Edit Plan' : 'Create Plan'}</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body row g-3">
              <div class="col-md-6"><label class="form-label small">Plan Name</label><input type="text" id="spName" class="form-control" required value="${window.PestUI.escapeHtml(p?.name || '')}"></div>
              <div class="col-md-6"><label class="form-label small">Subtitle</label><input type="text" id="spSub" class="form-control" value="${window.PestUI.escapeHtml(p?.subtitle || '')}"></div>
              <div class="col-md-6"><label class="form-label small">Monthly Price (₹)</label><input type="number" id="spMon" class="form-control" required value="${p?.monthlyPrice ?? 499}"></div>
              <div class="col-md-6"><label class="form-label small">Yearly Price (₹)</label><input type="number" id="spYr" class="form-control" required value="${p?.yearlyPrice ?? 4790}"></div>
              <div class="col-12"><label class="form-label small">Features (one per line)</label><textarea id="spFeat" class="form-control" rows="4">${window.PestUI.escapeHtml((p?.features || []).join('\n'))}</textarea></div>
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Save Plan</button></div>
          </form>
        </div>
      </div>
    `;
    const bsModal = new bootstrap.Modal(document.getElementById('saPlanModal'));
    bsModal.show();
    document.getElementById('saPlanForm').addEventListener('submit', e => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('spName').value.trim(),
        subtitle: document.getElementById('spSub').value.trim(),
        monthlyPrice: Number(document.getElementById('spMon').value || 0),
        yearlyPrice: Number(document.getElementById('spYr').value || 0),
        features: document.getElementById('spFeat').value.split('\n').map(s => s.trim()).filter(Boolean),
        active: true
      };
      if (p) window.PestStorage.updateRecord('plans', p.id, payload);
      else window.PestStorage.addRecord('plans', payload);
      bsModal.hide();
      window.PestUI.showToast('Subscription plan saved!', 'success');
      renderPlans(container);
    });
  }

  function renderPayments(container) {
    const db = window.PestStorage.getData();
    const list = db.payments || [];
    container.innerHTML = `
      <h1 class="h4 fw-bold mb-3">Simulated Payments Ledger</h1>
      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Date</th><th>Order ID</th><th>Txn ID (Demo)</th><th>Contractor</th><th>Plan</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td>${window.PestUI.formatDateReadable(p.date)}</td>
                  <td><code>${p.orderId}</code></td>
                  <td class="small">${p.txnId}</td>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(p.businessName)}</td>
                  <td>${window.PestUI.escapeHtml(p.planName)}</td>
                  <td>${window.PestUI.escapeHtml(p.method)}</td>
                  <td class="fw-bold text-success">${window.PestUI.formatCurrency(p.amount)}</td>
                  <td><span class="pn-badge ${p.status === 'Successful' ? 'pn-badge-success' : 'pn-badge-warning'}">${p.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderOffers(container) {
    const db = window.PestStorage.getData();
    const offer = (db.offers || [])[0] || {};
    const plans = db.plans || [];

    container.innerHTML = `
      <h1 class="h4 fw-bold mb-1">Promotional Offer Management</h1>
      <p class="small text-secondary mb-3">Active offers appear automatically on the public website banner &amp; pricing cards</p>
      <form id="saOfferForm" class="pn-card p-4" style="max-width:700px;">
        <div class="row g-3">
          <div class="col-md-8"><label class="form-label small">Offer Title</label><input type="text" id="ofTitle" class="form-control" value="${window.PestUI.escapeHtml(offer.title || '')}" required></div>
          <div class="col-md-4"><label class="form-label small">Discount %</label><input type="number" id="ofDisc" class="form-control" value="${offer.discountPercent ?? 20}" min="1" max="90" required></div>
          <div class="col-12"><label class="form-label small">Banner Text</label><input type="text" id="ofBanner" class="form-control" value="${window.PestUI.escapeHtml(offer.bannerText || '')}" required></div>
          <div class="col-md-4"><label class="form-label small">Coupon Code</label><input type="text" id="ofCode" class="form-control" value="${window.PestUI.escapeHtml(offer.couponCode || 'LAUNCH20')}" required></div>
          <div class="col-md-4"><label class="form-label small">Target Plan</label><select id="ofPlan" class="form-select"><option value="">All Plans</option>${plans.map(p => `<option value="${p.id}" ${offer.targetPlanId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select></div>
          <div class="col-md-4"><label class="form-label small">End Date</label><input type="date" id="ofEnd" class="form-control" value="${offer.endDate || ''}"></div>
          <div class="col-12">
            <div class="form-check form-switch">
              <input class="form-check-input" type="checkbox" id="ofActive" ${offer.active ? 'checked' : ''}>
              <label class="form-check-label small fw-semibold" for="ofActive">Offer Active on Public Website</label>
            </div>
          </div>
          <div class="col-12"><button type="submit" class="btn btn-pn-primary">Save Offer</button></div>
        </div>
      </form>
    `;

    document.getElementById('saOfferForm').addEventListener('submit', e => {
      e.preventDefault();
      const data = window.PestStorage.getData();
      data.offers = [{
        id: offer.id || 'offer_launch20',
        title: document.getElementById('ofTitle').value.trim(),
        discountPercent: Number(document.getElementById('ofDisc').value || 20),
        bannerText: document.getElementById('ofBanner').value.trim(),
        couponCode: document.getElementById('ofCode').value.trim().toUpperCase(),
        targetPlanId: document.getElementById('ofPlan').value,
        endDate: document.getElementById('ofEnd').value,
        active: document.getElementById('ofActive').checked
      }];
      window.PestStorage.setData(data);
      window.PestUI.showToast('Promotional offer updated!', 'success');
    });
  }

  function renderCMS(container) {
    const db = window.PestStorage.getData();
    const cms = db.cms || {};

    container.innerHTML = `
      <h1 class="h4 fw-bold mb-1">Website CMS</h1>
      <p class="small text-secondary mb-3">Edit public marketing website content stored in LocalStorage</p>
      <form id="saCmsForm" class="pn-card p-4" style="max-width:760px;">
        <div class="row g-3">
          <div class="col-12"><label class="form-label small">Hero Badge</label><input type="text" id="cmsBadge" class="form-control" value="${window.PestUI.escapeHtml(cms.heroBadge || '')}"></div>
          <div class="col-12"><label class="form-label small">Hero Headline</label><input type="text" id="cmsHead" class="form-control" value="${window.PestUI.escapeHtml(cms.heroHeadline || '')}"></div>
          <div class="col-12"><label class="form-label small">Hero Description</label><textarea id="cmsDesc" class="form-control" rows="2">${window.PestUI.escapeHtml(cms.heroDescription || '')}</textarea></div>
          <div class="col-md-6"><label class="form-label small">Primary CTA</label><input type="text" id="cmsCta1" class="form-control" value="${window.PestUI.escapeHtml(cms.heroCtaPrimary || '')}"></div>
          <div class="col-md-6"><label class="form-label small">Secondary CTA</label><input type="text" id="cmsCta2" class="form-control" value="${window.PestUI.escapeHtml(cms.heroCtaSecondary || '')}"></div>
          <div class="col-12"><label class="form-label small">About Title</label><input type="text" id="cmsAboutT" class="form-control" value="${window.PestUI.escapeHtml(cms.aboutTitle || '')}"></div>
          <div class="col-12"><label class="form-label small">About Description</label><textarea id="cmsAboutD" class="form-control" rows="2">${window.PestUI.escapeHtml(cms.aboutDescription || '')}</textarea></div>
          <div class="col-md-4"><label class="form-label small">Contact Email</label><input type="text" id="cmsEmail" class="form-control" value="${window.PestUI.escapeHtml(cms.contactEmail || '')}"></div>
          <div class="col-md-4"><label class="form-label small">Contact Phone</label><input type="text" id="cmsPhone" class="form-control" value="${window.PestUI.escapeHtml(cms.contactPhone || '')}"></div>
          <div class="col-md-4"><label class="form-label small">Contact Address</label><input type="text" id="cmsAddr" class="form-control" value="${window.PestUI.escapeHtml(cms.contactAddress || '')}"></div>
          <div class="col-12"><button type="submit" class="btn btn-pn-primary">Save Website CMS</button></div>
        </div>
      </form>
    `;

    document.getElementById('saCmsForm').addEventListener('submit', e => {
      e.preventDefault();
      const data = window.PestStorage.getData();
      data.cms = Object.assign({}, data.cms, {
        heroBadge: document.getElementById('cmsBadge').value.trim(),
        heroHeadline: document.getElementById('cmsHead').value.trim(),
        heroDescription: document.getElementById('cmsDesc').value.trim(),
        heroCtaPrimary: document.getElementById('cmsCta1').value.trim(),
        heroCtaSecondary: document.getElementById('cmsCta2').value.trim(),
        aboutTitle: document.getElementById('cmsAboutT').value.trim(),
        aboutDescription: document.getElementById('cmsAboutD').value.trim(),
        contactEmail: document.getElementById('cmsEmail').value.trim(),
        contactPhone: document.getElementById('cmsPhone').value.trim(),
        contactAddress: document.getElementById('cmsAddr').value.trim()
      });
      window.PestStorage.setData(data);
      window.PestUI.showToast('Public website CMS updated!', 'success');
    });
  }

  function renderNotificationsComposer(container) {
    container.innerHTML = `
      <div class="row g-3">
        <div class="col-lg-5">
          <form id="saPushForm" class="pn-card p-4">
            <h6 class="fw-bold mb-1">Push Notification Composer (Simulated)</h6>
            <p class="small text-secondary mb-3">Broadcast announcements to contractor accounts</p>
            <div class="mb-3"><label class="form-label small">Title *</label><input type="text" id="pnPushTitle" class="form-control" required placeholder="e.g. New GST Report Update"></div>
            <div class="mb-3"><label class="form-label small">Message *</label><textarea id="pnPushMsg" class="form-control" rows="3" required></textarea></div>
            <div class="mb-3">
              <label class="form-label small">Target Audience</label>
              <select id="pnPushAud" class="form-select">
                <option value="All Contractors">All Contractors</option>
                <option value="Approved Contractors">Approved Contractors</option>
                <option value="Starter Plan">Starter Plan</option>
                <option value="Business Pro">Business Pro</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
            <button type="submit" class="btn btn-pn-primary w-100">Send Simulated Notification</button>
          </form>
        </div>
        <div class="col-lg-7" id="saNotifFeed"></div>
      </div>
    `;

    window.PestNotifications.render(document.getElementById('saNotifFeed'), 'superadmin');

    document.getElementById('saPushForm').addEventListener('submit', e => {
      e.preventDefault();
      window.PestStorage.addRecord('notifications', {
        type: 'Announcement',
        title: document.getElementById('pnPushTitle').value.trim(),
        message: `${document.getElementById('pnPushMsg').value.trim()} (Audience: ${document.getElementById('pnPushAud').value})`,
        audience: 'all',
        read: false,
        createdAt: `${window.PestStorage.formatDateISO(new Date())} Just now`
      });
      window.PestUI.showToast('Simulated push notification broadcast!', 'success');
      e.target.reset();
      window.PestNotifications.render(document.getElementById('saNotifFeed'), 'superadmin');
    });
  }

  function renderSaReports(container) {
    const db = window.PestStorage.getData();
    const contractors = db.contractors || [];
    const payments = db.payments || [];
    container.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h1 class="h4 fw-bold mb-0">Platform Reports</h1>
        <button class="btn btn-sm btn-pn-primary" id="btnSaPdf"><i class="bi bi-file-earmark-pdf me-1"></i>Export PDF</button>
      </div>
      <div class="pn-card p-3">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Business</th><th>Plan</th><th>Payment</th><th>Approval</th><th>Expiry</th></tr></thead>
            <tbody>
              ${contractors.map(c => `<tr><td class="fw-semibold">${window.PestUI.escapeHtml(c.businessName)}</td><td>${c.planId}</td><td>${c.paymentStatus}</td><td>${c.approvalStatus}</td><td>${c.subscriptionExpiry}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('btnSaPdf').addEventListener('click', () => {
      window.PestUI.exportTableToPDF('PestNova_Platform_Report.pdf', 'PestNova Super Admin Report', ['Business', 'Plan', 'Payment', 'Approval', 'Expiry'], contractors.map(c => [c.businessName, c.planId, c.paymentStatus, c.approvalStatus, c.subscriptionExpiry]));
    });
  }

  function renderSaSettings(container) {
    container.innerHTML = `
      <h1 class="h4 fw-bold mb-3">Super Admin Settings</h1>
      <div class="pn-card p-4" style="max-width:560px;">
        <h6 class="fw-bold mb-2">Demo Data Controls</h6>
        <p class="small text-secondary mb-3">Reset all contractors, customers, leads, plans, offers, and CMS edits back to the initial PestNova demo dataset.</p>
        <button class="btn btn-danger" id="btnSaResetDemo"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset Demo Data</button>
      </div>
    `;
    document.getElementById('btnSaResetDemo').addEventListener('click', async () => {
      const ok = await window.PestUI.confirmAction({ title: 'Reset Demo Data', message: 'Restore all demo records to defaults?', confirmText: 'Reset' });
      if (ok) {
        window.PestStorage.resetDemoData();
        window.PestUI.showToast('Demo data reset!', 'success');
        navigate('dashboard');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
