/**
 * PestNova Customer List, Auto Service Date Calculation, GST & SMS Simulation
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let state = {
    search: '',
    serviceFilter: '',
    statusFilter: '',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 1,
    perPage: 8
  };

  function render(container, opts = {}) {
    if (opts.search !== undefined) {
      state.search = opts.search;
      state.page = 1;
    }

    const db = window.PestStorage.getData();
    const serviceTypes = db.serviceTypes || ['Termite Control', 'Cockroach Control', 'Bedbug Control', 'Mosquito Control', 'Rodent Control', 'General Pest Control'];

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Customer List &amp; Contracts</h1>
          <p class="small text-secondary mb-0">Manage 4-visit service schedules, GST breakdowns, warranties, and SMS reminders</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-sm btn-pn-soft" id="btnCustCsv"><i class="bi bi-filetype-csv me-1"></i>Export CSV</button>
          <button class="btn btn-sm btn-pn-soft" id="btnCustExcel"><i class="bi bi-file-earmark-excel me-1"></i>Export Excel</button>
          <button class="btn btn-sm btn-pn-primary" id="btnAddCustomer"><i class="bi bi-plus-lg me-1"></i>Add Customer</button>
        </div>
      </div>

      <div class="pn-card p-3 mb-3">
        <div class="row g-2 align-items-center">
          <div class="col-md-4">
            <input type="text" id="custSearchInput" class="form-control form-control-sm" placeholder="Search name, phone, address, agent..." value="${window.PestUI.escapeHtml(state.search)}">
          </div>
          <div class="col-md-3">
            <select id="custServiceFilter" class="form-select form-select-sm">
              <option value="">All Service Types</option>
              ${serviceTypes.map(t => `<option value="${t}" ${state.serviceFilter === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <select id="custStatusFilter" class="form-select form-select-sm">
              <option value="">All Statuses</option>
              <option value="Active" ${state.statusFilter === 'Active' ? 'selected' : ''}>Active</option>
              <option value="Renewal Due" ${state.statusFilter === 'Renewal Due' ? 'selected' : ''}>Renewal Due</option>
            </select>
          </div>
          <div class="col-md-2 text-end">
            <select id="custSortSelect" class="form-select form-select-sm">
              <option value="createdAt" ${state.sortBy === 'createdAt' ? 'selected' : ''}>Newest First</option>
              <option value="name" ${state.sortBy === 'name' ? 'selected' : ''}>Name A-Z</option>
              <option value="amount" ${state.sortBy === 'amount' ? 'selected' : ''}>Amount High-Low</option>
            </select>
          </div>
        </div>
      </div>

      <div class="pn-card">
        <div class="pn-table-wrap">
          <table class="pn-table" id="custTable">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Customer Name</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Amount</th>
                <th>GST</th>
                <th>Non-GST</th>
                <th>Service Type</th>
                <th>1st Service</th>
                <th>2nd Service</th>
                <th>3rd Service</th>
                <th>4th Service</th>
                <th>Warranty</th>
                <th>Agent</th>
                <th>Reference</th>
                <th>Extra Remark</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="custTableBody"></tbody>
          </table>
        </div>
        <div class="d-flex flex-wrap justify-content-between align-items-center p-3 border-top" id="custPagination"></div>
      </div>
    `;

    document.getElementById('custSearchInput').addEventListener('input', e => {
      state.search = e.target.value;
      state.page = 1;
      renderTableRows();
    });
    document.getElementById('custServiceFilter').addEventListener('change', e => {
      state.serviceFilter = e.target.value;
      state.page = 1;
      renderTableRows();
    });
    document.getElementById('custStatusFilter').addEventListener('change', e => {
      state.statusFilter = e.target.value;
      state.page = 1;
      renderTableRows();
    });
    document.getElementById('custSortSelect').addEventListener('change', e => {
      state.sortBy = e.target.value;
      renderTableRows();
    });

    document.getElementById('btnAddCustomer').addEventListener('click', () => openCustomerModal(null));
    document.getElementById('btnCustCsv').addEventListener('click', exportCustomersCSV);
    document.getElementById('btnCustExcel').addEventListener('click', exportCustomersExcel);

    renderTableRows();

    if (opts.openAdd) {
      openCustomerModal(null);
    }
  }

  function getFilteredCustomers() {
    const db = window.PestStorage.getData();
    let list = [...(db.customers || [])];
    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        (c.agentName || '').toLowerCase().includes(q)
      );
    }
    if (state.serviceFilter) list = list.filter(c => c.serviceType === state.serviceFilter);
    if (state.statusFilter) list = list.filter(c => c.status === state.statusFilter);

    list.sort((a, b) => {
      if (state.sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      if (state.sortBy === 'amount') return Number(b.amount || 0) - Number(a.amount || 0);
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    return list;
  }

  function renderTableRows() {
    const list = getFilteredCustomers();
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    const startIdx = (state.page - 1) * state.perPage;
    const slice = list.slice(startIdx, startIdx + state.perPage);

    const tbody = document.getElementById('custTableBody');
    if (!slice.length) {
      tbody.innerHTML = `<tr><td colspan="17"><div class="pn-empty-state"><i class="bi bi-people"></i>No customers match your filters.</div></td></tr>`;
    } else {
      tbody.innerHTML = slice.map((c, idx) => `
        <tr>
          <td>${startIdx + idx + 1}</td>
          <td>
            <a href="#" class="fw-semibold text-decoration-none cust-view-link" data-id="${c.id}">${window.PestUI.escapeHtml(c.name)}</a>
            <div><span class="pn-badge ${c.status === 'Active' ? 'pn-badge-success' : 'pn-badge-danger'}" style="font-size:0.65rem;">${c.status || 'Active'}</span></div>
          </td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(c.phone)}</td>
          <td style="min-width:190px;">${window.PestUI.escapeHtml(c.address)}</td>
          <td class="fw-bold text-nowrap">${window.PestUI.formatCurrency(c.amount)}</td>
          <td class="text-nowrap">${window.PestUI.formatCurrency(c.gstAmount)}</td>
          <td class="text-nowrap">${window.PestUI.formatCurrency(c.nonGstAmount)}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(c.serviceType)}</td>
          <td class="text-nowrap">${window.PestUI.formatDateReadable(c.firstServiceDate)}</td>
          <td class="text-nowrap">${window.PestUI.formatDateReadable(c.secondServiceDate)}</td>
          <td class="text-nowrap">${window.PestUI.formatDateReadable(c.thirdServiceDate)}</td>
          <td class="text-nowrap">${window.PestUI.formatDateReadable(c.fourthServiceDate)}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(c.warrantyPeriod)}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(c.agentName || '—')}</td>
          <td class="text-nowrap">${window.PestUI.escapeHtml(c.reference || '—')}</td>
          <td style="min-width:150px;">${window.PestUI.escapeHtml(c.remark || '—')}</td>
          <td class="text-nowrap">
            <div class="btn-group btn-group-sm">
              <button class="btn btn-light border cust-view-btn" data-id="${c.id}" title="View Details"><i class="bi bi-eye"></i></button>
              <button class="btn btn-light border cust-edit-btn" data-id="${c.id}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-light border text-danger cust-del-btn" data-id="${c.id}" title="Delete"><i class="bi bi-trash"></i></button>
              <button class="btn btn-light border dropdown-toggle" data-bs-toggle="dropdown" title="Send Demo SMS"><i class="bi bi-chat-dots text-success"></i></button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><button class="dropdown-item small sms-trigger" data-id="${c.id}" data-type="welcome">Send Welcome SMS</button></li>
                <li><button class="dropdown-item small sms-trigger" data-id="${c.id}" data-type="second">Send 2nd Service Reminder</button></li>
                <li><button class="dropdown-item small sms-trigger" data-id="${c.id}" data-type="third">Send 3rd Service Reminder</button></li>
                <li><button class="dropdown-item small sms-trigger" data-id="${c.id}" data-type="fourth">Send 4th Service Reminder</button></li>
                <li><button class="dropdown-item small sms-trigger" data-id="${c.id}" data-type="renewal">Send Renewal Reminder</button></li>
              </ul>
            </div>
          </td>
        </tr>
      `).join('');
    }

    // Bind row events
    tbody.querySelectorAll('.cust-view-link, .cust-view-btn').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); openCustomerDetails(el.dataset.id); });
    });
    tbody.querySelectorAll('.cust-edit-btn').forEach(el => {
      el.addEventListener('click', () => openCustomerModal(el.dataset.id));
    });
    tbody.querySelectorAll('.cust-del-btn').forEach(el => {
      el.addEventListener('click', async () => {
        const ok = await window.PestUI.confirmAction({
          title: 'Delete Customer',
          message: 'Are you sure you want to delete this customer record?',
          confirmText: 'Delete'
        });
        if (ok) {
          window.PestStorage.deleteRecord('customers', el.dataset.id);
          window.PestUI.showToast('Customer deleted.', 'success');
          renderTableRows();
        }
      });
    });
    tbody.querySelectorAll('.sms-trigger').forEach(el => {
      el.addEventListener('click', () => openSmsModal(el.dataset.id, el.dataset.type));
    });

    // Pagination
    const pagEl = document.getElementById('custPagination');
    pagEl.innerHTML = `
      <div class="small text-secondary">Showing ${total ? startIdx + 1 : 0}–${Math.min(startIdx + state.perPage, total)} of ${total} customers</div>
      <div class="btn-group btn-group-sm">
        <button class="btn btn-light border" ${state.page <= 1 ? 'disabled' : ''} id="custPrevPage">Previous</button>
        <span class="btn btn-light border disabled">Page ${state.page} / ${totalPages}</span>
        <button class="btn btn-light border" ${state.page >= totalPages ? 'disabled' : ''} id="custNextPage">Next</button>
      </div>
    `;
    document.getElementById('custPrevPage')?.addEventListener('click', () => { state.page--; renderTableRows(); });
    document.getElementById('custNextPage')?.addEventListener('click', () => { state.page++; renderTableRows(); });
  }

  function openCustomerModal(customerId) {
    const db = window.PestStorage.getData();
    const existing = customerId ? (db.customers || []).find(c => c.id === customerId) : null;
    const today = window.PestStorage.formatDateISO(new Date());
    const serviceTypes = db.serviceTypes || ['Termite Control', 'Cockroach Control', 'Bedbug Control', 'Mosquito Control', 'Rodent Control', 'General Pest Control'];
    const agents = db.agents || [];

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="custFormModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <form class="modal-content" id="custModalForm">
            <div class="modal-header">
              <h5 class="modal-title fw-bold">${existing ? 'Edit Customer' : 'Add New Customer'}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Customer Name *</label>
                  <input type="text" id="cfName" class="form-control" required value="${window.PestUI.escapeHtml(existing?.name || '')}">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Phone Number *</label>
                  <input type="tel" id="cfPhone" class="form-control" required value="${window.PestUI.escapeHtml(existing?.phone || '')}">
                </div>
                <div class="col-12">
                  <label class="form-label">Address *</label>
                  <input type="text" id="cfAddress" class="form-control" required value="${window.PestUI.escapeHtml(existing?.address || '')}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Service Type</label>
                  <select id="cfServiceType" class="form-select">
                    ${serviceTypes.map(t => `<option value="${t}" ${existing?.serviceType === t ? 'selected' : ''}>${t}</option>`).join('')}
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Entered Amount (₹) *</label>
                  <input type="number" id="cfAmount" class="form-control" required min="0" step="1" value="${existing?.amount ?? 2500}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Warranty Period</label>
                  <input type="text" id="cfWarranty" class="form-control" value="${window.PestUI.escapeHtml(existing?.warrantyPeriod || '12 Months')}">
                </div>

                <!-- GST Section -->
                <div class="col-12">
                  <div class="p-3 bg-light rounded border">
                    <div class="d-flex flex-wrap align-items-center gap-4 mb-2">
                      <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="cfGstApplicable" ${existing ? (existing.gstApplicable ? 'checked' : '') : 'checked'}>
                        <label class="form-check-label small fw-semibold" for="cfGstApplicable">GST Applicable</label>
                      </div>
                      <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="cfGstInclusive" ${existing ? (existing.gstInclusive !== false ? 'checked' : '') : 'checked'}>
                        <label class="form-check-label small fw-semibold" for="cfGstInclusive">Amount includes GST</label>
                      </div>
                      <div class="d-flex align-items-center gap-2">
                        <label class="small fw-semibold mb-0">GST %:</label>
                        <input type="number" id="cfGstPercent" class="form-control form-control-sm" style="width:80px;" value="${existing?.gstPercent ?? 18}" min="0" max="28">
                      </div>
                    </div>
                    <div class="row g-2 small text-secondary" id="cfGstSummary"></div>
                  </div>
                </div>

                <!-- Service Date Auto-Calculation -->
                <div class="col-md-4">
                  <label class="form-label">1st Service Date *</label>
                  <input type="date" id="cfDate1" class="form-control" required value="${existing?.firstServiceDate || today}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Service Interval (Days)</label>
                  <input type="number" id="cfInterval" class="form-control" min="1" value="${existing?.serviceInterval ?? 30}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Total Service Visits (1–4)</label>
                  <select id="cfVisits" class="form-select">
                    ${[1, 2, 3, 4].map(v => `<option value="${v}" ${(existing?.totalVisits ?? 4) === v ? 'selected' : ''}>${v} Visit${v > 1 ? 's' : ''}</option>`).join('')}
                  </select>
                </div>

                <div class="col-md-4">
                  <label class="form-label">2nd Service Date</label>
                  <input type="date" id="cfDate2" class="form-control manual-date" value="${existing?.secondServiceDate || ''}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">3rd Service Date</label>
                  <input type="date" id="cfDate3" class="form-control manual-date" value="${existing?.thirdServiceDate || ''}">
                </div>
                <div class="col-md-4">
                  <label class="form-label">4th Service Date</label>
                  <input type="date" id="cfDate4" class="form-control manual-date" value="${existing?.fourthServiceDate || ''}">
                </div>

                <div class="col-md-4">
                  <label class="form-label">Agent Name</label>
                  <select id="cfAgent" class="form-select">
                    <option value="">Direct / None</option>
                    ${agents.map(a => `<option value="${window.PestUI.escapeHtml(a.fullName)}" ${existing?.agentName === a.fullName ? 'selected' : ''}>${window.PestUI.escapeHtml(a.fullName)}</option>`).join('')}
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Reference</label>
                  <input type="text" id="cfReference" class="form-control" value="${window.PestUI.escapeHtml(existing?.reference || '')}" placeholder="Justdial, Referral...">
                </div>
                <div class="col-md-4">
                  <label class="form-label">Status</label>
                  <select id="cfStatus" class="form-select">
                    <option value="Active" ${existing?.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="Renewal Due" ${existing?.status === 'Renewal Due' ? 'selected' : ''}>Renewal Due</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label">Extra Remark</label>
                  <textarea id="cfRemark" class="form-control" rows="2">${window.PestUI.escapeHtml(existing?.remark || '')}</textarea>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-light border" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-pn-primary">${existing ? 'Save Changes' : 'Create Customer'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('custFormModal'));
    bsModal.show();

    const manualFlags = { d2: !!existing, d3: !!existing, d4: !!existing };
    document.getElementById('cfDate2').addEventListener('input', () => { manualFlags.d2 = true; });
    document.getElementById('cfDate3').addEventListener('input', () => { manualFlags.d3 = true; });
    document.getElementById('cfDate4').addEventListener('input', () => { manualFlags.d4 = true; });

    function recalcDates(force) {
      const d1 = document.getElementById('cfDate1').value;
      const interval = Number(document.getElementById('cfInterval').value || 30);
      const visits = Number(document.getElementById('cfVisits').value || 4);
      if (!d1) return;

      const d2El = document.getElementById('cfDate2');
      const d3El = document.getElementById('cfDate3');
      const d4El = document.getElementById('cfDate4');

      if (visits >= 2 && (force || !manualFlags.d2)) {
        d2El.value = window.PestStorage.addDaysISO(d1, interval);
      } else if (visits < 2) {
        d2El.value = '';
      }

      if (visits >= 3 && (force || !manualFlags.d3)) {
        const base2 = d2El.value || window.PestStorage.addDaysISO(d1, interval);
        d3El.value = window.PestStorage.addDaysISO(base2, interval);
      } else if (visits < 3) {
        d3El.value = '';
      }

      if (visits >= 4 && (force || !manualFlags.d4)) {
        const base3 = d3El.value || window.PestStorage.addDaysISO(d1, interval * 2);
        d4El.value = window.PestStorage.addDaysISO(base3, interval);
      } else if (visits < 4) {
        d4El.value = '';
      }
    }

    ['cfDate1', 'cfInterval', 'cfVisits'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => recalcDates(false));
    });

    function calcGst() {
      const amt = Number(document.getElementById('cfAmount').value || 0);
      const app = document.getElementById('cfGstApplicable').checked;
      const inc = document.getElementById('cfGstInclusive').checked;
      const pct = app ? Number(document.getElementById('cfGstPercent').value || 0) : 0;

      let taxable = amt, gstAmt = 0, totalPayable = amt, nonGst = 0;
      if (app && pct > 0) {
        if (inc) {
          taxable = Math.round((amt / (1 + pct / 100)) * 100) / 100;
          gstAmt = Math.round((amt - taxable) * 100) / 100;
          totalPayable = amt;
        } else {
          taxable = amt;
          gstAmt = Math.round((amt * (pct / 100)) * 100) / 100;
          totalPayable = Math.round((amt + gstAmt) * 100) / 100;
        }
      } else {
        nonGst = amt;
        taxable = 0;
      }

      document.getElementById('cfGstSummary').innerHTML = `
        <div class="col-6 col-md-3">Taxable: <strong>${window.PestUI.formatCurrency(taxable)}</strong></div>
        <div class="col-6 col-md-3">GST (${pct}%): <strong>${window.PestUI.formatCurrency(gstAmt)}</strong></div>
        <div class="col-6 col-md-3">Non-GST: <strong>${window.PestUI.formatCurrency(nonGst)}</strong></div>
        <div class="col-6 col-md-3 text-success">Total Payable: <strong>${window.PestUI.formatCurrency(totalPayable)}</strong></div>
      `;
      return { taxable, gstAmt, nonGst, totalPayable, app, inc, pct };
    }

    ['cfAmount', 'cfGstApplicable', 'cfGstInclusive', 'cfGstPercent'].forEach(id => {
      document.getElementById(id).addEventListener('input', calcGst);
      document.getElementById(id).addEventListener('change', calcGst);
    });

    if (!existing) recalcDates(true);
    calcGst();

    document.getElementById('custModalForm').addEventListener('submit', e => {
      e.preventDefault();
      const gst = calcGst();
      const payload = {
        name: document.getElementById('cfName').value.trim(),
        phone: document.getElementById('cfPhone').value.trim(),
        address: document.getElementById('cfAddress').value.trim(),
        serviceType: document.getElementById('cfServiceType').value,
        amount: gst.totalPayable,
        gstApplicable: gst.app,
        gstInclusive: gst.inc,
        gstPercent: gst.pct,
        taxableAmount: gst.taxable,
        gstAmount: gst.gstAmt,
        nonGstAmount: gst.nonGst,
        firstServiceDate: document.getElementById('cfDate1').value,
        secondServiceDate: document.getElementById('cfDate2').value,
        thirdServiceDate: document.getElementById('cfDate3').value,
        fourthServiceDate: document.getElementById('cfDate4').value,
        serviceInterval: Number(document.getElementById('cfInterval').value || 30),
        totalVisits: Number(document.getElementById('cfVisits').value || 4),
        warrantyPeriod: document.getElementById('cfWarranty').value.trim(),
        agentName: document.getElementById('cfAgent').value,
        reference: document.getElementById('cfReference').value.trim(),
        status: document.getElementById('cfStatus').value,
        remark: document.getElementById('cfRemark').value.trim()
      };

      if (existing) {
        window.PestStorage.updateRecord('customers', existing.id, payload);
        window.PestUI.showToast('Customer updated successfully.', 'success');
      } else {
        payload.createdAt = today;
        payload.smsHistory = [];
        const created = window.PestStorage.addRecord('customers', payload);
        window.PestStorage.addRecord('serviceVisits', {
          customerId: created.id,
          customerName: created.name,
          phone: created.phone,
          address: created.address,
          serviceType: created.serviceType,
          date: created.firstServiceDate,
          time: '10:00 AM',
          visitNumber: 1,
          technicianId: 'tech_1',
          technicianName: 'Vikram Yadav',
          status: 'Upcoming',
          remark: created.remark || '1st scheduled visit'
        });
        window.PestStorage.addRecord('notifications', {
          type: 'New customer',
          title: `New Customer — ${created.name}`,
          message: `${created.serviceType} (${window.PestUI.formatCurrency(created.amount)}) scheduled for ${created.firstServiceDate}.`,
          audience: 'contractor',
          read: false,
          createdAt: `${today} Just now`
        });
        window.PestUI.showToast('Customer added & 1st visit scheduled!', 'success');
        window.PestDashboard?.updateNotifBadge();
      }
      bsModal.hide();
      renderTableRows();
    });
  }

  function openCustomerDetails(customerId) {
    const db = window.PestStorage.getData();
    const c = (db.customers || []).find(item => item.id === customerId);
    if (!c) return;
    const visits = (db.serviceVisits || []).filter(v => v.customerId === c.id);

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="custDetailModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <h5 class="modal-title fw-bold mb-0">${window.PestUI.escapeHtml(c.name)}</h5>
                <small class="text-secondary">${window.PestUI.escapeHtml(c.phone)} • ${window.PestUI.escapeHtml(c.address)}</small>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <div class="pn-card p-3 h-100 bg-light">
                    <h6 class="fw-bold small text-uppercase text-secondary mb-2">Contract &amp; Warranty</h6>
                    <div class="small mb-1">Service: <strong>${window.PestUI.escapeHtml(c.serviceType)}</strong></div>
                    <div class="small mb-1">Warranty: <strong>${window.PestUI.escapeHtml(c.warrantyPeriod)}</strong></div>
                    <div class="small mb-1">Agent: <strong>${window.PestUI.escapeHtml(c.agentName || 'Direct')}</strong></div>
                    <div class="small">Reference: <strong>${window.PestUI.escapeHtml(c.reference || '—')}</strong></div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="pn-card p-3 h-100 bg-light">
                    <h6 class="fw-bold small text-uppercase text-secondary mb-2">Payment &amp; GST Summary</h6>
                    <div class="small mb-1">Total Payable: <strong class="text-success">${window.PestUI.formatCurrency(c.amount)}</strong></div>
                    <div class="small mb-1">Taxable: <strong>${window.PestUI.formatCurrency(c.taxableAmount)}</strong></div>
                    <div class="small mb-1">GST (${c.gstPercent || 0}%): <strong>${window.PestUI.formatCurrency(c.gstAmount)}</strong></div>
                    <div class="small">Non-GST: <strong>${window.PestUI.formatCurrency(c.nonGstAmount)}</strong></div>
                  </div>
                </div>
              </div>

              <h6 class="fw-bold mb-2">4-Visit Service Timeline</h6>
              <div class="row g-2 mb-4">
                ${[
                  ['1st Service', c.firstServiceDate],
                  ['2nd Service', c.secondServiceDate],
                  ['3rd Service', c.thirdServiceDate],
                  ['4th Service', c.fourthServiceDate]
                ].map(([lbl, dt]) => `
                  <div class="col-6 col-md-3">
                    <div class="border rounded p-2 text-center">
                      <div class="small text-secondary">${lbl}</div>
                      <div class="fw-bold small">${window.PestUI.formatDateReadable(dt)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>

              <h6 class="fw-bold mb-2">Service Visits (${visits.length})</h6>
              <div class="mb-4">
                ${visits.map(v => `
                  <div class="d-flex justify-content-between align-items-center border-bottom py-2 small">
                    <span>${window.PestUI.formatDateReadable(v.date)} • ${window.PestUI.escapeHtml(v.technicianName)} (${window.PestUI.escapeHtml(v.remark || '')})</span>
                    <span class="pn-badge ${v.status === 'Completed' ? 'pn-badge-success' : 'pn-badge-info'}">${v.status}</span>
                  </div>
                `).join('') || '<div class="small text-secondary">No individual visit logs yet.</div>'}
              </div>

              <h6 class="fw-bold mb-2">SMS History (Simulated)</h6>
              <div>
                ${(c.smsHistory || []).map(s => `
                  <div class="border rounded p-2 mb-2 small bg-light">
                    <div class="d-flex justify-content-between fw-semibold mb-1">
                      <span>${window.PestUI.escapeHtml(s.type)}</span>
                      <span class="text-secondary">${window.PestUI.escapeHtml(s.sentAt)}</span>
                    </div>
                    <div class="text-secondary">${window.PestUI.escapeHtml(s.message)}</div>
                  </div>
                `).join('') || '<div class="small text-secondary">No SMS reminders sent yet.</div>'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    new bootstrap.Modal(document.getElementById('custDetailModal')).show();
  }

  function openSmsModal(customerId, templateKey) {
    const db = window.PestStorage.getData();
    const c = (db.customers || []).find(item => item.id === customerId);
    if (!c) return;
    const templates = db.smsTemplates || {};
    const bizName = db.settings?.branding?.businessName || 'PestNova Pest Control';
    const bizPhone = db.settings?.branding?.phone || '9839011223';

    const dateMap = {
      welcome: c.firstServiceDate,
      second: c.secondServiceDate || c.firstServiceDate,
      third: c.thirdServiceDate || c.firstServiceDate,
      fourth: c.fourthServiceDate || c.firstServiceDate,
      renewal: c.fourthServiceDate || c.firstServiceDate
    };
    const labelMap = {
      welcome: 'Welcome SMS',
      second: '2nd Service Reminder',
      third: '3rd Service Reminder',
      fourth: '4th Service Reminder',
      renewal: 'Renewal Reminder'
    };

    let msg = templates[templateKey] || templates.welcome || 'Hello {customer_name}, reminder for {service_type} on {service_date}.';
    msg = msg
      .replaceAll('{customer_name}', c.name)
      .replaceAll('{business_name}', bizName)
      .replaceAll('{service_type}', c.serviceType)
      .replaceAll('{service_date}', window.PestUI.formatDateReadable(dateMap[templateKey]))
      .replaceAll('{phone}', bizPhone);

    const modalWrap = document.getElementById('pnDynamicModals');
    modalWrap.innerHTML = `
      <div class="modal fade" id="smsConfirmModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h6 class="modal-title fw-bold"><i class="bi bi-chat-dots text-success me-2"></i>${labelMap[templateKey]} (Demo)</h6>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="small text-secondary mb-2">Recipient: <strong>${window.PestUI.escapeHtml(c.name)} (${window.PestUI.escapeHtml(c.phone)})</strong></div>
              <label class="form-label small">SMS Preview</label>
              <textarea id="smsPreviewText" class="form-control small" rows="3">${window.PestUI.escapeHtml(msg)}</textarea>
              <div class="small text-warning mt-2"><i class="bi bi-info-circle me-1"></i>Demo Simulation — No actual SMS will be sent.</div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-sm btn-light border" data-bs-dismiss="modal">Cancel</button>
              <button type="button" id="btnConfirmSendSms" class="btn btn-sm btn-pn-primary">Send Simulated SMS</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const bsModal = new bootstrap.Modal(document.getElementById('smsConfirmModal'));
    bsModal.show();

    document.getElementById('btnConfirmSendSms').addEventListener('click', () => {
      const finalMsg = document.getElementById('smsPreviewText').value.trim();
      const nowStr = new Date().toLocaleString('en-IN');
      const history = [...(c.smsHistory || [])];
      history.unshift({ id: window.PestStorage.generateId('sms'), type: labelMap[templateKey], message: finalMsg, sentAt: nowStr });
      window.PestStorage.updateRecord('customers', c.id, { smsHistory: history });
      window.PestStorage.addRecord('notifications', {
        type: 'Upcoming service',
        title: `Demo SMS Sent — ${c.name}`,
        message: `${labelMap[templateKey]} simulated to ${c.phone}.`,
        audience: 'contractor',
        read: false,
        createdAt: nowStr
      });
      bsModal.hide();
      window.PestUI.showToast(`${labelMap[templateKey]} simulated for ${c.phone}`, 'success');
      window.PestDashboard?.updateNotifBadge();
    });
  }

  function exportCustomersCSV() {
    const list = getFilteredCustomers();
    const headers = ['S.No.', 'Customer Name', 'Phone', 'Address', 'Amount', 'GST', 'Non-GST', 'Service Type', '1st Service', '2nd Service', '3rd Service', '4th Service', 'Warranty', 'Agent', 'Reference', 'Remark'];
    const rows = list.map((c, i) => [i + 1, c.name, c.phone, c.address, c.amount, c.gstAmount, c.nonGstAmount, c.serviceType, c.firstServiceDate, c.secondServiceDate, c.thirdServiceDate, c.fourthServiceDate, c.warrantyPeriod, c.agentName, c.reference, c.remark]);
    window.PestUI.exportToCSV('PestNova_Customers.csv', headers, rows);
  }

  function exportCustomersExcel() {
    const list = getFilteredCustomers();
    const rows = list.map((c, i) => ({
      'S.No.': i + 1,
      'Customer Name': c.name,
      'Phone': c.phone,
      'Address': c.address,
      'Amount': c.amount,
      'GST': c.gstAmount,
      'Non-GST': c.nonGstAmount,
      'Service Type': c.serviceType,
      '1st Service': c.firstServiceDate,
      '2nd Service': c.secondServiceDate,
      '3rd Service': c.thirdServiceDate,
      '4th Service': c.fourthServiceDate,
      'Warranty': c.warrantyPeriod,
      'Agent': c.agentName,
      'Reference': c.reference,
      'Extra Remark': c.remark
    }));
    window.PestUI.exportToExcel('PestNova_Customers.xlsx', 'Customers', rows);
  }

  window.PestCustomers = { render };
})(window);
