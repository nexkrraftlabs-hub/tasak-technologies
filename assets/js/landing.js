/**
 * PestNova Public Website & Pricing Renderer (CMS + Offers + Plans)
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  const FEATURES_LIST = [
    { icon: 'bi-people-fill', title: 'Customer Management', desc: 'Centralize customer contracts, GST/non-GST billing, 4-visit schedules, and warranty records.' },
    { icon: 'bi-calendar2-check-fill', title: 'Service Scheduling', desc: 'Auto-calculate 1st to 4th service dates with flexible day intervals and manual overrides.' },
    { icon: 'bi-chat-dots-fill', title: 'Automated Reminders', desc: 'Preview and simulate Welcome, 2nd/3rd/4th visit, and Renewal SMS reminders.' },
    { icon: 'bi-telephone-outbound-fill', title: 'Telecalling CRM', desc: 'Manage leads, call logs, follow-up alerts, and Excel/CSV bulk imports.' },
    { icon: 'bi-arrow-repeat', title: 'Lead Conversion', desc: 'Convert interested leads directly into active customers with service contracts in one click.' },
    { icon: 'bi-person-badge-fill', title: 'Technician Management', desc: 'Onboard field technicians, assign service areas, and track daily job statuses.' },
    { icon: 'bi-clock-history', title: 'Attendance Tracking', desc: 'Daily check-in/check-out logs with working hours, status badges, and PDF/CSV exports.' },
    { icon: 'bi-geo-alt-fill', title: 'Live Location Demo', desc: 'Interactive simulated map showing demo technician positions and assigned routes.' },
    { icon: 'bi-cash-coin', title: 'Commission Management', desc: 'Automatically calculate calling agent commissions on converted leads and track payouts.' },
    { icon: 'bi-bar-chart-line-fill', title: 'Reports & Analytics', desc: 'Interactive Chart.js dashboards with one-click CSV, Excel, and jsPDF report downloads.' },
    { icon: 'bi-palette-fill', title: 'Custom Branding', desc: 'Customize dashboard themes, primary colors, business logo, and SMS templates.' },
    { icon: 'bi-credit-card-2-front-fill', title: 'Subscription Management', desc: 'Super Admin control over plans, promotional offers, contractor approvals, and checkout.' }
  ];

  let billingCycle = 'monthly';

  function getActiveOffer(db) {
    const today = window.PestStorage.formatDateISO(new Date());
    return (db.offers || []).find(o => o.active && (!o.endDate || o.endDate >= today));
  }

  function renderOfferBanner(db) {
    const bannerEl = document.getElementById('pnOfferBanner');
    if (!bannerEl) return;
    const offer = getActiveOffer(db);
    if (!offer) {
      bannerEl.classList.add('d-none');
      return;
    }
    bannerEl.classList.remove('d-none');
    const isRegisterPage = window.location.pathname.includes('/pages/');
    const targetUrl = isRegisterPage ? `register.html?plan=${offer.targetPlanId || 'plan_pro'}&coupon=${offer.couponCode}` : `pages/register.html?plan=${offer.targetPlanId || 'plan_pro'}&coupon=${offer.couponCode}`;
    bannerEl.innerHTML = `
      <div class="container d-flex flex-wrap align-items-center justify-content-center gap-2 text-center">
        <span class="badge bg-warning text-dark fw-bold">${window.PestUI.escapeHtml(offer.discountPercent)}% OFF</span>
        <span class="fw-medium">${window.PestUI.escapeHtml(offer.bannerText || offer.title)}</span>
        <a href="${targetUrl}" class="btn btn-sm btn-light fw-bold px-3 py-1 rounded-pill ms-1">Claim Offer</a>
      </div>
    `;
  }

  function renderCMS(db) {
    const cms = db.cms || {};
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    setText('cmsHeroBadge', cms.heroBadge);
    setText('cmsHeroHeadline', cms.heroHeadline);
    setText('cmsHeroDescription', cms.heroDescription);
    setText('cmsHeroCtaPrimary', cms.heroCtaPrimary);
    setText('cmsHeroCtaSecondary', cms.heroCtaSecondary);
    setText('cmsAboutTitle', cms.aboutTitle);
    setText('cmsAboutDescription', cms.aboutDescription);
    setText('cmsContactEmail', cms.contactEmail);
    setText('cmsContactPhone', cms.contactPhone);
    setText('cmsContactAddress', cms.contactAddress);

    // Testimonials
    const testWrap = document.getElementById('cmsTestimonialsGrid');
    if (testWrap && Array.isArray(cms.testimonials)) {
      testWrap.innerHTML = cms.testimonials.map(t => `
        <div class="col-md-4">
          <div class="pn-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div class="text-warning mb-2">
                <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i>
              </div>
              <p class="text-secondary small mb-3">"${window.PestUI.escapeHtml(t.quote)}"</p>
            </div>
            <div>
              <div class="fw-bold small">${window.PestUI.escapeHtml(t.name)}</div>
              <div class="text-secondary" style="font-size:0.78rem;">${window.PestUI.escapeHtml(t.company)}</div>
            </div>
          </div>
        </div>
      `).join('');
    }

    // FAQs
    const faqWrap = document.getElementById('cmsFaqAccordion');
    if (faqWrap && Array.isArray(cms.faqs)) {
      faqWrap.innerHTML = cms.faqs.map((f, idx) => `
        <div class="accordion-item">
          <h2 class="accordion-header">
            <button class="accordion-button ${idx === 0 ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#faqCollapse${idx}">
              <i class="fa-solid fa-circle-question text-success me-2"></i>
              <span>${window.PestUI.escapeHtml(f.q)}</span>
            </button>
          </h2>
          <div id="faqCollapse${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" data-bs-parent="#cmsFaqAccordion">
            <div class="accordion-body text-secondary small">${window.PestUI.escapeHtml(f.a)}</div>
          </div>
        </div>
      `).join('');
    }
  }

  function renderFeatures() {
    const grid = document.getElementById('pnFeaturesGrid');
    if (!grid) return;
    grid.innerHTML = FEATURES_LIST.map(f => `
      <div class="col-md-6 col-lg-3">
        <div class="pn-card pn-card-hover p-4 h-100">
          <div class="pn-feature-icon"><i class="bi ${f.icon}"></i></div>
          <h5 class="h6 fw-bold mb-2">${window.PestUI.escapeHtml(f.title)}</h5>
          <p class="small text-secondary mb-0">${window.PestUI.escapeHtml(f.desc)}</p>
        </div>
      </div>
    `).join('');
  }

  function renderPricing(db) {
    const grid = document.getElementById('pnPricingGrid');
    if (!grid) return;
    const offer = getActiveOffer(db);
    const activePlans = (db.plans || []).filter(p => p.active !== false);
    const isSubpage = window.location.pathname.includes('/pages/');

    grid.innerHTML = activePlans.map(plan => {
      const basePrice = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
      const hasOffer = offer && (!offer.targetPlanId || offer.targetPlanId === plan.id);
      const discountedPrice = hasOffer ? Math.round(basePrice * (1 - offer.discountPercent / 100)) : basePrice;
      const regUrl = `${isSubpage ? '' : 'pages/'}register.html?plan=${plan.id}&cycle=${billingCycle}${hasOffer ? '&coupon=' + offer.couponCode : ''}`;

      return `
        <div class="col-lg-4">
          <div class="pn-card pn-pricing-card ${plan.popular ? 'popular' : ''}">
            ${plan.popular ? '<span class="pn-pricing-popular-tag">Most Popular</span>' : ''}
            <div class="mb-3">
              <div class="d-flex align-items-center justify-content-between">
                <h3 class="h5 fw-bold mb-1">${window.PestUI.escapeHtml(plan.name)}</h3>
                ${hasOffer ? `<span class="pn-badge pn-badge-warning">${offer.discountPercent}% OFF</span>` : ''}
              </div>
              <p class="small text-secondary mb-0">${window.PestUI.escapeHtml(plan.subtitle || '')}</p>
            </div>
            <div class="my-3">
              ${hasOffer ? `<div class="text-secondary text-decoration-line-through small">${window.PestUI.formatCurrency(basePrice)}</div>` : ''}
              <div class="d-flex align-items-baseline gap-1">
                <span class="display-6 fw-bold font-heading">${window.PestUI.formatCurrency(discountedPrice)}</span>
                <span class="text-secondary small">/${billingCycle === 'yearly' ? 'year' : 'month'}</span>
              </div>
              ${billingCycle === 'yearly' ? '<div class="text-success small fw-semibold mt-1">Save 20% with annual billing</div>' : ''}
            </div>
            <ul class="list-unstyled small mb-4 flex-grow-1">
              ${(plan.features || []).map(feat => `
                <li class="mb-2 d-flex align-items-start gap-2">
                  <i class="bi bi-check-circle-fill text-success mt-1"></i>
                  <span>${window.PestUI.escapeHtml(feat)}</span>
                </li>
              `).join('')}
            </ul>
            <a href="${regUrl}" class="btn ${plan.popular ? 'btn-pn-primary' : 'btn-pn-outline'} w-100">
              Get Started with ${window.PestUI.escapeHtml(plan.name)}
            </a>
          </div>
        </div>
      `;
    }).join('');
  }

  function init() {
    const db = window.PestStorage.getData();
    renderOfferBanner(db);
    renderCMS(db);
    renderFeatures();
    renderPricing(db);

    const toggle = document.getElementById('pnBillingToggle');
    if (toggle) {
      toggle.addEventListener('change', () => {
        billingCycle = toggle.checked ? 'yearly' : 'monthly';
        renderPricing(window.PestStorage.getData());
      });
    }

    const contactForm = document.getElementById('pnContactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', e => {
        e.preventDefault();
        window.PestUI.showToast('Thank you! Your demo inquiry has been recorded (Demo Mode).', 'success', 'Message Received');
        contactForm.reset();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
