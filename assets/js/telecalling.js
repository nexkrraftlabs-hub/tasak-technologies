/**
 * PestNova Telecalling CRM, Excel Import, Lead Approval & Commission Module
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let activeTab = 'overview';
  let currentSession = null;
  let charts = {};

  function destroyCharts() {
    Object.keys(charts).forEach(k => { if (charts[k]) charts[k].destroy(); });
    charts = {};
  }

  function render(container, session) {
    currentSession = session || window.PestDashboard?.getSession();
    const isAgent = currentSession?.role === 'agent';
    const tabs = isAgent
      ? [['leads', 'My Leads'], ['followups', 'Follow-ups'], ['commission', 'My Commission'], ['converted', 'Converted Leads']]
      : [['overview', 'Overview'], ['leads', 'Leads'], ['followups', 'Follow-ups'], ['agents', 'Calling Agents'], ['commission', 'Commission'], ['converted', 'Converted Leads'], ['reports', 'Reports']];

    if (isAgent && activeTab === 'overview') activeTab = 'leads';

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Telecalling CRM</h1>
          <p class="small text-secondary mb-0">Manage leads, Excel imports, follow-ups, calling agents, and commissions</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          ${!isAgent ? `<button class="btn btn-sm btn-pn-outline" id="btnSampleExcel"><i class="bi bi-download me-1"></i>Sample Excel</button>` : ''}
          ${!isAgent ? `<button class="btn btn-sm btn-pn-primary" id="btnImportExcel"><i class="bi bi-file-earmark-excel me-1"></i>Import Excel</button>` : ''}
          <button class="btn btn-sm btn-pn-soft" id="btnAddLead"><i class="bi bi-plus-lg me-1"></i>Add Lead</button>
        </div>
      </div>

      <div class="pn-subtabs">
        ${tabs.map(([id, label]) => `
          <button type="button" class="pn-subtab-btn ${activeTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>
        `).join('')}
      </div>

      <div id="teleTabBody"></div>
    `;

    container.querySelectorAll('.pn-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render(container, currentSession);
      });
    });

    document.getElementById('btnImportExcel')?.addEventListener('click', openExcelImportModal);
    document.getElementById('btnSampleExcel')?.addEventListener('click', () => {
      window.PestUI.exportToExcel('PestNova_Sample_Leads.xlsx', 'Leads', [
        { Name: 'Raghavendra Singh', Address: '22 Gomti Nagar, Lucknow', Number: '9839554411', Remark: 'Termite check required' },
        { Name: 'Suman Lata', Address: '14 Indira Nagar, Lucknow', Number: '9415667722', Remark: 'Cockroach gel quote' }
      ]);
    });
    document.getElementById('btnAddLead').addEventListener('click', openAddLeadModal);

    destroyCharts();
    const body = document.getElementById('teleTabBody');
    if (activeTab === 'overview') renderOverview(body);
    else if (activeTab === 'leads') renderLeads(body);
    else if (activeTab === 'followups') renderFollowups(body);
    else if (activeTab === 'agents') renderAgents(body);
    else if (activeTab === 'commission') renderCommission(body);
    else if (activeTab === 'converted') renderConverted(body);
    else if (activeTab === 'reports' && window.PestReports) window.PestReports.render(body);
  }

  function renderOverview(body) {
    const db = window.PestStorage.getData();
    const leads = db.leads || [];
    const converted = db.convertedLeads || [];
    const comms = db.commissions || [];
    const agents = db.agents || [];
    const today = window.PestStorage.formatDateISO(new Date());

    const pendingFollowups = leads.filter(l => l.followUpDate && l.followUpDate <= today && l.status !== 'Not Interested').length;
    const interested = leads.filter(l => l.status === 'Interested').length;
    const totalCalls = agents.reduce((s, a) => s + Number(a.callsToday || 0), 0);
    const totalPool = leads.length + converted.length;
    const convRate = totalPool ? Math.round((converted.length / totalPool) * 100) : 0;
    const totalComm = comms.reduce((s, c) => s + Number(c.amount || 0), 0);

    body.innerHTML = `
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Total Active Leads</span><div class="pn-kpi-value">${leads.length}</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Today's Calls</span><div class="pn-kpi-value text-primary">${totalCalls}</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Pending Follow-ups</span><div class="pn-kpi-value text-warning">${pendingFollowups}</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Interested Leads</span><div class="pn-kpi-value text-info">${interested}</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Approved Leads</span><div class="pn-kpi-value text-success">${converted.length}</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Conversion Rate</span><div class="pn-kpi-value">${convRate}%</div></div></div>
        <div class="col-6 col-md-4 col-xl-3"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Total Agent Commission</span><div class="pn-kpi-value text-success">${window.PestUI.formatCurrency(totalComm)}</div></div></div>
      </div>

      <div class="row g-3">
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Daily Calls</h6><canvas id="tcDailyCalls" height="170"></canvas></div></div>
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Lead Status Mix</h6><canvas id="tcLeadMix" height="170"></canvas></div></div>
        <div class="col-lg-4"><div class="pn-card p-3"><h6 class="fw-bold mb-3">Agent Performance</h6><canvas id="tcAgentPerf" height="170"></canvas></div></div>
      </div>
    `;

    charts.daily = new Chart(document.getElementById('tcDailyCalls'), {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'],
        datasets: [{ label: 'Calls', data: [32, 41, 38, 45, 39, totalCalls], borderColor: '#16845B', tension: 0.35 }]
      },
      options: { plugins: { legend: { display: false } } }
    });

    charts.mix = new Chart(document.getElementById('tcLeadMix'), {
      type: 'doughnut',
      data: {
        labels: ['New', 'Calling', 'Interested', 'Follow-up', 'Not Int.'],
        datasets: [{ data: ['New', 'Calling', 'Interested', 'Follow-up', 'Not Interested'].map(s => leads.filter(l => l.status === s).length), backgroundColor: ['#3977D5', '#6c757d', '#16845B', '#E9A23B', '#DC3545'] }]
      }
    });

    charts.agent = new Chart(document.getElementById('tcAgentPerf'), {
      type: 'bar',
      data: {
        labels: agents.map(a => a.fullName.split(' ')[0]),
        datasets: [{ label: 'Calls Today', data: agents.map(a => a.callsToday || 0), backgroundColor: '#3977D5', borderRadius: 6 }]
      },
      options: { plugins: { legend: { display: false } } }
    });
  }

  function renderLeads(body) {
    const db = window.PestStorage.getData();
    const isAgent = currentSession?.role === 'agent';
    let list = (db.leads || []).filter(l => !isAgent || l.assignedAgentId === currentSession.id);

    body.innerHTML = `
      <div class="pn-card p-3 mb-3">
        <div class="row g-2">
          <div class="col-md-5"><input type="text" id="leadSearch" class="form-control form-control-sm" placeholder="Search lead name, phone, address..."></div>
          <div class="col-md-4">
            <select id="leadStatusFilter" class="form-select form-select-sm">
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Calling">Calling</option>
              <option value="Interested">Interested</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Not Interested">Not Interested</option>
            </select>
          </div>
        </div>
      </div>

      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead>
              <tr>
                <th>S.No.</th><th>Name</th><th>Address</th><th>Number</th><th>Remark</th><th>Assigned Agent</th><th>Follow-up</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody id="leadsTbody"></tbody>
          </table>
        </div>
      </div>
    `;

    const draw = () => {
      const q = document.getElementById('leadSearch').value.trim().toLowerCase();
      const st = document.getElementById('leadStatusFilter').value;
      const filtered = list.filter(l =>
        (!q || (l.name || '').toLowerCase().includes(q) || (l.number || '').includes(q) || (l.address || '').toLowerCase().includes(q)) &&
        (!st || l.status === st)
      );

      const tbody = document.getElementById('leadsTbody');
      tbody.innerHTML = filtered.length ? filtered.map((l, i) => `
        <tr>
          <td>${i + 1}</td>
          <td class="fw-semibold"><a href="#" class="lead-detail-link text-decoration-none" data-id="${l.id}">${window.PestUI.escapeHtml(l.name)}</a></td>
          <td style="min-width:170px;">${window.PestUI.escapeHtml(l.address)}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(l.number)}</td>
          <td style="min-width:150px;">${window.PestUI.escapeHtml(l.remark || '—')}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(l.assignedAgentName || 'Unassigned')}</td>
          <td class="text-nowrap">${window.PestUI.formatDateReadable(l.followUpDate)}</td>
          <td><span class="pn-badge ${l.status === 'Interested' ? 'pn-badge-success' : l.status === 'Follow-up' ? 'pn-badge-warning' : l.status === 'Not Interested' ? 'pn-badge-danger' : 'pn-badge-info'}">${l.status}</span></td>
          <td class="text-nowrap">
            <button class="btn btn-sm btn-light border lead-detail-btn" data-id="${l.id}" title="Open Lead"><i class="bi bi-telephone"></i></button>
            <button class="btn btn-sm btn-pn-primary lead-approve-btn" data-id="${l.id}" title="Approve &amp; Convert"><i class="bi bi-check2-circle"></i> Approve</button>
          </td>
        </tr>
      `).join('') : '<tr><td colspan="9" class="text-center text-secondary py-4">No leads found.</td></tr>';

      tbody.querySelectorAll('.lead-detail-link, .lead-detail-btn').forEach(el => {
        el.addEventListener('click', e => { e.preventDefault(); openLeadDetailModal(el.dataset.id, body); });
      });
      tbody.querySelectorAll('.lead-approve-btn').forEach(el => {
        el.addEventListener('click', () => openApproveLeadModal(el.dataset.id));
      });
    };

    document.getElementById('leadSearch').addEventListener('input', draw);
    document.getElementById('leadStatusFilter').addEventListener('change', draw);
    draw();
  }

  function openLeadDetailModal(leadId) {
    const db = window.PestStorage.getData();
    const l = (db.leads || []).find(x => x.id === leadId);
    if (!l) return;

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="leadDetailModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h6 class="modal-title fw-bold mb-0">${window.PestUI.escapeHtml(l.name)}</h6>
                <small class="text-secondary">${window.PestUI.escapeHtml(l.number)} • ${window.PestUI.escapeHtml(l.address)}</small>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label small">Add Call Remark</label>
                <div class="input-group input-group-sm">
                  <input type="text" id="ldRemarkInput" class="form-control" placeholder="e.g. Wants callback at 5 PM" value="${window.PestUI.escapeHtml(l.remark || '')}">
                  <button type="button" id="btnSaveRemark" class="btn btn-pn-soft">Save</button>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label small">Schedule Follow-up</label>
                <div class="d-flex flex-wrap gap-2 mb-2">
                  <button type="button" class="btn btn-sm btn-light border quick-fu" data-days="1">Tomorrow</button>
                  <button type="button" class="btn btn-sm btn-light border quick-fu" data-days="4">After 4 Days</button>
                  <input type="date" id="ldFollowDate" class="form-control form-control-sm" style="width:160px;" value="${l.followUpDate || ''}">
                </div>
              </div>
              <div class="d-flex flex-wrap gap-2 mb-3">
                <button type="button" class="btn btn-sm btn-success status-set" data-status="Interested">Mark Interested</button>
                <button type="button" class="btn btn-sm btn-outline-danger status-set" data-status="Not Interested">Not Interested</button>
                <button type="button" class="btn btn-sm btn-pn-primary ms-auto" id="btnModalApproveLead">Approve Customer</button>
              </div>
              <h6 class="small fw-bold text-secondary mb-2">Call History</h6>
              <div class="small" style="max-height:130px;overflow-y:auto;">
                ${(l.callHistory || []).map(h => `<div class="border-bottom py-1">${window.PestUI.escapeHtml(h.date)}: ${window.PestUI.escapeHtml(h.note)} (${h.outcome})</div>`).join('') || '<div class="text-secondary">No call logs.</div>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('leadDetailModal'));
    bsModal.show();

    const today = window.PestStorage.formatDateISO(new Date());

    document.getElementById('btnSaveRemark').addEventListener('click', () => {
      const rem = document.getElementById('ldRemarkInput').value.trim();
      const hist = [...(l.callHistory || []), { date: today, note: rem, outcome: l.status }];
      window.PestStorage.updateRecord('leads', l.id, { remark: rem, callHistory: hist });
      window.PestUI.showToast('Remark saved.', 'success');
      bsModal.hide();
      render(document.getElementById('pnViewContainer'), currentSession);
    });

    modalWrap.querySelectorAll('.quick-fu').forEach(btn => {
      btn.addEventListener('click', () => {
        const dt = window.PestStorage.addDaysISO(today, Number(btn.dataset.days));
        window.PestStorage.updateRecord('leads', l.id, { followUpDate: dt, status: 'Follow-up' });
        window.PestUI.showToast(`Follow-up set for ${dt}`, 'success');
        bsModal.hide();
        render(document.getElementById('pnViewContainer'), currentSession);
      });
    });

    document.getElementById('ldFollowDate').addEventListener('change', e => {
      window.PestStorage.updateRecord('leads', l.id, { followUpDate: e.target.value, status: 'Follow-up' });
      window.PestUI.showToast(`Follow-up set for ${e.target.value}`, 'success');
    });

    modalWrap.querySelectorAll('.status-set').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('leads', l.id, { status: btn.dataset.status });
        window.PestUI.showToast(`Lead marked ${btn.dataset.status}`, 'info');
        bsModal.hide();
        render(document.getElementById('pnViewContainer'), currentSession);
      });
    });

    document.getElementById('btnModalApproveLead').addEventListener('click', () => {
      bsModal.hide();
      openApproveLeadModal(l.id);
    });
  }

  function openApproveLeadModal(leadId) {
    const db = window.PestStorage.getData();
    const l = (db.leads || []).find(x => x.id === leadId);
    if (!l) return;
    const today = window.PestStorage.formatDateISO(new Date());
    const serviceTypes = db.serviceTypes || ['Termite Control', 'Cockroach Control', 'Bedbug Control', 'Mosquito Control', 'Rodent Control', 'General Pest Control'];

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="approveLeadModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="approveLeadForm">
            <div class="modal-header">
              <h6 class="modal-title fw-bold">Approve &amp; Convert Lead to Customer</h6>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="p-2 bg-light rounded small mb-3">
                <strong>${window.PestUI.escapeHtml(l.name)}</strong> (${window.PestUI.escapeHtml(l.number)})<br>
                <span class="text-secondary">Agent: ${window.PestUI.escapeHtml(l.assignedAgentName || 'Direct')}</span>
              </div>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small">Service Type</label>
                  <select id="alService" class="form-select form-select-sm">${serviceTypes.map(s => `<option>${s}</option>`).join('')}</select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small">Service Amount (₹)</label>
                  <input type="number" id="alAmount" class="form-control form-control-sm" required min="100" value="2500">
                </div>
                <div class="col-md-4">
                  <label class="form-label small">1st Service Date</label>
                  <input type="date" id="alDate" class="form-control form-control-sm" required value="${today}">
                </div>
                <div class="col-md-4">
                  <label class="form-label small">Interval (Days)</label>
                  <input type="number" id="alInterval" class="form-control form-control-sm" value="30" min="1">
                </div>
                <div class="col-md-4">
                  <label class="form-label small">Warranty</label>
                  <input type="text" id="alWarranty" class="form-control form-control-sm" value="12 Months">
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-sm btn-light border" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-sm btn-pn-primary">Confirm Conversion</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('approveLeadModal'));
    bsModal.show();

    document.getElementById('approveLeadForm').addEventListener('submit', e => {
      e.preventDefault();
      const srv = document.getElementById('alService').value;
      const amt = Number(document.getElementById('alAmount').value || 0);
      const d1 = document.getElementById('alDate').value;
      const interval = Number(document.getElementById('alInterval').value || 30);
      const warranty = document.getElementById('alWarranty').value.trim();

      const d2 = window.PestStorage.addDaysISO(d1, interval);
      const d3 = window.PestStorage.addDaysISO(d2, interval);
      const d4 = window.PestStorage.addDaysISO(d3, interval);
      const taxable = Math.round((amt / 1.18) * 100) / 100;
      const gstAmt = Math.round((amt - taxable) * 100) / 100;

      const customer = window.PestStorage.addRecord('customers', {
        name: l.name,
        phone: l.number,
        address: l.address,
        amount: amt,
        gstApplicable: true,
        gstInclusive: true,
        gstPercent: 18,
        taxableAmount: taxable,
        gstAmount: gstAmt,
        nonGstAmount: 0,
        serviceType: srv,
        firstServiceDate: d1,
        secondServiceDate: d2,
        thirdServiceDate: d3,
        fourthServiceDate: d4,
        serviceInterval: interval,
        totalVisits: 4,
        warrantyPeriod: warranty,
        agentName: l.assignedAgentName || 'Direct',
        reference: 'Telecalling Lead',
        remark: l.remark || '',
        status: 'Active',
        createdAt: today,
        smsHistory: []
      });

      window.PestStorage.addRecord('serviceVisits', {
        customerId: customer.id,
        customerName: customer.name,
        phone: customer.phone,
        address: customer.address,
        serviceType: srv,
        date: d1,
        time: '10:00 AM',
        visitNumber: 1,
        technicianId: 'tech_1',
        technicianName: 'Vikram Yadav',
        status: 'Upcoming',
        remark: 'Converted from Telecalling'
      });

      window.PestStorage.addRecord('convertedLeads', {
        leadName: l.name,
        phone: l.number,
        serviceType: srv,
        amount: amt,
        agentId: l.assignedAgentId,
        agentName: l.assignedAgentName,
        convertedAt: today
      });

      // Prevent duplicate commission for same customer
      const currentDb = window.PestStorage.getData();
      const agentObj = (currentDb.agents || []).find(a => a.id === l.assignedAgentId);
      const alreadyComm = (currentDb.commissions || []).some(c => c.customerId === customer.id);
      if (agentObj && !alreadyComm) {
        const rate = Number(agentObj.commissionPercent || 10);
        const commAmt = Math.round((amt * rate) / 100);
        window.PestStorage.addRecord('commissions', {
          customerId: customer.id,
          customerName: customer.name,
          agentId: agentObj.id,
          agentName: agentObj.fullName,
          serviceAmount: amt,
          rate,
          amount: commAmt,
          status: 'Earned',
          date: today
        });
      }

      window.PestStorage.deleteRecord('leads', l.id);
      window.PestStorage.addRecord('notifications', {
        type: 'New customer',
        title: `Lead Approved — ${l.name}`,
        message: `Converted to ${srv} (${window.PestUI.formatCurrency(amt)}) by ${l.assignedAgentName || 'Agent'}.`,
        audience: 'contractor',
        read: false,
        createdAt: `${today} Just now`
      });

      bsModal.hide();
      window.PestUI.showToast('Lead approved, customer created & commission calculated!', 'success');
      window.PestDashboard?.updateNotifBadge();
      render(document.getElementById('pnViewContainer'), currentSession);
    });
  }

  function renderFollowups(body) {
    const db = window.PestStorage.getData();
    const isAgent = currentSession?.role === 'agent';
    const today = window.PestStorage.formatDateISO(new Date());
    const list = (db.leads || [])
      .filter(l => (!isAgent || l.assignedAgentId === currentSession.id) && l.followUpDate && l.status !== 'Not Interested')
      .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

    body.innerHTML = `
      <div class="pn-card p-3">
        <h6 class="fw-bold mb-3">Scheduled &amp; Overdue Follow-ups</h6>
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Lead</th><th>Number</th><th>Agent</th><th>Follow-up Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${list.map(l => {
                const overdue = l.followUpDate < today;
                return `
                  <tr class="${overdue ? 'table-danger' : ''}">
                    <td class="fw-semibold">${window.PestUI.escapeHtml(l.name)}</td>
                    <td>${window.PestUI.escapeHtml(l.number)}</td>
                    <td>${window.PestUI.escapeHtml(l.assignedAgentName)}</td>
                    <td>
                      ${window.PestUI.formatDateReadable(l.followUpDate)}
                      ${overdue ? '<span class="pn-badge pn-badge-danger ms-1">Overdue</span>' : ''}
                    </td>
                    <td><span class="pn-badge pn-badge-warning">${l.status}</span></td>
                    <td><button class="btn btn-sm btn-pn-primary fu-open" data-id="${l.id}">Open</button></td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="6" class="text-center text-secondary py-4">No pending follow-ups.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    body.querySelectorAll('.fu-open').forEach(btn => btn.addEventListener('click', () => openLeadDetailModal(btn.dataset.id)));
  }

  function renderAgents(body) {
    const db = window.PestStorage.getData();
    const agents = db.agents || [];
    const leads = db.leads || [];

    body.innerHTML = `
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h6 class="fw-bold mb-0">Calling Agents (${agents.length})</h6>
        <button class="btn btn-sm btn-pn-primary" id="btnAddAgent"><i class="bi bi-person-plus me-1"></i>Add Calling Agent</button>
      </div>
      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Name</th><th>Username</th><th>Phone</th><th>Email</th><th>Commission %</th><th>Assigned Leads</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${agents.map(a => `
                <tr>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(a.fullName)}</td>
                  <td><code>${window.PestUI.escapeHtml(a.username)}</code></td>
                  <td>${window.PestUI.escapeHtml(a.phone)}</td>
                  <td>${window.PestUI.escapeHtml(a.email)}</td>
                  <td>${a.commissionPercent}%</td>
                  <td>${leads.filter(l => l.assignedAgentId === a.id).length}</td>
                  <td><span class="pn-badge ${a.status === 'Active' ? 'pn-badge-success' : 'pn-badge-neutral'}">${a.status}</span></td>
                  <td class="text-nowrap">
                    <button class="btn btn-sm btn-light border agt-toggle" data-id="${a.id}">${a.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                    <button class="btn btn-sm btn-light border agt-reset" data-id="${a.id}">Reset Pwd</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btnAddAgent').addEventListener('click', openAddAgentModal);
    body.querySelectorAll('.agt-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = agents.find(x => x.id === btn.dataset.id);
        window.PestStorage.updateRecord('agents', a.id, { status: a.status === 'Active' ? 'Inactive' : 'Active' });
        window.PestUI.showToast('Agent status updated.', 'success');
        renderAgents(body);
      });
    });
    body.querySelectorAll('.agt-reset').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('agents', btn.dataset.id, { password: 'password123' });
        window.PestUI.showToast('Demo password reset to: password123', 'info');
      });
    });
  }

  function renderCommission(body) {
    const db = window.PestStorage.getData();
    const isAgent = currentSession?.role === 'agent';
    const list = (db.commissions || []).filter(c => !isAgent || c.agentId === currentSession.id);

    body.innerHTML = `
      <div class="pn-card p-3">
        <h6 class="fw-bold mb-3">Commission Ledger</h6>
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Date</th><th>Agent</th><th>Customer</th><th>Service Amt</th><th>Rate</th><th>Commission</th><th>Status</th>${!isAgent ? '<th>Action</th>' : ''}</tr></thead>
            <tbody>
              ${list.map(c => `
                <tr>
                  <td>${window.PestUI.formatDateReadable(c.date)}</td>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(c.agentName)}</td>
                  <td>${window.PestUI.escapeHtml(c.customerName)}</td>
                  <td>${window.PestUI.formatCurrency(c.serviceAmount)}</td>
                  <td>${c.rate}%</td>
                  <td class="fw-bold text-success">${window.PestUI.formatCurrency(c.amount)}</td>
                  <td><span class="pn-badge ${c.status === 'Paid' ? 'pn-badge-success' : c.status === 'Earned' ? 'pn-badge-info' : 'pn-badge-warning'}">${c.status}</span></td>
                  ${!isAgent ? `<td>${c.status !== 'Paid' ? `<button class="btn btn-sm btn-pn-soft comm-pay-btn" data-id="${c.id}">Mark Paid</button>` : '<span class="small text-secondary">Settled</span>'}</td>` : ''}
                </tr>
              `).join('') || '<tr><td colspan="8" class="text-center text-secondary py-4">No commission entries.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('.comm-pay-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('commissions', btn.dataset.id, { status: 'Paid' });
        window.PestUI.showToast('Commission marked as Paid.', 'success');
        renderCommission(body);
      });
    });
  }

  function renderConverted(body) {
    const db = window.PestStorage.getData();
    const isAgent = currentSession?.role === 'agent';
    const list = (db.convertedLeads || []).filter(c => !isAgent || c.agentId === currentSession.id);
    body.innerHTML = `
      <div class="pn-card p-3">
        <h6 class="fw-bold mb-3">Converted Leads Archive (${list.length})</h6>
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Converted Date</th><th>Customer Name</th><th>Phone</th><th>Service</th><th>Amount</th><th>Agent</th></tr></thead>
            <tbody>
              ${list.map(c => `
                <tr>
                  <td>${window.PestUI.formatDateReadable(c.convertedAt)}</td>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(c.leadName)}</td>
                  <td>${window.PestUI.escapeHtml(c.phone)}</td>
                  <td>${window.PestUI.escapeHtml(c.serviceType)}</td>
                  <td class="fw-bold text-success">${window.PestUI.formatCurrency(c.amount)}</td>
                  <td>${window.PestUI.escapeHtml(c.agentName)}</td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="text-center text-secondary py-4">No converted leads yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function openAddLeadModal() {
    const db = window.PestStorage.getData();
    const agents = db.agents || [];
    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="addLeadModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="addLeadForm">
            <div class="modal-header"><h6 class="modal-title fw-bold">Add New Lead</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body row g-3">
              <div class="col-md-6"><label class="form-label small">Name *</label><input type="text" id="nlName" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Phone *</label><input type="tel" id="nlPhone" class="form-control" required></div>
              <div class="col-12"><label class="form-label small">Address</label><input type="text" id="nlAddr" class="form-control"></div>
              <div class="col-md-6"><label class="form-label small">Assign Agent</label><select id="nlAgent" class="form-select">${agents.map(a => `<option value="${a.id}">${a.fullName}</option>`).join('')}</select></div>
              <div class="col-md-6"><label class="form-label small">Remark</label><input type="text" id="nlRemark" class="form-control"></div>
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Save Lead</button></div>
          </form>
        </div>
      </div>
    `;
    const bsModal = new bootstrap.Modal(document.getElementById('addLeadModal'));
    bsModal.show();
    document.getElementById('addLeadForm').addEventListener('submit', e => {
      e.preventDefault();
      const agtId = document.getElementById('nlAgent').value;
      const agtObj = agents.find(a => a.id === agtId);
      window.PestStorage.addRecord('leads', {
        name: document.getElementById('nlName').value.trim(),
        number: document.getElementById('nlPhone').value.trim(),
        address: document.getElementById('nlAddr').value.trim(),
        assignedAgentId: agtId,
        assignedAgentName: agtObj?.fullName || '',
        remark: document.getElementById('nlRemark').value.trim(),
        followUpDate: '',
        status: 'New',
        createdAt: window.PestStorage.formatDateISO(new Date()),
        callHistory: []
      });
      bsModal.hide();
      window.PestUI.showToast('Lead added!', 'success');
      render(document.getElementById('pnViewContainer'), currentSession);
    });
  }

  function openAddAgentModal() {
    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="addAgentModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="addAgentForm">
            <div class="modal-header"><h6 class="modal-title fw-bold">Add Calling Agent</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body row g-3">
              <div class="col-md-6"><label class="form-label small">Full Name *</label><input type="text" id="agName" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Username *</label><input type="text" id="agUser" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Email *</label><input type="email" id="agEmail" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Phone *</label><input type="tel" id="agPhone" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Password *</label><input type="password" id="agPwd" class="form-control" value="password123" required></div>
              <div class="col-md-6"><label class="form-label small">Commission %</label><input type="number" id="agComm" class="form-control" value="10" min="0" max="50"></div>
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Create Agent</button></div>
          </form>
        </div>
      </div>
    `;
    const bsModal = new bootstrap.Modal(document.getElementById('addAgentModal'));
    bsModal.show();
    document.getElementById('addAgentForm').addEventListener('submit', e => {
      e.preventDefault();
      window.PestStorage.addRecord('agents', {
        fullName: document.getElementById('agName').value.trim(),
        username: document.getElementById('agUser').value.trim(),
        email: document.getElementById('agEmail').value.trim(),
        phone: document.getElementById('agPhone').value.trim(),
        password: document.getElementById('agPwd').value,
        commissionPercent: Number(document.getElementById('agComm').value || 10),
        status: 'Active',
        callsToday: 0
      });
      bsModal.hide();
      window.PestUI.showToast('Calling Agent created!', 'success');
      render(document.getElementById('pnViewContainer'), currentSession);
    });
  }

  function openExcelImportModal() {
    const db = window.PestStorage.getData();
    const agents = db.agents || [];
    const existingPhones = new Set((db.leads || []).map(l => String(l.number).trim()));
    let validRecords = [];

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="excelImportModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h6 class="modal-title fw-bold"><i class="bi bi-file-earmark-excel text-success me-2"></i>Import Leads from Excel / CSV</h6>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3 mb-3">
                <div class="col-md-7">
                  <label class="form-label small">Select .xlsx, .xls, or .csv file (Columns: Name, Address, Number, Remark)</label>
                  <input type="file" id="xlFileInput" class="form-control form-control-sm" accept=".xlsx,.xls,.csv">
                </div>
                <div class="col-md-5">
                  <label class="form-label small">Assign Imported Leads To</label>
                  <select id="xlAgentSelect" class="form-select form-select-sm">${agents.map(a => `<option value="${a.id}">${a.fullName}</option>`).join('')}</select>
                </div>
              </div>
              <div id="xlPreviewArea" class="small text-secondary">Upload a file to preview valid, duplicate, and invalid rows.</div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-sm btn-light border" data-bs-dismiss="modal">Cancel</button>
              <button type="button" id="btnConfirmImport" class="btn btn-sm btn-pn-primary" disabled>Import Valid Leads</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('excelImportModal'));
    bsModal.show();

    document.getElementById('xlFileInput').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file || typeof XLSX === 'undefined') return;
      const reader = new FileReader();
      reader.onload = ev => {
        const wb = XLSX.read(ev.target.result, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);
        validRecords = [];
        let invalidCount = 0;
        let dupCount = 0;

        const previewRows = rows.map(r => {
          const name = String(r.Name || r.name || '').trim();
          const addr = String(r.Address || r.address || '').trim();
          const num = String(r.Number || r.Phone || r.number || r.phone || '').replace(/\D/g, '');
          const rem = String(r.Remark || r.remark || '').trim();
          let status = 'Valid';
          if (!name || num.length < 10) {
            status = 'Invalid Phone/Name';
            invalidCount++;
          } else if (existingPhones.has(num)) {
            status = 'Duplicate';
            dupCount++;
          } else {
            validRecords.push({ name, address: addr, number: num.slice(-10), remark: rem });
          }
          return { name, addr, num, rem, status };
        });

        document.getElementById('xlPreviewArea').innerHTML = `
          <div class="d-flex gap-3 mb-2">
            <span class="pn-badge pn-badge-success">Valid: ${validRecords.length}</span>
            <span class="pn-badge pn-badge-warning">Duplicates: ${dupCount}</span>
            <span class="pn-badge pn-badge-danger">Invalid: ${invalidCount}</span>
          </div>
          <div class="pn-table-wrap" style="max-height:240px;">
            <table class="pn-table">
              <thead><tr><th>Name</th><th>Number</th><th>Address</th><th>Validation</th></tr></thead>
              <tbody>
                ${previewRows.slice(0, 20).map(r => `
                  <tr>
                    <td>${window.PestUI.escapeHtml(r.name)}</td>
                    <td>${window.PestUI.escapeHtml(r.num)}</td>
                    <td>${window.PestUI.escapeHtml(r.addr)}</td>
                    <td><span class="pn-badge ${r.status === 'Valid' ? 'pn-badge-success' : r.status === 'Duplicate' ? 'pn-badge-warning' : 'pn-badge-danger'}">${r.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
        document.getElementById('btnConfirmImport').disabled = validRecords.length === 0;
      };
      reader.readAsArrayBuffer(file);
    });

    document.getElementById('btnConfirmImport').addEventListener('click', () => {
      const agtId = document.getElementById('xlAgentSelect').value;
      const agtObj = agents.find(a => a.id === agtId);
      const today = window.PestStorage.formatDateISO(new Date());
      validRecords.forEach(r => {
        window.PestStorage.addRecord('leads', {
          name: r.name,
          address: r.address,
          number: r.number,
          remark: r.remark,
          assignedAgentId: agtId,
          assignedAgentName: agtObj?.fullName || '',
          followUpDate: '',
          status: 'New',
          createdAt: today,
          callHistory: []
        });
      });
      bsModal.hide();
      window.PestUI.showToast(`Imported ${validRecords.length} leads successfully!`, 'success');
      render(document.getElementById('pnViewContainer'), currentSession);
    });
  }

  window.PestTelecalling = { render };
})(window);
