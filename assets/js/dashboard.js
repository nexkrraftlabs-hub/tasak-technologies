/**
 * PestNova Contractor & Calling Agent Dashboard Shell + Overview
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let currentView = 'dashboard';
  let session = null;
  const chartInstances = {};

  const CONTRACTOR_MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { id: 'customers', label: 'Customer List', icon: 'bi-people-fill' },
    { id: 'telecalling', label: 'Telecalling', icon: 'bi-telephone-outbound-fill' },
    { id: 'technicians', label: 'Technicians', icon: 'bi-person-badge-fill' },
    { id: 'calendar', label: 'Service Calendar', icon: 'bi-calendar3' },
    { id: 'reports', label: 'Reports', icon: 'bi-bar-chart-line-fill' },
    { id: 'notifications', label: 'Notifications', icon: 'bi-bell-fill' },
    { id: 'settings', label: 'Settings', icon: 'bi-gear-fill' },
    { id: 'profile', label: 'Profile', icon: 'bi-person-circle' }
  ];

  const AGENT_MENU = [
    { id: 'dashboard', label: 'Agent Dashboard', icon: 'bi-speedometer2' },
    { id: 'telecalling', label: 'My Telecalling CRM', icon: 'bi-telephone-outbound-fill' },
    { id: 'notifications', label: 'Notifications', icon: 'bi-bell-fill' },
    { id: 'profile', label: 'Profile', icon: 'bi-person-circle' }
  ];

  function destroyCharts() {
    Object.keys(chartInstances).forEach(k => {
      if (chartInstances[k]) {
        chartInstances[k].destroy();
        delete chartInstances[k];
      }
    });
  }

  function init() {
    session = window.PestAuth.requireRole(['contractor', 'agent'], 'login.html');
    if (!session) return;

    const db = window.PestStorage.getData();
    window.PestUI.applyThemeSettings(db.settings);

    // Branding
    const branding = (db.settings && db.settings.branding) || {};
    document.getElementById('sbBrandName').textContent = branding.businessName || 'PestNova';
    if (branding.logoDataUrl) {
      document.getElementById('sbBrandLogo').src = branding.logoDataUrl;
    }
    document.getElementById('sbSubText').textContent = session.role === 'agent' ? 'Calling Agent Portal' : 'Contractor Portal';
    document.getElementById('topUserName').textContent = session.name;
    document.getElementById('topAvatarInitial').textContent = (session.name || 'U').charAt(0).toUpperCase();

    if (session.role === 'contractor' && session.approvalStatus === 'Pending Approval') {
      document.getElementById('pendingApprovalAlert').classList.remove('d-none');
    }

    renderSidebar();
    updateNotifBadge();

    document.getElementById('btnToggleSidebar').addEventListener('click', () => {
      const sb = document.getElementById('pnSidebar');
      const bd = document.getElementById('pnSidebarBackdrop');
      if (window.innerWidth < 992) {
        sb.classList.toggle('mobile-open');
        bd.classList.toggle('show');
      } else {
        sb.classList.toggle('collapsed');
      }
    });

    document.getElementById('pnSidebarBackdrop').addEventListener('click', () => {
      document.getElementById('pnSidebar').classList.remove('mobile-open');
      document.getElementById('pnSidebarBackdrop').classList.remove('show');
    });

    document.getElementById('btnSidebarLogout').addEventListener('click', () => window.PestAuth.logout('login.html'));
    document.getElementById('btnTopLogout').addEventListener('click', () => window.PestAuth.logout('login.html'));

    document.getElementById('pnGlobalSearch').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        if (!q) return;
        if (session.role === 'agent') {
          navigate('telecalling');
        } else {
          navigate('customers', { search: q });
        }
      }
    });

    navigate('dashboard');
  }

  function renderSidebar() {
    const nav = document.getElementById('pnSidebarNav');
    const menu = session.role === 'agent' ? AGENT_MENU : CONTRACTOR_MENU;
    const db = window.PestStorage.getData();
    const unreadCount = (db.notifications || []).filter(n => n.audience !== 'superadmin' && !n.read).length;

    nav.innerHTML = menu.map(item => `
      <button type="button" class="pn-nav-item ${item.id === currentView ? 'active' : ''}" data-view="${item.id}">
        <i class="bi ${item.icon}"></i>
        <span class="pn-sidebar-label">${item.label}</span>
        ${item.id === 'notifications' && unreadCount > 0 ? `<span class="pn-sidebar-badge">${unreadCount}</span>` : ''}
      </button>
    `).join('');

    nav.querySelectorAll('.pn-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        navigate(btn.dataset.view);
        if (window.innerWidth < 992) {
          document.getElementById('pnSidebar').classList.remove('mobile-open');
          document.getElementById('pnSidebarBackdrop').classList.remove('show');
        }
      });
    });
  }

  function updateNotifBadge() {
    const db = window.PestStorage.getData();
    const notifs = (db.notifications || []).filter(n => n.audience !== 'superadmin');
    const unread = notifs.filter(n => !n.read);
    const badge = document.getElementById('topNotifBadge');
    if (badge) {
      badge.textContent = unread.length;
      badge.classList.toggle('d-none', unread.length === 0);
    }
    const dd = document.getElementById('topNotifDropdown');
    if (dd) {
      dd.innerHTML = `
        <div class="d-flex justify-content-between align-items-center px-2 py-1 border-bottom mb-1">
          <strong class="small">Notifications</strong>
          <button class="btn btn-link btn-sm p-0 text-decoration-none" onclick="window.PestDashboard.navigate('notifications')">View all</button>
        </div>
        ${notifs.slice(0, 4).map(n => `
          <div class="p-2 rounded small ${n.read ? 'text-secondary' : 'bg-light fw-medium'} mb-1">
            <div class="fw-semibold" style="font-size:0.78rem;">${window.PestUI.escapeHtml(n.title)}</div>
            <div class="text-truncate" style="font-size:0.74rem;">${window.PestUI.escapeHtml(n.message)}</div>
          </div>
        `).join('') || '<div class="p-3 text-center small text-secondary">No notifications</div>'}
      `;
    }
  }

  function navigate(viewId, opts = {}) {
    currentView = viewId;
    renderSidebar();
    destroyCharts();
    const container = document.getElementById('pnViewContainer');
    container.classList.remove('pn-fade-in');
    void container.offsetWidth;
    container.classList.add('pn-fade-in');

    if (viewId === 'dashboard') {
      if (session.role === 'agent') {
        renderAgentOverview(container);
      } else {
        renderContractorOverview(container);
      }
    } else if (viewId === 'customers' && window.PestCustomers) {
      window.PestCustomers.render(container, opts);
    } else if (viewId === 'telecalling' && window.PestTelecalling) {
      window.PestTelecalling.render(container, session);
    } else if (viewId === 'technicians' && window.PestTechnicians) {
      window.PestTechnicians.render(container, 'overview');
    } else if (viewId === 'calendar' && window.PestTechnicians) {
      window.PestTechnicians.renderCalendar(container);
    } else if (viewId === 'reports' && window.PestReports) {
      window.PestReports.render(container);
    } else if (viewId === 'notifications' && window.PestNotifications) {
      window.PestNotifications.render(container, 'contractor');
    } else if (viewId === 'settings' && window.PestSettings) {
      window.PestSettings.render(container, 'business');
    } else if (viewId === 'profile' && window.PestSettings) {
      window.PestSettings.renderProfile(container, session);
    }
  }

  function renderContractorOverview(container) {
    const db = window.PestStorage.getData();
    const today = window.PestStorage.formatDateISO(new Date());
    const customers = db.customers || [];
    const visits = db.serviceVisits || [];
    const agents = db.agents || [];
    const techs = db.technicians || [];

    const totalRevenue = customers.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const activeContracts = customers.filter(c => c.status === 'Active').length;
    const todaysServices = visits.filter(v => v.date === today);
    const upcomingServices = visits.filter(v => v.date > today && v.status === 'Upcoming');
    const renewalsDue = customers.filter(c => c.status === 'Renewal Due');

    const kpis = [
      { label: 'Total Customers', val: customers.length, sub: '+12% this month', icon: 'bi-people-fill', color: 'success' },
      { label: 'Active Contracts', val: activeContracts, sub: `${customers.length - activeContracts} due renewal`, icon: 'bi-file-earmark-check-fill', color: 'primary' },
      { label: "Today's Services", val: todaysServices.length, sub: `${todaysServices.filter(v => v.status === 'Completed').length} completed`, icon: 'bi-calendar-event-fill', color: 'info' },
      { label: 'Upcoming Services', val: upcomingServices.length, sub: 'Next 30 days', icon: 'bi-clock-fill', color: 'warning' },
      { label: 'Renewal Due', val: renewalsDue.length, sub: 'Action needed', icon: 'bi-arrow-repeat', color: 'danger' },
      { label: 'Total Revenue', val: window.PestUI.formatCurrency(totalRevenue), sub: 'Incl. GST contracts', icon: 'bi-currency-rupee', color: 'success' },
      { label: 'Calling Agents', val: agents.filter(a => a.status === 'Active').length, sub: `${agents.length} total agents`, icon: 'bi-headset', color: 'info' },
      { label: 'Technicians', val: techs.filter(t => t.todayAttendance === 'Present').length + '/' + techs.length, sub: 'Present today', icon: 'bi-person-badge-fill', color: 'primary' }
    ];

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 class="h4 fw-bold mb-1">Contractor Dashboard</h1>
          <p class="small text-secondary mb-0">Welcome back, ${window.PestUI.escapeHtml(session.name)} — ${window.PestUI.escapeHtml(session.businessName || 'PestNova')}</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-sm btn-pn-primary" onclick="window.PestDashboard.navigate('customers', { openAdd: true })"><i class="bi bi-plus-lg me-1"></i>Add Customer</button>
          <button class="btn btn-sm btn-pn-outline" onclick="window.PestDashboard.navigate('telecalling')"><i class="bi bi-file-earmark-excel me-1"></i>Import Leads</button>
          <button class="btn btn-sm btn-pn-soft" onclick="window.PestDashboard.navigate('technicians')"><i class="bi bi-person-plus me-1"></i>Add Technician</button>
          <button class="btn btn-sm btn-pn-soft" onclick="window.PestDashboard.navigate('reports')"><i class="bi bi-bar-chart me-1"></i>View Reports</button>
        </div>
      </div>

      <!-- KPI Grid -->
      <div class="row g-3 mb-4">
        ${kpis.map(k => `
          <div class="col-6 col-md-4 col-xl-3">
            <div class="pn-card pn-kpi-card">
              <div class="d-flex justify-content-between align-items-start">
                <span class="small fw-semibold text-secondary">${k.label}</span>
                <span class="pn-kpi-icon bg-${k.color} bg-opacity-10 text-${k.color}"><i class="bi ${k.icon}"></i></span>
              </div>
              <div class="pn-kpi-value">${k.val}</div>
              <div class="small text-secondary">${k.sub}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Charts Row -->
      <div class="row g-3 mb-4">
        <div class="col-lg-6">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Monthly Revenue (₹)</h6>
            <canvas id="chartRevenue" height="140"></canvas>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Customer Growth &amp; Service Completion</h6>
            <canvas id="chartGrowth" height="140"></canvas>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Service Status Breakdown</h6>
            <canvas id="chartServiceStatus" height="130"></canvas>
          </div>
        </div>
        <div class="col-lg-6">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Lead Conversion Funnel</h6>
            <canvas id="chartLeadFunnel" height="130"></canvas>
          </div>
        </div>
      </div>

      <!-- Today's Schedule, Renewals & Activity -->
      <div class="row g-3">
        <div class="col-lg-5">
          <div class="pn-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Today's Service Schedule</h6>
              <button class="btn btn-sm btn-link p-0" onclick="window.PestDashboard.navigate('calendar')">Open Calendar</button>
            </div>
            ${todaysServices.length ? todaysServices.map(s => `
              <div class="d-flex justify-content-between align-items-center border-bottom py-2">
                <div>
                  <div class="fw-semibold small">${window.PestUI.escapeHtml(s.customerName)}</div>
                  <div class="text-secondary" style="font-size:0.76rem;">${window.PestUI.escapeHtml(s.serviceType)} • ${window.PestUI.escapeHtml(s.technicianName)} • ${s.time}</div>
                </div>
                <span class="pn-badge ${s.status === 'Completed' ? 'pn-badge-success' : s.status === 'Pending' ? 'pn-badge-warning' : 'pn-badge-info'}">${s.status}</span>
              </div>
            `).join('') : '<div class="pn-empty-state py-4"><i class="bi bi-calendar-x"></i>No services scheduled for today.</div>'}
          </div>
        </div>
        <div class="col-lg-4">
          <div class="pn-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Upcoming Renewals</h6>
              <button class="btn btn-sm btn-link p-0" onclick="window.PestDashboard.navigate('customers')">Manage</button>
            </div>
            ${renewalsDue.length ? renewalsDue.map(c => `
              <div class="d-flex justify-content-between align-items-center border-bottom py-2">
                <div>
                  <div class="fw-semibold small">${window.PestUI.escapeHtml(c.name)}</div>
                  <div class="text-secondary" style="font-size:0.76rem;">${window.PestUI.escapeHtml(c.serviceType)} • ${c.warrantyPeriod}</div>
                </div>
                <span class="pn-badge pn-badge-danger">Due</span>
              </div>
            `).join('') : '<div class="small text-secondary py-3">All contracts up to date.</div>'}
          </div>
        </div>
        <div class="col-lg-3">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Recent Activity</h6>
            <div class="pn-timeline">
              ${(db.notifications || []).filter(n => n.audience !== 'superadmin').slice(0, 4).map(n => `
                <div class="pn-timeline-item">
                  <div class="fw-semibold" style="font-size:0.78rem;">${window.PestUI.escapeHtml(n.title)}</div>
                  <div class="text-secondary" style="font-size:0.72rem;">${window.PestUI.escapeHtml(n.createdAt)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    renderOverviewCharts(db);
  }

  function renderOverviewCharts(db) {
    const customers = db.customers || [];
    const visits = db.serviceVisits || [];
    const leads = db.leads || [];
    const totalRev = customers.reduce((s, c) => s + Number(c.amount || 0), 0);

    chartInstances.rev = new Chart(document.getElementById('chartRevenue'), {
      type: 'bar',
      data: {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Current'],
        datasets: [{
          label: 'Revenue (₹)',
          data: [38000, 42500, 49000, 54000, 61200, totalRev],
          backgroundColor: '#16845B',
          borderRadius: 6
        }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    chartInstances.growth = new Chart(document.getElementById('chartGrowth'), {
      type: 'line',
      data: {
        labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Current'],
        datasets: [{
          label: 'Total Customers',
          data: [8, 11, 13, 16, 18, customers.length],
          borderColor: '#16845B',
          backgroundColor: 'rgba(22,132,91,0.12)',
          fill: true,
          tension: 0.35
        }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    const statusCounts = ['Completed', 'Upcoming', 'Pending', 'Cancelled'].map(st => visits.filter(v => v.status === st).length);
    chartInstances.status = new Chart(document.getElementById('chartServiceStatus'), {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Upcoming', 'Pending', 'Cancelled'],
        datasets: [{
          data: statusCounts,
          backgroundColor: ['#198754', '#3977D5', '#E9A23B', '#DC3545']
        }]
      }
    });

    const leadCounts = ['New', 'Calling', 'Interested', 'Follow-up', 'Not Interested'].map(st => leads.filter(l => l.status === st).length);
    leadCounts.push((db.convertedLeads || []).length);
    chartInstances.funnel = new Chart(document.getElementById('chartLeadFunnel'), {
      type: 'bar',
      data: {
        labels: ['New', 'Calling', 'Interested', 'Follow-up', 'Not Int.', 'Approved'],
        datasets: [{
          label: 'Leads',
          data: leadCounts,
          backgroundColor: ['#3977D5', '#6c757d', '#16845B', '#E9A23B', '#DC3545', '#198754'],
          borderRadius: 5
        }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
  }

  function renderAgentOverview(container) {
    const db = window.PestStorage.getData();
    const myLeads = (db.leads || []).filter(l => l.assignedAgentId === session.id);
    const myConverted = (db.convertedLeads || []).filter(c => c.agentId === session.id);
    const myComms = (db.commissions || []).filter(c => c.agentId === session.id);
    const earned = myComms.filter(c => c.status === 'Paid' || c.status === 'Earned').reduce((s, c) => s + Number(c.amount || 0), 0);
    const pending = myComms.filter(c => c.status === 'Pending').reduce((s, c) => s + Number(c.amount || 0), 0);
    const totalPool = myLeads.length + myConverted.length;
    const convRate = totalPool ? Math.round((myConverted.length / totalPool) * 100) : 0;

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 class="h4 fw-bold mb-1">Calling Agent Dashboard</h1>
          <p class="small text-secondary mb-0">Welcome, ${window.PestUI.escapeHtml(session.name)} (${session.commissionPercent || 10}% Commission)</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-pn-primary" onclick="window.PestDashboard.navigate('telecalling')"><i class="bi bi-telephone-outbound me-1"></i>Open My Leads</button>
          <button class="btn btn-sm btn-pn-outline" id="btnAgentDailyPdf"><i class="bi bi-file-earmark-pdf me-1"></i>Download Daily PDF Report</button>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">My Active Leads</span><div class="pn-kpi-value">${myLeads.length}</div></div></div>
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Pending Follow-ups</span><div class="pn-kpi-value text-warning">${myLeads.filter(l => l.status === 'Follow-up').length}</div></div></div>
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Approved Customers</span><div class="pn-kpi-value text-success">${myConverted.length}</div></div></div>
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Conversion Rate</span><div class="pn-kpi-value">${convRate}%</div></div></div>
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Commission Earned</span><div class="pn-kpi-value text-success">${window.PestUI.formatCurrency(earned)}</div></div></div>
        <div class="col-6 col-lg-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Commission Pending</span><div class="pn-kpi-value text-warning">${window.PestUI.formatCurrency(pending)}</div></div></div>
      </div>

      <div class="pn-card p-3">
        <h6 class="fw-bold mb-3">My Commission Ledger</h6>
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Date</th><th>Customer</th><th>Service Amount</th><th>Rate</th><th>Commission</th><th>Status</th></tr></thead>
            <tbody>
              ${myComms.map(c => `
                <tr>
                  <td>${window.PestUI.formatDateReadable(c.date)}</td>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(c.customerName)}</td>
                  <td>${window.PestUI.formatCurrency(c.serviceAmount)}</td>
                  <td>${c.rate}%</td>
                  <td class="fw-bold text-success">${window.PestUI.formatCurrency(c.amount)}</td>
                  <td><span class="pn-badge ${c.status === 'Paid' ? 'pn-badge-success' : 'pn-badge-warning'}">${c.status}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="text-center text-secondary py-4">No commission records yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAgentDailyPdf').addEventListener('click', () => {
      const today = window.PestStorage.formatDateISO(new Date());
      window.PestUI.exportTableToPDF(
        `Agent_Daily_Report_${session.username}.pdf`,
        `Daily Telecalling Report — ${session.name}`,
        ['Metric', 'Value'],
        [
          ['Report Date', today],
          ['Agent Name', session.name],
          ['Active Leads', myLeads.length],
          ['Interested Leads', myLeads.filter(l => l.status === 'Interested').length],
          ['Pending Follow-ups', myLeads.filter(l => l.status === 'Follow-up').length],
          ['Approved Customers', myConverted.length],
          ['Conversion Rate', `${convRate}%`],
          ['Commission Earned', window.PestUI.formatCurrency(earned)]
        ],
        'Generated from PestNova Agent Portal (Demo)'
      );
    });
  }

  window.PestDashboard = {
    navigate,
    updateNotifBadge,
    getSession: () => session
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
