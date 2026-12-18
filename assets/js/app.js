/**
 * PestNova Shared UI Helpers, Toast, Confirm Modal, Theme Applier & Export Utilities
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatCurrency(val) {
    const num = Number(val || 0);
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function formatDateReadable(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function showToast(message, type = 'success', title = '') {
    let container = document.getElementById('pnToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'pnToastContainer';
      container.className = 'pn-toast-container';
      document.body.appendChild(container);
    }

    const iconMap = {
      success: 'bi-check-circle-fill text-success',
      warning: 'bi-exclamation-triangle-fill text-warning',
      danger: 'bi-x-circle-fill text-danger',
      info: 'bi-info-circle-fill text-primary'
    };

    const toast = document.createElement('div');
    toast.className = `pn-toast toast-${type}`;
    toast.innerHTML = `
      <i class="bi ${iconMap[type] || iconMap.info} fs-5"></i>
      <div class="flex-grow-1">
        ${title ? `<div class="fw-bold small">${escapeHtml(title)}</div>` : ''}
        <div class="small">${escapeHtml(message)}</div>
      </div>
      <button type="button" class="btn-close btn-sm" aria-label="Close"></button>
    `;
    toast.querySelector('.btn-close').addEventListener('click', () => toast.remove());
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.2s ease';
        setTimeout(() => toast.remove(), 220);
      }
    }, 3600);
  }

  function confirmAction({ title = 'Confirm Action', message = 'Are you sure you want to proceed?', confirmText = 'Confirm', confirmClass = 'btn-danger' }) {
    return new Promise(resolve => {
      let modalEl = document.getElementById('pnConfirmModal');
      if (!modalEl) {
        modalEl = document.createElement('div');
        modalEl.id = 'pnConfirmModal';
        modalEl.className = 'modal fade';
        modalEl.tabIndex = -1;
        modalEl.innerHTML = `
          <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content">
              <div class="modal-header">
                <h6 class="modal-title fw-bold" id="pnConfirmTitle"></h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
              </div>
              <div class="modal-body small text-secondary" id="pnConfirmBody"></div>
              <div class="modal-footer">
                <button type="button" class="btn btn-sm btn-light border" data-bs-dismiss="modal">Cancel</button>
                <button type="button" class="btn btn-sm" id="pnConfirmOkBtn">Confirm</button>
              </div>
            </div>
          </div>
        `;
        document.body.appendChild(modalEl);
      }

      modalEl.querySelector('#pnConfirmTitle').textContent = title;
      modalEl.querySelector('#pnConfirmBody').textContent = message;
      const okBtn = modalEl.querySelector('#pnConfirmOkBtn');
      okBtn.textContent = confirmText;
      okBtn.className = `btn btn-sm ${confirmClass}`;

      const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
      let resolved = false;

      const onConfirm = () => {
        resolved = true;
        bsModal.hide();
        cleanup();
        resolve(true);
      };

      const onHide = () => {
        if (!resolved) {
          cleanup();
          resolve(false);
        }
      };

      function cleanup() {
        okBtn.removeEventListener('click', onConfirm);
        modalEl.removeEventListener('hidden.bs.modal', onHide);
      }

      okBtn.addEventListener('click', onConfirm);
      modalEl.addEventListener('hidden.bs.modal', onHide);
      bsModal.show();
    });
  }

  function applyThemeSettings(settingsObj) {
    const db = window.PestStorage ? window.PestStorage.getData() : null;
    const s = settingsObj || (db && db.settings) || {};
    const theme = s.theme || 'green';
    document.body.setAttribute('data-theme', theme);

    const root = document.documentElement;
    if (s.primaryColor) root.style.setProperty('--pn-primary', s.primaryColor);
    if (s.sidebarColor) root.style.setProperty('--pn-sidebar-bg', s.sidebarColor);
    if (s.accentColor) root.style.setProperty('--pn-accent', s.accentColor);
    if (s.buttonColor) root.style.setProperty('--pn-primary-hover', s.buttonColor);
  }

  function exportToCSV(filename, headers, rows) {
    const csvLines = [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'success');
  }

  function exportToExcel(filename, sheetName, jsonRows) {
    if (typeof XLSX === 'undefined') {
      showToast('SheetJS library not loaded.', 'danger');
      return;
    }
    const ws = XLSX.utils.json_to_sheet(jsonRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Sheet1');
    XLSX.writeFile(wb, filename);
    showToast(`Exported ${filename}`, 'success');
  }

  function exportTableToPDF(filename, title, headers, rows, subtitle = '') {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('jsPDF library not loaded.', 'danger');
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' });
    doc.setFontSize(16);
    doc.setTextColor(13, 77, 57);
    doc.text(title, 14, 18);
    if (subtitle) {
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(subtitle, 14, 25);
    }

    let y = subtitle ? 34 : 28;
    doc.setFontSize(8.5);
    doc.setTextColor(23, 35, 29);

    const pageWidth = doc.internal.pageSize.getWidth();
    const usableWidth = pageWidth - 28;
    const colWidth = usableWidth / headers.length;

    // Header row
    doc.setFillColor(234, 246, 239);
    doc.rect(14, y - 5, usableWidth, 8, 'F');
    doc.setFont(undefined, 'bold');
    headers.forEach((h, i) => {
      doc.text(String(h).slice(0, 18), 15 + i * colWidth, y);
    });
    y += 7;
    doc.setFont(undefined, 'normal');

    rows.forEach(row => {
      if (y > doc.internal.pageSize.getHeight() - 16) {
        doc.addPage();
        y = 20;
      }
      row.forEach((cell, i) => {
        doc.text(String(cell ?? '').slice(0, 20), 15 + i * colWidth, y);
      });
      y += 6.5;
    });

    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text('Generated by PestNova Demo — Tasak Technologies', 14, doc.internal.pageSize.getHeight() - 8);
    doc.save(filename);
    showToast(`Downloaded ${filename}`, 'success');
  }

  window.PestUI = {
    escapeHtml,
    formatCurrency,
    formatDateReadable,
    showToast,
    confirmAction,
    applyThemeSettings,
    exportToCSV,
    exportToExcel,
    exportTableToPDF
  };
})(window);
