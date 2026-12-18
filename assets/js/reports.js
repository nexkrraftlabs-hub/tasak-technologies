/**
 * PestNova Reports & Analytics Module (9 Categories + CSV/Excel/PDF + Chart.js)
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  const CATEGORIES = [
    { id: 'customer', label: 'Customer Reports' },
    { id: 'service', label: 'Service Reports' },
    { id: 'revenue', label: 'Revenue Reports' },
    { id: 'gst', label: 'GST Reports' },
    { id: 'telecalling', label: 'Telecalling Reports' },
    { id: 'commission', label: 'Agent Commission Reports' },
    { id: 'attendance', label: 'Technician Attendance Reports' },
    { id: 'tech_perf', label: 'Technician Performance Reports' },
    { id: 'renewal', label: 'Renewal Reports' }
  ];

  let activeCategory = 'customer';
  let reportChart = null;

  function render(container) {
    const db = window.PestStorage.getData();
    const serviceTypes = db.serviceTypes || [];
    const agents = db.agents || [];
    const techs = db.technicians || [];

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Reports &amp; Analytics</h1>
          <p class="small text-secondary mb-0">Filter operational data and export to CSV, Excel, or PDF</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-pn-soft" id="btnRepCsv"><i class="bi bi-filetype-csv me-1"></i>CSV</button>
          <button class="btn btn-sm btn-pn-soft" id="btnRepExcel"><i class="bi bi-file-earmark-excel me-1"></i>Excel</button>
          <button class="btn btn-sm btn-pn-primary" id="btnRepPdf"><i class="bi bi-file-earmark-pdf me-1"></i>PDF Report</button>
        </div>
      </div>

      <div class="pn-subtabs">
        ${CATEGORIES.map(c => `
          <button type="button" class="pn-subtab-btn ${c.id === activeCategory ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
        `).join('')}
      </div>

      <div class="pn-card p-3 mb-3">
        <div class="row g-2">
          <div class="col-6 col-md-2">
            <label class="form-label small mb-1">From Date</label>
            <input type="date" id="repFrom" class="form-control form-control-sm">
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small mb-1">To Date</label>
            <input type="date" id="repTo" class="form-control form-control-sm">
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small mb-1">Service Type</label>
            <select id="repService" class="form-select form-select-sm">
              <option value="">All Services</option>
              ${serviceTypes.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label small mb-1">Agent</label>
            <select id="repAgent" class="form-select form-select-sm">
              <option value="">All Agents</option>
              ${agents.map(a => `<option value="${a.fullName}">${a.fullName}</option>`).join('')}
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label small mb-1">Technician</label>
            <select id="repTech" class="form-select form-select-sm">
              <option value="">All Technicians</option>
              ${techs.map(t => `<option value="${t.name}">${t.name}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-lg-5">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3" id="repChartTitle">Summary Chart</h6>
            <canvas id="repChartCanvas" height="190"></canvas>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="pn-card p-3 h-100">
            <h6 class="fw-bold mb-3" id="repTableTitle">Report Data</h6>
            <div class="pn-table-wrap" style="max-height:360px;">
              <table class="pn-table" id="repTable">
                <thead id="repThead"></thead>
                <tbody id="repTbody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.pn-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        container.querySelectorAll('.pn-subtab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        buildReport();
      });
    });

    ['repFrom', 'repTo', 'repService', 'repAgent', 'repTech'].forEach(id => {
      document.getElementById(id).addEventListener('change', buildReport);
    });

    let currentDataset = { title: '', headers: [], rows: [] };

    function buildReport() {
      const data = window.PestStorage.getData();
      const from = document.getElementById('repFrom').value;
      const to = document.getElementById('repTo').value;
      const srv = document.getElementById('repService').value;
      const agt = document.getElementById('repAgent').value;
      const tech = document.getElementById('repTech').value;

      const inRange = d => (!from || !d || d >= from) && (!to || !d || d <= to);

      let headers = [];
      let rows = [];
      let chartLabels = [];
      let chartValues = [];
      let chartLabel = 'Count';

      if (activeCategory === 'customer' || activeCategory === 'revenue' || activeCategory === 'gst' || activeCategory === 'renewal') {
        let list = (data.customers || []).filter(c =>
          inRange(c.firstServiceDate) &&
          (!srv || c.serviceType === srv) &&
          (!agt || c.agentName === agt)
        );
        if (activeCategory === 'renewal') {
          list = list.filter(c => c.status === 'Renewal Due');
        }
        if (activeCategory === 'gst') {
          headers = ['Customer', 'Service', 'Taxable (₹)', 'GST %', 'GST Amt (₹)', 'Non-GST (₹)', 'Total (₹)'];
          rows = list.map(c => [c.name, c.serviceType, c.taxableAmount, c.gstPercent || 0, c.gstAmount, c.nonGstAmount, c.amount]);
        } else {
          headers = ['Customer', 'Phone', 'Service', '1st Visit', 'Warranty', 'Amount (₹)', 'Status'];
          rows = list.map(c => [c.name, c.phone, c.serviceType, c.firstServiceDate, c.warrantyPeriod, c.amount, c.status]);
        }
        const byService = {};
        list.forEach(c => {
          byService[c.serviceType] = (byService[c.serviceType] || 0) + (activeCategory === 'revenue' || activeCategory === 'gst' ? Number(c.amount || 0) : 1);
        });
        chartLabels = Object.keys(byService);
        chartValues = Object.values(byService);
        chartLabel = activeCategory === 'revenue' || activeCategory === 'gst' ? 'Amount (₹)' : 'Customers';
      } else if (activeCategory === 'service') {
        const list = (data.serviceVisits || []).filter(v =>
          inRange(v.date) &&
          (!srv || v.serviceType === srv) &&
          (!tech || v.technicianName === tech)
        );
        headers = ['Date', 'Customer', 'Service', 'Technician', 'Status'];
        rows = list.map(v => [v.date, v.customerName, v.serviceType, v.technicianName, v.status]);
        ['Completed', 'Upcoming', 'Pending', 'Cancelled'].forEach(st => {
          chartLabels.push(st);
          chartValues.push(list.filter(v => v.status === st).length);
        });
      } else if (activeCategory === 'telecalling') {
        const list = (data.leads || []).filter(l => (!agt || l.assignedAgentName === agt));
        headers = ['Lead Name', 'Number', 'Agent', 'Follow-up', 'Status'];
        rows = list.map(l => [l.name, l.number, l.assignedAgentName, l.followUpDate || '—', l.status]);
        ['New', 'Calling', 'Interested', 'Follow-up', 'Not Interested'].forEach(st => {
          chartLabels.push(st);
          chartValues.push(list.filter(l => l.status === st).length);
        });
      } else if (activeCategory === 'commission') {
        const list = (data.commissions || []).filter(c => inRange(c.date) && (!agt || c.agentName === agt));
        headers = ['Date', 'Agent', 'Customer', 'Service Amt (₹)', 'Rate %', 'Commission (₹)', 'Status'];
        rows = list.map(c => [c.date, c.agentName, c.customerName, c.serviceAmount, c.rate, c.amount, c.status]);
        (data.agents || []).forEach(a => {
          chartLabels.push(a.fullName);
          chartValues.push(list.filter(c => c.agentId === a.id).reduce((s, x) => s + Number(x.amount || 0), 0));
        });
        chartLabel = 'Commission (₹)';
      } else if (activeCategory === 'attendance') {
        const list = (data.attendance || []).filter(a => inRange(a.date) && (!tech || a.technicianName === tech));
        headers = ['Date', 'Technician', 'Check-In', 'Check-Out', 'Hours', 'Status'];
        rows = list.map(a => [a.date, a.technicianName, a.checkIn, a.checkOut || '—', a.workingHours, a.status]);
        ['Present', 'Late', 'Absent', 'Half Day'].forEach(st => {
          chartLabels.push(st);
          chartValues.push(list.filter(a => a.status === st).length);
        });
      } else if (activeCategory === 'tech_perf') {
        const visits = data.serviceVisits || [];
        const techList = (data.technicians || []).filter(t => !tech || t.name === tech);
        headers = ['Technician', 'Area', 'Assigned', 'Completed', 'Pending/Upcoming'];
        rows = techList.map(t => {
          const tv = visits.filter(v => v.technicianId === t.id);
          const comp = tv.filter(v => v.status === 'Completed').length;
          return [t.name, t.assignedArea, tv.length, comp, tv.length - comp];
        });
        chartLabels = rows.map(r => r[0]);
        chartValues = rows.map(r => r[3]);
        chartLabel = 'Completed Services';
      }

      const catObj = CATEGORIES.find(c => c.id === activeCategory);
      currentDataset = { title: catObj.label, headers, rows };

      document.getElementById('repTableTitle').textContent = `${catObj.label} (${rows.length})`;
      document.getElementById('repChartTitle').textContent = `${catObj.label} Overview`;
      document.getElementById('repThead').innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
      document.getElementById('repTbody').innerHTML = rows.length
        ? rows.map(r => `<tr>${r.map(cell => `<td>${window.PestUI.escapeHtml(cell)}</td>`).join('')}</tr>`).join('')
        : `<tr><td colspan="${headers.length}" class="text-center text-secondary py-4">No records match these filters.</td></tr>`;

      if (reportChart) reportChart.destroy();
      reportChart = new Chart(document.getElementById('repChartCanvas'), {
        type: 'bar',
        data: {
          labels: chartLabels,
          datasets: [{ label: chartLabel, data: chartValues, backgroundColor: '#16845B', borderRadius: 6 }]
        },
        options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
      });
    }

    document.getElementById('btnRepCsv').addEventListener('click', () => {
      window.PestUI.exportToCSV(`PestNova_${activeCategory}_Report.csv`, currentDataset.headers, currentDataset.rows);
    });
    document.getElementById('btnRepExcel').addEventListener('click', () => {
      const json = currentDataset.rows.map(r => {
        const obj = {};
        currentDataset.headers.forEach((h, i) => { obj[h] = r[i]; });
        return obj;
      });
      window.PestUI.exportToExcel(`PestNova_${activeCategory}_Report.xlsx`, 'Report', json);
    });
    document.getElementById('btnRepPdf').addEventListener('click', () => {
      window.PestUI.exportTableToPDF(`PestNova_${activeCategory}_Report.pdf`, currentDataset.title, currentDataset.headers, currentDataset.rows, 'PestNova Analytics Report (Demo)');
    });

    buildReport();
  }

  window.PestReports = { render };
})(window);
