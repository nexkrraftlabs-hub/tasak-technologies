/**
 * PestNova Technician Management, Attendance, Location Demo & Service Calendar
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let activeTechTab = 'overview';
  let calView = 'month';
  let calDate = new Date();

  function render(container, initialTab) {
    if (initialTab) activeTechTab = initialTab;

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Technician Management</h1>
          <p class="small text-secondary mb-0">Manage field technicians, attendance logs, job assignments, and demo location tracking</p>
        </div>
        <button class="btn btn-sm btn-pn-primary" id="btnAddTech"><i class="bi bi-person-plus me-1"></i>Add Technician</button>
      </div>

      <div class="pn-subtabs">
        ${[
          ['overview', 'Overview'],
          ['technicians', 'Technicians'],
          ['attendance', 'Attendance'],
          ['assignments', 'Assignments'],
          ['location', 'Location Tracking']
        ].map(([id, label]) => `
          <button type="button" class="pn-subtab-btn ${activeTechTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>
        `).join('')}
      </div>

      <div id="techTabBody"></div>
    `;

    container.querySelectorAll('.pn-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTechTab = btn.dataset.tab;
        render(container, activeTechTab);
      });
    });

    document.getElementById('btnAddTech').addEventListener('click', openAddTechModal);

    const body = document.getElementById('techTabBody');
    if (activeTechTab === 'overview') renderTechOverview(body);
    else if (activeTechTab === 'technicians') renderTechList(body);
    else if (activeTechTab === 'attendance') renderAttendance(body);
    else if (activeTechTab === 'assignments') renderAssignments(body);
    else if (activeTechTab === 'location') renderLocationDemo(body);
  }

  function renderTechOverview(body) {
    const db = window.PestStorage.getData();
    const techs = db.technicians || [];
    const visits = db.serviceVisits || [];
    const present = techs.filter(t => t.todayAttendance === 'Present' || t.todayAttendance === 'Late').length;
    const absent = techs.filter(t => t.todayAttendance === 'Absent').length;
    const completed = visits.filter(v => v.status === 'Completed').length;
    const delayed = visits.filter(v => v.status === 'Pending').length;

    body.innerHTML = `
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Total Technicians</span><div class="pn-kpi-value">${techs.length}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Present Today</span><div class="pn-kpi-value text-success">${present}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Absent Today</span><div class="pn-kpi-value text-danger">${absent}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Assigned Services</span><div class="pn-kpi-value text-primary">${visits.length}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Completed</span><div class="pn-kpi-value text-success">${completed}</div></div></div>
        <div class="col-6 col-md-4 col-xl-2"><div class="pn-card pn-kpi-card"><span class="small text-secondary">Pending/Delayed</span><div class="pn-kpi-value text-warning">${delayed}</div></div></div>
      </div>

      <div class="pn-card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold mb-0">Live Technician Snapshot (Demo)</h6>
          <a href="technician-app.html" class="btn btn-sm btn-pn-soft"><i class="bi bi-phone me-1"></i>Open Technician Mobile App</a>
        </div>
        <div class="row g-3">
          ${techs.map(t => `
            <div class="col-md-6 col-lg-4">
              <div class="border rounded p-3 h-100">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <div class="fw-bold">${window.PestUI.escapeHtml(t.name)}</div>
                    <div class="small text-secondary">${window.PestUI.escapeHtml(t.assignedArea)}</div>
                  </div>
                  <span class="pn-badge ${t.todayAttendance === 'Present' ? 'pn-badge-success' : t.todayAttendance === 'Late' ? 'pn-badge-warning' : 'pn-badge-danger'}">${t.todayAttendance}</span>
                </div>
                <div class="small text-secondary">Status: <strong>${t.currentStatus}</strong></div>
                <div class="small text-secondary">Last Update: ${t.lastLocationUpdate}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTechList(body) {
    const db = window.PestStorage.getData();
    const techs = db.technicians || [];
    const visits = db.serviceVisits || [];

    body.innerHTML = `
      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead>
              <tr><th>Name</th><th>Phone</th><th>Assigned Area</th><th>Today's Attendance</th><th>Assigned Services</th><th>Current Status</th><th>Last Location Update</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${techs.map(t => `
                <tr>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(t.name)}<div class="small text-secondary"><code>${t.username}</code></div></td>
                  <td>${window.PestUI.escapeHtml(t.phone)}</td>
                  <td>${window.PestUI.escapeHtml(t.assignedArea)}</td>
                  <td><span class="pn-badge ${t.todayAttendance === 'Present' ? 'pn-badge-success' : t.todayAttendance === 'Late' ? 'pn-badge-warning' : 'pn-badge-danger'}">${t.todayAttendance}</span></td>
                  <td>${visits.filter(v => v.technicianId === t.id).length}</td>
                  <td><span class="pn-badge pn-badge-info">${t.currentStatus}</span></td>
                  <td class="small text-nowrap">${window.PestUI.escapeHtml(t.lastLocationUpdate)}</td>
                  <td class="text-nowrap">
                    <button class="btn btn-sm btn-light border tech-toggle" data-id="${t.id}">${t.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                    <button class="btn btn-sm btn-light border tech-reset" data-id="${t.id}">Reset Pwd</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('.tech-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = techs.find(x => x.id === btn.dataset.id);
        window.PestStorage.updateRecord('technicians', t.id, { status: t.status === 'Active' ? 'Inactive' : 'Active' });
        window.PestUI.showToast('Technician status updated.', 'success');
        renderTechList(body);
      });
    });
    body.querySelectorAll('.tech-reset').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('technicians', btn.dataset.id, { password: 'password123' });
        window.PestUI.showToast('Demo password reset to: password123', 'info');
      });
    });
  }

  function renderAttendance(body) {
    const db = window.PestStorage.getData();
    const list = db.attendance || [];
    const techs = db.technicians || [];

    body.innerHTML = `
      <div class="pn-card p-3 mb-3">
        <div class="row g-2 align-items-center">
          <div class="col-md-3"><input type="date" id="attDateFilter" class="form-control form-control-sm"></div>
          <div class="col-md-3">
            <select id="attTechFilter" class="form-select form-select-sm">
              <option value="">All Technicians</option>
              ${techs.map(t => `<option value="${t.name}">${t.name}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <select id="attStatusFilter" class="form-select form-select-sm">
              <option value="">All Statuses</option>
              <option>Present</option><option>Absent</option><option>Late</option><option>Half Day</option>
            </select>
          </div>
          <div class="col-md-3 text-end">
            <button class="btn btn-sm btn-pn-soft" id="btnAttCsv">CSV</button>
            <button class="btn btn-sm btn-pn-primary" id="btnAttPdf">PDF</button>
          </div>
        </div>
      </div>

      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Technician</th><th>Date</th><th>Check-in</th><th>Check-out</th><th>Status</th><th>Location (Demo)</th><th>Working Hours</th></tr></thead>
            <tbody id="attTbody"></tbody>
          </table>
        </div>
      </div>
    `;

    let filtered = list;
    const draw = () => {
      const d = document.getElementById('attDateFilter').value;
      const t = document.getElementById('attTechFilter').value;
      const s = document.getElementById('attStatusFilter').value;
      filtered = list.filter(a => (!d || a.date === d) && (!t || a.technicianName === t) && (!s || a.status === s));
      document.getElementById('attTbody').innerHTML = filtered.map(a => `
        <tr>
          <td class="fw-semibold">${window.PestUI.escapeHtml(a.technicianName)}</td>
          <td>${window.PestUI.formatDateReadable(a.date)}</td>
          <td>${a.checkIn || '—'}</td>
          <td>${a.checkOut || '—'}</td>
          <td><span class="pn-badge ${a.status === 'Present' ? 'pn-badge-success' : a.status === 'Late' ? 'pn-badge-warning' : 'pn-badge-danger'}">${a.status}</span></td>
          <td>${window.PestUI.escapeHtml(a.location)}</td>
          <td>${window.PestUI.escapeHtml(a.workingHours)}</td>
        </tr>
      `).join('') || '<tr><td colspan="7" class="text-center text-secondary py-4">No attendance records match.</td></tr>';
    };

    ['attDateFilter', 'attTechFilter', 'attStatusFilter'].forEach(id => document.getElementById(id).addEventListener('change', draw));
    document.getElementById('btnAttCsv').addEventListener('click', () => {
      window.PestUI.exportToCSV('Attendance.csv', ['Technician', 'Date', 'Check-in', 'Check-out', 'Status', 'Location', 'Hours'], filtered.map(a => [a.technicianName, a.date, a.checkIn, a.checkOut, a.status, a.location, a.workingHours]));
    });
    document.getElementById('btnAttPdf').addEventListener('click', () => {
      window.PestUI.exportTableToPDF('Attendance_Report.pdf', 'Technician Attendance Report', ['Technician', 'Date', 'In', 'Out', 'Status', 'Hours'], filtered.map(a => [a.technicianName, a.date, a.checkIn, a.checkOut || '-', a.status, a.workingHours]));
    });
    draw();
  }

  function renderAssignments(body) {
    const db = window.PestStorage.getData();
    const visits = db.serviceVisits || [];
    const techs = db.technicians || [];

    body.innerHTML = `
      <div class="pn-card p-3">
        <h6 class="fw-bold mb-3">Service Assignments</h6>
        <div class="pn-table-wrap">
          <table class="pn-table">
            <thead><tr><th>Date</th><th>Customer</th><th>Service</th><th>Assigned Technician</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${visits.map(v => `
                <tr>
                  <td>${window.PestUI.formatDateReadable(v.date)} <small class="text-secondary">${v.time}</small></td>
                  <td class="fw-semibold">${window.PestUI.escapeHtml(v.customerName)}</td>
                  <td>${window.PestUI.escapeHtml(v.serviceType)}</td>
                  <td>
                    <select class="form-select form-select-sm assign-tech-sel" data-visit="${v.id}" style="width:170px;">
                      ${techs.map(t => `<option value="${t.id}" ${v.technicianId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
                    </select>
                  </td>
                  <td><span class="pn-badge ${v.status === 'Completed' ? 'pn-badge-success' : v.status === 'Pending' ? 'pn-badge-warning' : v.status === 'Cancelled' ? 'pn-badge-danger' : 'pn-badge-info'}">${v.status}</span></td>
                  <td>
                    ${v.status !== 'Completed' ? `<button class="btn btn-sm btn-pn-soft mark-comp-btn" data-id="${v.id}">Mark Completed</button>` : '<span class="small text-success fw-semibold">Done</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('.assign-tech-sel').forEach(sel => {
      sel.addEventListener('change', () => {
        const t = techs.find(x => x.id === sel.value);
        window.PestStorage.updateRecord('serviceVisits', sel.dataset.visit, { technicianId: t.id, technicianName: t.name });
        window.PestUI.showToast(`Reassigned to ${t.name}`, 'success');
      });
    });

    body.querySelectorAll('.mark-comp-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.PestStorage.updateRecord('serviceVisits', btn.dataset.id, { status: 'Completed' });
        window.PestUI.showToast('Service marked Completed.', 'success');
        renderAssignments(body);
      });
    });
  }

  function renderLocationDemo(body) {
    const db = window.PestStorage.getData();
    const techs = db.technicians || [];
    const visits = db.serviceVisits || [];
    let selectedTech = techs[0];

    body.innerHTML = `
      <div class="alert alert-info py-2 small mb-3">
        <i class="bi bi-geo-alt-fill me-1"></i><strong>Demo Location — Not Real GPS:</strong> Simulated technician positions across Lucknow sectors for product demonstration.
      </div>
      <div class="row g-3">
        <div class="col-lg-7">
          <div class="pn-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-bold mb-0">Simulated Field Map (Lucknow Demo)</h6>
              <span class="demo-pill">Simulated Map</span>
            </div>
            <svg viewBox="0 0 500 320" class="w-100 rounded border" style="background:#eef5f0;">
              <path d="M0 160 Q140 130 260 175 T500 150" stroke="#b8dec8" stroke-width="14" fill="none"/>
              <line x1="80" y1="0" x2="120" y2="320" stroke="#ffffff" stroke-width="6"/>
              <line x1="250" y1="0" x2="240" y2="320" stroke="#ffffff" stroke-width="8"/>
              <line x1="0" y1="90" x2="500" y2="110" stroke="#ffffff" stroke-width="6"/>
              <line x1="0" y1="240" x2="500" y2="220" stroke="#ffffff" stroke-width="6"/>
              <text x="20" y="30" font-size="11" fill="#77847C" font-weight="bold">Aliganj / Jankipuram</text>
              <text x="330" y="35" font-size="11" fill="#77847C" font-weight="bold">Gomti Nagar</text>
              <text x="190" y="155" font-size="11" fill="#77847C" font-weight="bold">Hazratganj</text>
              <text x="60" y="295" font-size="11" fill="#77847C" font-weight="bold">Ashiyana</text>
              <g id="svgRouteGroup"></g>
              ${techs.map(t => {
                const cx = (t.mapX || 50) * 4.5;
                const cy = (t.mapY || 50) * 2.8;
                return `
                  <g class="tech-marker" data-id="${t.id}" style="cursor:pointer;">
                    <circle cx="${cx}" cy="${cy}" r="14" fill="${t.todayAttendance === 'Absent' ? '#DC3545' : '#16845B'}" fill-opacity="0.22"/>
                    <circle cx="${cx}" cy="${cy}" r="7" fill="${t.todayAttendance === 'Absent' ? '#DC3545' : '#16845B'}" stroke="#fff" stroke-width="2"/>
                    <text x="${cx + 10}" y="${cy + 4}" font-size="10" font-weight="bold" fill="#17231D">${window.PestUI.escapeHtml(t.name.split(' ')[0])}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Field Technicians</h6>
            <div class="d-grid gap-2" style="max-height:330px;overflow-y:auto;">
              ${techs.map(t => {
                const job = visits.find(v => v.technicianId === t.id && v.status !== 'Completed');
                return `
                  <div class="border rounded p-2">
                    <div class="d-flex justify-content-between align-items-center">
                      <strong class="small">${window.PestUI.escapeHtml(t.name)}</strong>
                      <span class="pn-badge ${t.currentStatus === 'Offline' ? 'pn-badge-danger' : 'pn-badge-success'}">${t.currentStatus}</span>
                    </div>
                    <div class="small text-secondary">Assigned: ${job ? window.PestUI.escapeHtml(job.customerName) : 'No active job'} • ~2.4 km (Demo)</div>
                    <div class="small text-secondary mb-2">Updated: ${t.lastLocationUpdate}</div>
                    <div class="d-flex gap-1">
                      <button class="btn btn-sm btn-pn-soft show-route-btn" data-id="${t.id}">Show Route</button>
                      <button class="btn btn-sm btn-light border view-hist-btn" data-id="${t.id}">Location History</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('.show-route-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = techs.find(x => x.id === btn.dataset.id);
        const cx = (t.mapX || 50) * 4.5;
        const cy = (t.mapY || 50) * 2.8;
        const destX = Math.min(460, cx + 65);
        const destY = Math.min(280, cy + 45);
        document.getElementById('svgRouteGroup').innerHTML = `
          <line x1="${cx}" y1="${cy}" x2="${destX}" y2="${destY}" stroke="#3977D5" stroke-width="3" stroke-dasharray="6,4"/>
          <circle cx="${destX}" cy="${destY}" r="6" fill="#3977D5"/>
          <text x="${destX + 8}" y="${destY + 4}" font-size="10" fill="#2659a8" font-weight="bold">Customer Site</text>
        `;
        window.PestUI.showToast(`Showing simulated route for ${t.name}`, 'info');
      });
    });

    body.querySelectorAll('.view-hist-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = techs.find(x => x.id === btn.dataset.id);
        window.PestUI.showToast(`${t.name}: 09:05 AM Check-in -> 10:00 AM En Route -> ${t.lastLocationUpdate} (Demo)`, 'info', 'Location History');
      });
    });
  }

  function openAddTechModal() {
    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="addTechModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="addTechForm">
            <div class="modal-header"><h6 class="modal-title fw-bold">Add Technician</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body row g-3">
              <div class="col-md-6"><label class="form-label small">Name *</label><input type="text" id="tcName" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Username *</label><input type="text" id="tcUser" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Email *</label><input type="email" id="tcEmail" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Phone *</label><input type="tel" id="tcPhone" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label small">Assigned Area *</label><input type="text" id="tcArea" class="form-control" required placeholder="Gomti Nagar"></div>
              <div class="col-md-6"><label class="form-label small">Password *</label><input type="password" id="tcPwd" class="form-control" value="password123" required></div>
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Save Technician</button></div>
          </form>
        </div>
      </div>
    `;
    const bsModal = new bootstrap.Modal(document.getElementById('addTechModal'));
    bsModal.show();
    document.getElementById('addTechForm').addEventListener('submit', e => {
      e.preventDefault();
      window.PestStorage.addRecord('technicians', {
        name: document.getElementById('tcName').value.trim(),
        username: document.getElementById('tcUser').value.trim(),
        email: document.getElementById('tcEmail').value.trim(),
        phone: document.getElementById('tcPhone').value.trim(),
        assignedArea: document.getElementById('tcArea').value.trim(),
        password: document.getElementById('tcPwd').value,
        status: 'Active',
        todayAttendance: 'Present',
        currentStatus: 'Available',
        lastLocationUpdate: 'Just now (Demo)',
        mapX: 45,
        mapY: 50
      });
      bsModal.hide();
      window.PestUI.showToast('Technician added!', 'success');
      render(document.getElementById('pnViewContainer'), activeTechTab);
    });
  }

  function renderCalendar(container) {
    const db = window.PestStorage.getData();
    const visits = db.serviceVisits || [];
    const techs = db.technicians || [];
    const customers = db.customers || [];

    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const monthName = calDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const colorMap = {
      Upcoming: 'bg-primary bg-opacity-10 text-primary',
      Completed: 'bg-success bg-opacity-10 text-success',
      Pending: 'bg-warning bg-opacity-25 text-dark',
      Cancelled: 'bg-danger bg-opacity-10 text-danger'
    };

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Service Calendar</h1>
          <p class="small text-secondary mb-0">Schedule, reschedule, assign technicians, and mark visits completed</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <div class="btn-group btn-group-sm">
            <button class="btn ${calView === 'month' ? 'btn-pn-primary' : 'btn-light border'}" data-cv="month">Month</button>
            <button class="btn ${calView === 'week' ? 'btn-pn-primary' : 'btn-light border'}" data-cv="week">Week</button>
            <button class="btn ${calView === 'day' ? 'btn-pn-primary' : 'btn-light border'}" data-cv="day">Day</button>
          </div>
          <button class="btn btn-sm btn-pn-primary" id="btnCalAddService"><i class="bi bi-plus-lg me-1"></i>Add Service</button>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-8">
          <div class="pn-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <button class="btn btn-sm btn-light border" id="calPrev"><i class="bi bi-chevron-left"></i></button>
              <h6 class="fw-bold mb-0">${monthName}</h6>
              <button class="btn btn-sm btn-light border" id="calNext"><i class="bi bi-chevron-right"></i></button>
            </div>
            <div id="calGridContainer" class="pn-calendar-scroll"></div>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3">Scheduled Services (${visits.length})</h6>
            <div class="d-grid gap-2" style="max-height:480px;overflow-y:auto;">
              ${visits.map(v => `
                <div class="border rounded p-2 cal-visit-item" data-id="${v.id}" style="cursor:pointer;">
                  <div class="d-flex justify-content-between align-items-center">
                    <strong class="small">${window.PestUI.escapeHtml(v.customerName)}</strong>
                    <span class="pn-badge ${v.status === 'Completed' ? 'pn-badge-success' : v.status === 'Pending' ? 'pn-badge-warning' : v.status === 'Cancelled' ? 'pn-badge-danger' : 'pn-badge-info'}">${v.status}</span>
                  </div>
                  <div class="small text-secondary">${window.PestUI.formatDateReadable(v.date)} • ${v.time}</div>
                  <div class="small text-secondary">${window.PestUI.escapeHtml(v.serviceType)} • ${window.PestUI.escapeHtml(v.technicianName)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const gridWrap = document.getElementById('calGridContainer');
    if (calView === 'month') {
      let cells = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="pn-calendar-head">${d}</div>`).join('');
      for (let i = 0; i < firstDay; i++) cells += `<div class="pn-calendar-cell bg-light"></div>`;
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayVisits = visits.filter(v => v.date === iso);
        cells += `
          <div class="pn-calendar-cell">
            <div class="small fw-bold text-secondary">${day}</div>
            ${dayVisits.map(v => `<span class="pn-calendar-event ${colorMap[v.status] || colorMap.Upcoming} cal-visit-item" data-id="${v.id}">${window.PestUI.escapeHtml(v.customerName)}</span>`).join('')}
          </div>
        `;
      }
      gridWrap.innerHTML = `<div class="pn-calendar-grid">${cells}</div>`;
    } else {
      const todayIso = window.PestStorage.formatDateISO(calDate);
      const list = calView === 'day'
        ? visits.filter(v => v.date === todayIso)
        : visits.filter(v => v.date >= todayIso && v.date <= window.PestStorage.addDaysISO(todayIso, 7));
      gridWrap.innerHTML = list.length ? list.map(v => `
        <div class="border rounded p-2 mb-2 d-flex justify-content-between align-items-center cal-visit-item" data-id="${v.id}" style="cursor:pointer;">
          <div>
            <div class="fw-bold small">${window.PestUI.escapeHtml(v.customerName)} — ${window.PestUI.escapeHtml(v.serviceType)}</div>
            <div class="small text-secondary">${window.PestUI.formatDateReadable(v.date)} at ${v.time} • Tech: ${window.PestUI.escapeHtml(v.technicianName)}</div>
          </div>
          <span class="pn-badge ${v.status === 'Completed' ? 'pn-badge-success' : 'pn-badge-info'}">${v.status}</span>
        </div>
      `).join('') : '<div class="pn-empty-state py-4"><i class="bi bi-calendar"></i>No services in this range.</div>';
    }

    container.querySelectorAll('[data-cv]').forEach(btn => {
      btn.addEventListener('click', () => { calView = btn.dataset.cv; renderCalendar(container); });
    });
    document.getElementById('calPrev').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() - 1); renderCalendar(container); });
    document.getElementById('calNext').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() + 1); renderCalendar(container); });

    container.querySelectorAll('.cal-visit-item').forEach(el => {
      el.addEventListener('click', () => openVisitManageModal(el.dataset.id, container));
    });

    document.getElementById('btnCalAddService').addEventListener('click', () => {
      const modalWrap = document.getElementById('pnDynamicModals');
      modalWrap.innerHTML = `
        <div class="modal fade" id="calAddModal" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <form class="modal-content" id="calAddForm">
              <div class="modal-header"><h6 class="modal-title fw-bold">Schedule Service Visit</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
              <div class="modal-body row g-3">
                <div class="col-12"><label class="form-label small">Customer</label><select id="caCust" class="form-select">${customers.map(c => `<option value="${c.id}">${c.name} (${c.serviceType})</option>`).join('')}</select></div>
                <div class="col-md-6"><label class="form-label small">Date</label><input type="date" id="caDate" class="form-control" required value="${window.PestStorage.formatDateISO(new Date())}"></div>
                <div class="col-md-6"><label class="form-label small">Time</label><input type="text" id="caTime" class="form-control" value="11:00 AM"></div>
                <div class="col-12"><label class="form-label small">Technician</label><select id="caTech" class="form-select">${techs.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select></div>
              </div>
              <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Schedule</button></div>
            </form>
          </div>
        </div>
      `;
      const bsModal = new bootstrap.Modal(document.getElementById('calAddModal'));
      bsModal.show();
      document.getElementById('calAddForm').addEventListener('submit', e => {
        e.preventDefault();
        const c = customers.find(x => x.id === document.getElementById('caCust').value);
        const t = techs.find(x => x.id === document.getElementById('caTech').value);
        window.PestStorage.addRecord('serviceVisits', {
          customerId: c.id,
          customerName: c.name,
          phone: c.phone,
          address: c.address,
          serviceType: c.serviceType,
          date: document.getElementById('caDate').value,
          time: document.getElementById('caTime').value,
          visitNumber: 1,
          technicianId: t.id,
          technicianName: t.name,
          status: 'Upcoming',
          remark: 'Scheduled from Calendar'
        });
        bsModal.hide();
        window.PestUI.showToast('Service visit scheduled!', 'success');
        renderCalendar(container);
      });
    });
  }

  function openVisitManageModal(visitId, container) {
    const db = window.PestStorage.getData();
    const v = (db.serviceVisits || []).find(x => x.id === visitId);
    if (!v) return;
    const techs = db.technicians || [];

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="visitManageModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <form class="modal-content" id="visitManageForm">
            <div class="modal-header"><h6 class="modal-title fw-bold">${window.PestUI.escapeHtml(v.customerName)} — Visit Details</h6><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body row g-3">
              <div class="col-md-6"><label class="form-label small">Date</label><input type="date" id="vmDate" class="form-control" value="${v.date}"></div>
              <div class="col-md-6"><label class="form-label small">Status</label><select id="vmStatus" class="form-select">${['Upcoming', 'Completed', 'Pending', 'Cancelled'].map(s => `<option ${v.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
              <div class="col-12"><label class="form-label small">Assign Technician</label><select id="vmTech" class="form-select">${techs.map(t => `<option value="${t.id}" ${v.technicianId === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}</select></div>
              <div class="col-12"><label class="form-label small">Service Remark</label><input type="text" id="vmRemark" class="form-control" value="${window.PestUI.escapeHtml(v.remark || '')}"></div>
            </div>
            <div class="modal-footer"><button type="submit" class="btn btn-sm btn-pn-primary">Update Service</button></div>
          </form>
        </div>
      </div>
    `;
    const bsModal = new bootstrap.Modal(document.getElementById('visitManageModal'));
    bsModal.show();
    document.getElementById('visitManageForm').addEventListener('submit', e => {
      e.preventDefault();
      const t = techs.find(x => x.id === document.getElementById('vmTech').value);
      window.PestStorage.updateRecord('serviceVisits', v.id, {
        date: document.getElementById('vmDate').value,
        status: document.getElementById('vmStatus').value,
        technicianId: t.id,
        technicianName: t.name,
        remark: document.getElementById('vmRemark').value.trim()
      });
      bsModal.hide();
      window.PestUI.showToast('Service updated.', 'success');
      renderCalendar(container);
    });
  }

  window.PestTechnicians = { render, renderCalendar };
})(window);
