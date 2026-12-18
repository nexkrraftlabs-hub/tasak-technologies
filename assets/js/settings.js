/**
 * PestNova Settings, Custom Branding, Themes, SMS Templates & Profile
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let activeTab = 'business';

  const THEME_PRESETS = {
    green: { primary: '#16845B', sidebar: '#0D4D39', button: '#126d4b', accent: '#16845B' },
    light: { primary: '#16845B', sidebar: '#1f2937', button: '#126d4b', accent: '#16845B' },
    dark: { primary: '#16845B', sidebar: '#0a100e', button: '#126d4b', accent: '#16845B' },
    blue: { primary: '#2563EB', sidebar: '#1E3A8A', button: '#1d4ed8', accent: '#2563EB' },
    purple: { primary: '#7C3AED', sidebar: '#4C1D95', button: '#6d28d9', accent: '#7C3AED' },
    orange: { primary: '#EA580C', sidebar: '#7C2D12', button: '#c2410c', accent: '#EA580C' }
  };

  function render(container, initialTab) {
    if (initialTab) activeTab = initialTab;
    const db = window.PestStorage.getData();
    const s = db.settings || {};
    const b = s.branding || {};
    const tpl = db.smsTemplates || {};

    container.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 class="h4 fw-bold mb-1">Settings &amp; Custom Branding</h1>
          <p class="small text-secondary mb-0">Customize theme colors, business logo, SMS templates, and demo data</p>
        </div>
        <button class="btn btn-sm btn-outline-danger" id="btnResetDemoData"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset Demo Data</button>
      </div>

      <div class="pn-subtabs">
        ${[
          ['business', 'Business Profile'],
          ['appearance', 'Appearance'],
          ['branding', 'Branding'],
          ['sms', 'SMS Templates'],
          ['notifications', 'Notifications'],
          ['security', 'Security']
        ].map(([id, label]) => `
          <button type="button" class="pn-subtab-btn ${activeTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>
        `).join('')}
      </div>

      <div id="settingsTabBody"></div>
    `;

    container.querySelectorAll('.pn-subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render(container, activeTab);
      });
    });

    document.getElementById('btnResetDemoData').addEventListener('click', async () => {
      const ok = await window.PestUI.confirmAction({
        title: 'Reset All Demo Data',
        message: 'This will restore all sample customers, leads, technicians, plans, and settings to defaults.',
        confirmText: 'Reset Data'
      });
      if (ok) {
        window.PestStorage.resetDemoData();
        window.PestUI.applyThemeSettings(window.PestStorage.getData().settings);
        window.PestUI.showToast('Demo data restored to defaults.', 'success');
        render(container, activeTab);
      }
    });

    const body = document.getElementById('settingsTabBody');

    if (activeTab === 'business' || activeTab === 'branding') {
      body.innerHTML = `
        <form id="brandingForm" class="pn-card p-4" style="max-width:720px;">
          <h6 class="fw-bold mb-3">${activeTab === 'branding' ? 'Custom Branding &amp; Logo' : 'Business Profile'}</h6>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">Business Name</label>
              <input type="text" id="setBizName" class="form-control" value="${window.PestUI.escapeHtml(b.businessName || '')}" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">Business Phone</label>
              <input type="text" id="setBizPhone" class="form-control" value="${window.PestUI.escapeHtml(b.phone || '')}" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">Business Email</label>
              <input type="email" id="setBizEmail" class="form-control" value="${window.PestUI.escapeHtml(b.email || '')}" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">Logo Upload (PNG/SVG/JPG)</label>
              <input type="file" id="setLogoUpload" class="form-control" accept="image/*">
            </div>
            <div class="col-12">
              <label class="form-label">Address</label>
              <input type="text" id="setBizAddr" class="form-control" value="${window.PestUI.escapeHtml(b.address || '')}">
            </div>
            <div class="col-12">
              <div class="d-flex align-items-center gap-3 p-3 bg-light rounded border">
                <img id="setLogoPreview" src="${b.logoDataUrl || '../assets/images/logo.svg'}" alt="Logo Preview" width="48" height="48" class="rounded border bg-white p-1">
                <div class="small text-secondary">Live Logo Preview (saved in LocalStorage if under 150 KB)</div>
              </div>
            </div>
            <div class="col-12">
              <button type="submit" class="btn btn-pn-primary">Save Business Branding</button>
            </div>
          </div>
        </form>
      `;

      let uploadedDataUrl = b.logoDataUrl || '';
      document.getElementById('setLogoUpload').addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 180 * 1024) {
          window.PestUI.showToast('Please select an image smaller than 180 KB for LocalStorage demo.', 'warning');
          return;
        }
        const reader = new FileReader();
        reader.onload = ev => {
          uploadedDataUrl = ev.target.result;
          document.getElementById('setLogoPreview').src = uploadedDataUrl;
        };
        reader.readAsDataURL(file);
      });

      document.getElementById('brandingForm').addEventListener('submit', e => {
        e.preventDefault();
        const data = window.PestStorage.getData();
        data.settings.branding = {
          businessName: document.getElementById('setBizName').value.trim(),
          phone: document.getElementById('setBizPhone').value.trim(),
          email: document.getElementById('setBizEmail').value.trim(),
          address: document.getElementById('setBizAddr').value.trim(),
          logoDataUrl: uploadedDataUrl
        };
        window.PestStorage.setData(data);
        const sbName = document.getElementById('sbBrandName');
        const sbLogo = document.getElementById('sbBrandLogo');
        if (sbName) sbName.textContent = data.settings.branding.businessName;
        if (sbLogo && uploadedDataUrl) sbLogo.src = uploadedDataUrl;
        window.PestUI.showToast('Branding & profile updated!', 'success');
      });
    } else if (activeTab === 'appearance') {
      body.innerHTML = `
        <div class="pn-card p-4" style="max-width:740px;">
          <h6 class="fw-bold mb-3">Theme Presets</h6>
          <div class="d-flex flex-wrap gap-2 mb-4">
            ${Object.keys(THEME_PRESETS).map(t => `
              <button type="button" class="btn btn-sm ${s.theme === t ? 'btn-pn-primary' : 'btn-light border'} theme-preset-btn text-capitalize" data-theme="${t}">${t} Theme</button>
            `).join('')}
          </div>

          <h6 class="fw-bold mb-3">Custom Color Picker</h6>
          <div class="row g-3 mb-4">
            <div class="col-6 col-md-3">
              <label class="form-label small">Primary Color</label>
              <input type="color" id="colPrimary" class="form-control form-control-color w-100" value="${s.primaryColor || '#16845B'}">
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small">Sidebar Color</label>
              <input type="color" id="colSidebar" class="form-control form-control-color w-100" value="${s.sidebarColor || '#0D4D39'}">
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small">Button Hover</label>
              <input type="color" id="colButton" class="form-control form-control-color w-100" value="${s.buttonColor || '#126d4b'}">
            </div>
            <div class="col-6 col-md-3">
              <label class="form-label small">Accent Color</label>
              <input type="color" id="colAccent" class="form-control form-control-color w-100" value="${s.accentColor || '#16845B'}">
            </div>
          </div>
          <button type="button" id="btnSaveAppearance" class="btn btn-pn-primary">Apply &amp; Save Theme</button>
        </div>
      `;

      body.querySelectorAll('.theme-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const t = btn.dataset.theme;
          const p = THEME_PRESETS[t];
          document.getElementById('colPrimary').value = p.primary;
          document.getElementById('colSidebar').value = p.sidebar;
          document.getElementById('colButton').value = p.button;
          document.getElementById('colAccent').value = p.accent;
          const data = window.PestStorage.getData();
          data.settings.theme = t;
          data.settings.primaryColor = p.primary;
          data.settings.sidebarColor = p.sidebar;
          data.settings.buttonColor = p.button;
          data.settings.accentColor = p.accent;
          window.PestStorage.setData(data);
          window.PestUI.applyThemeSettings(data.settings);
          window.PestUI.showToast(`Applied ${t} theme`, 'success');
          render(container, 'appearance');
        });
      });

      document.getElementById('btnSaveAppearance').addEventListener('click', () => {
        const data = window.PestStorage.getData();
        data.settings.primaryColor = document.getElementById('colPrimary').value;
        data.settings.sidebarColor = document.getElementById('colSidebar').value;
        data.settings.buttonColor = document.getElementById('colButton').value;
        data.settings.accentColor = document.getElementById('colAccent').value;
        window.PestStorage.setData(data);
        window.PestUI.applyThemeSettings(data.settings);
        window.PestUI.showToast('Custom colors saved!', 'success');
      });
    } else if (activeTab === 'sms') {
      const keys = [
        ['welcome', 'Welcome SMS'],
        ['second', '2nd Service Reminder'],
        ['third', '3rd Service Reminder'],
        ['fourth', '4th Service Reminder'],
        ['renewal', 'Renewal Reminder']
      ];
      body.innerHTML = `
        <form id="smsTplForm" class="pn-card p-4" style="max-width:780px;">
          <div class="small text-secondary mb-3">
            Supported placeholders: <code>{customer_name}</code>, <code>{business_name}</code>, <code>{service_type}</code>, <code>{service_date}</code>, <code>{phone}</code>
          </div>
          ${keys.map(([k, lbl]) => `
            <div class="mb-3">
              <label class="form-label">${lbl}</label>
              <textarea class="form-control sms-tpl-input" data-key="${k}" rows="2">${window.PestUI.escapeHtml(tpl[k] || '')}</textarea>
            </div>
          `).join('')}
          <div class="p-3 bg-light rounded border mb-3">
            <div class="small fw-bold mb-1">Live Preview (Welcome SMS):</div>
            <div class="small text-secondary" id="smsLivePreview"></div>
          </div>
          <button type="submit" class="btn btn-pn-primary">Save SMS Templates</button>
        </form>
      `;

      const updatePreview = () => {
        const w = body.querySelector('[data-key="welcome"]').value;
        document.getElementById('smsLivePreview').textContent = w
          .replaceAll('{customer_name}', 'Alok Rastogi')
          .replaceAll('{business_name}', b.businessName || 'Lucknow Shield Pest Control')
          .replaceAll('{service_type}', 'Termite Control')
          .replaceAll('{service_date}', '15 Dec 2026')
          .replaceAll('{phone}', b.phone || '9839011223');
      };
      body.querySelectorAll('.sms-tpl-input').forEach(el => el.addEventListener('input', updatePreview));
      updatePreview();

      document.getElementById('smsTplForm').addEventListener('submit', e => {
        e.preventDefault();
        const data = window.PestStorage.getData();
        body.querySelectorAll('.sms-tpl-input').forEach(el => {
          data.smsTemplates[el.dataset.key] = el.value.trim();
        });
        window.PestStorage.setData(data);
        window.PestUI.showToast('SMS templates saved!', 'success');
      });
    } else if (activeTab === 'notifications') {
      body.innerHTML = `
        <div class="pn-card p-4" style="max-width:600px;">
          <h6 class="fw-bold mb-3">Notification Preferences (Demo)</h6>
          <div class="form-check form-switch mb-3">
            <input class="form-check-input" type="checkbox" id="prefNotif" ${s.notificationsEnabled !== false ? 'checked' : ''}>
            <label class="form-check-label small" for="prefNotif">Enable in-app dashboard notifications</label>
          </div>
          <div class="form-check form-switch mb-3">
            <input class="form-check-input" type="checkbox" id="prefSms" ${s.smsDemoEnabled !== false ? 'checked' : ''}>
            <label class="form-check-label small" for="prefSms">Enable SMS simulation prompts</label>
          </div>
          <button type="button" id="btnSaveNotifPrefs" class="btn btn-pn-primary btn-sm">Save Preferences</button>
        </div>
      `;
      document.getElementById('btnSaveNotifPrefs').addEventListener('click', () => {
        const data = window.PestStorage.getData();
        data.settings.notificationsEnabled = document.getElementById('prefNotif').checked;
        data.settings.smsDemoEnabled = document.getElementById('prefSms').checked;
        window.PestStorage.setData(data);
        window.PestUI.showToast('Notification preferences saved.', 'success');
      });
    } else if (activeTab === 'security') {
      body.innerHTML = `
        <div class="pn-card p-4" style="max-width:600px;">
          <h6 class="fw-bold mb-2">Demo Security &amp; Session Info</h6>
          <p class="small text-secondary mb-3">This frontend demo stores data in browser LocalStorage. Use the Profile tab to update your demo account password.</p>
          <button class="btn btn-sm btn-pn-outline" onclick="window.PestDashboard.navigate('profile')">Go to Profile &amp; Password</button>
        </div>
      `;
    }
  }

  function renderProfile(container, session) {
    const db = window.PestStorage.getData();
    let userRecord = null;
    if (session.role === 'contractor') {
      userRecord = (db.contractors || []).find(c => c.id === session.id);
    } else if (session.role === 'agent') {
      userRecord = (db.agents || []).find(a => a.id === session.id);
    }

    container.innerHTML = `
      <div class="mb-3">
        <h1 class="h4 fw-bold mb-1">My Profile</h1>
        <p class="small text-secondary mb-0">Update your demo account details and password</p>
      </div>
      <form id="pnProfileForm" class="pn-card p-4" style="max-width:640px;">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Full Name *</label>
            <input type="text" id="profName" class="form-control" required value="${window.PestUI.escapeHtml(session.name || '')}">
          </div>
          <div class="col-md-6">
            <label class="form-label">Username *</label>
            <input type="text" id="profUsername" class="form-control" required value="${window.PestUI.escapeHtml(session.username || '')}">
          </div>
          <div class="col-md-6">
            <label class="form-label">Email *</label>
            <input type="email" id="profEmail" class="form-control" required value="${window.PestUI.escapeHtml(session.email || '')}">
          </div>
          <div class="col-md-6">
            <label class="form-label">Phone *</label>
            <input type="tel" id="profPhone" class="form-control" required value="${window.PestUI.escapeHtml(userRecord?.phone || '9839011223')}">
          </div>
          <div class="col-md-6">
            <label class="form-label">New Password (leave blank to keep current)</label>
            <input type="password" id="profPassword" class="form-control" minlength="6" placeholder="••••••">
          </div>
          <div class="col-12">
            <button type="submit" class="btn btn-pn-primary">Update Profile</button>
          </div>
        </div>
      </form>
    `;

    document.getElementById('pnProfileForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('profName').value.trim();
      const username = document.getElementById('profUsername').value.trim();
      const email = document.getElementById('profEmail').value.trim();
      const phone = document.getElementById('profPhone').value.trim();
      const pwd = document.getElementById('profPassword').value;

      if (session.role === 'contractor' && userRecord) {
        const upd = { name, username, email, phone };
        if (pwd) upd.password = pwd;
        window.PestStorage.updateRecord('contractors', userRecord.id, upd);
      } else if (session.role === 'agent' && userRecord) {
        const upd = { fullName: name, username, email, phone };
        if (pwd) upd.password = pwd;
        window.PestStorage.updateRecord('agents', userRecord.id, upd);
      }
      session.name = name;
      session.username = username;
      session.email = email;
      window.PestAuth.setSession(session);
      document.getElementById('topUserName').textContent = name;
      window.PestUI.showToast('Profile updated successfully.', 'success');
    });
  }

  window.PestSettings = { render, renderProfile };
})(window);
