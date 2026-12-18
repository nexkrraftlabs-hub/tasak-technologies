/**
 * PestNova Registration, OTP Demo & Simulated Subscription Checkout
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  let otpVerified = false;
  let selectedPlanId = 'plan_pro';
  let billingCycle = 'monthly';
  let appliedOffer = null;
  let pendingRegistration = null;

  function initRegisterPage() {
    const form = document.getElementById('pnRegisterForm');
    if (!form) return;

    const db = window.PestStorage.getData();
    const params = new URLSearchParams(window.location.search);
    if (params.get('plan')) selectedPlanId = params.get('plan');
    if (params.get('cycle')) billingCycle = params.get('cycle');
    const couponParam = params.get('coupon');

    const cycleToggle = document.getElementById('regBillingCycle');
    if (cycleToggle) {
      cycleToggle.value = billingCycle;
      cycleToggle.addEventListener('change', () => {
        billingCycle = cycleToggle.value;
        updateOrderSummary();
      });
    }

    renderPlanSelector(db);

    if (couponParam) {
      const couponInput = document.getElementById('regCouponInput');
      if (couponInput) {
        couponInput.value = couponParam;
        applyCoupon(couponParam, true);
      }
    } else {
      updateOrderSummary();
    }

    document.getElementById('btnSendDemoOtp')?.addEventListener('click', () => {
      const mobile = document.getElementById('regMobile').value.trim();
      if (!/^\d{10}$/.test(mobile)) {
        window.PestUI.showToast('Enter a valid 10-digit mobile number first.', 'warning');
        return;
      }
      document.getElementById('demoOtpBanner').classList.remove('d-none');
      window.PestUI.showToast('Demo OTP: 123456 (Simulated — no SMS sent)', 'info', 'OTP Generated');
    });

    document.getElementById('btnVerifyDemoOtp')?.addEventListener('click', () => {
      const entered = document.getElementById('regOtpInput').value.trim();
      if (entered === '123456') {
        otpVerified = true;
        document.getElementById('otpVerifiedBadge').classList.remove('d-none');
        window.PestUI.showToast('Demo OTP verified!', 'success');
      } else {
        window.PestUI.showToast('Invalid OTP. Use Demo OTP: 123456', 'danger');
      }
    });

    document.getElementById('btnApplyCoupon')?.addEventListener('click', () => {
      const code = document.getElementById('regCouponInput').value.trim();
      applyCoupon(code, false);
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const pwd = document.getElementById('regPassword').value;
      const cpwd = document.getElementById('regConfirmPassword').value;
      if (pwd !== cpwd) {
        window.PestUI.showToast('Passwords do not match.', 'danger');
        return;
      }
      if (!otpVerified) {
        window.PestUI.showToast('Please verify the Demo OTP (123456) first.', 'warning');
        return;
      }

      const summary = calculateOrder();
      pendingRegistration = {
        name: document.getElementById('regFullName').value.trim(),
        businessName: document.getElementById('regBusinessName').value.trim(),
        phone: document.getElementById('regMobile').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        username: document.getElementById('regEmail').value.trim().split('@')[0] + '_' + Math.floor(10 + Math.random() * 89),
        address: document.getElementById('regAddress').value.trim(),
        gstNumber: document.getElementById('regGst').value.trim(),
        password: pwd,
        planId: selectedPlanId,
        planName: summary.plan.name,
        billingCycle,
        finalAmount: summary.finalAmount
      };

      openSimulatedRazorpay(summary);
    });

    document.getElementById('btnSimulatePaySuccess')?.addEventListener('click', () => completeSimulatedPayment('Successful'));
    document.getElementById('btnSimulatePayFail')?.addEventListener('click', () => completeSimulatedPayment('Failed'));
  }

  function renderPlanSelector(db) {
    const wrap = document.getElementById('regPlanSelector');
    if (!wrap) return;
    const activePlans = (db.plans || []).filter(p => p.active !== false);
    wrap.innerHTML = activePlans.map(p => `
      <div class="col-md-4">
        <div class="pn-card p-3 h-100 cursor-pointer reg-plan-card ${p.id === selectedPlanId ? 'border-2 border-success bg-light' : ''}" data-plan-id="${p.id}" style="cursor:pointer;">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="fw-bold small">${window.PestUI.escapeHtml(p.name)}</span>
            <input type="radio" name="regPlanRadio" value="${p.id}" ${p.id === selectedPlanId ? 'checked' : ''}>
          </div>
          <div class="fw-bold text-success">${window.PestUI.formatCurrency(billingCycle === 'yearly' ? p.yearlyPrice : p.monthlyPrice)}<span class="text-secondary fw-normal small">/${billingCycle === 'yearly' ? 'yr' : 'mo'}</span></div>
        </div>
      </div>
    `).join('');

    wrap.querySelectorAll('.reg-plan-card').forEach(card => {
      card.addEventListener('click', () => {
        selectedPlanId = card.dataset.planId;
        renderPlanSelector(window.PestStorage.getData());
        updateOrderSummary();
      });
    });
  }

  function applyCoupon(code, silent) {
    const db = window.PestStorage.getData();
    const today = window.PestStorage.formatDateISO(new Date());
    const found = (db.offers || []).find(
      o => o.active && o.couponCode.toUpperCase() === (code || '').toUpperCase() && (!o.endDate || o.endDate >= today)
    );
    if (found) {
      appliedOffer = found;
      if (!silent) window.PestUI.showToast(`Coupon ${found.couponCode} applied (${found.discountPercent}% off)!`, 'success');
    } else {
      appliedOffer = null;
      if (!silent && code) window.PestUI.showToast('Invalid or expired coupon code.', 'warning');
    }
    updateOrderSummary();
  }

  function calculateOrder() {
    const db = window.PestStorage.getData();
    const plan = (db.plans || []).find(p => p.id === selectedPlanId) || db.plans[0];
    const base = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
    let discount = 0;
    if (appliedOffer && (!appliedOffer.targetPlanId || appliedOffer.targetPlanId === plan.id)) {
      discount = Math.round(base * (appliedOffer.discountPercent / 100));
    }
    return {
      plan,
      baseAmount: base,
      discount,
      finalAmount: Math.max(0, base - discount)
    };
  }

  function updateOrderSummary() {
    const s = calculateOrder();
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('sumPlanName', `${s.plan.name} (${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'})`);
    set('sumBasePrice', window.PestUI.formatCurrency(s.baseAmount));
    set('sumDiscount', `- ${window.PestUI.formatCurrency(s.discount)}`);
    set('sumTotalPrice', window.PestUI.formatCurrency(s.finalAmount));
  }

  function openSimulatedRazorpay(summary) {
    const orderId = 'ORD-PN-' + Math.floor(1000 + Math.random() * 9000);
    pendingRegistration.orderId = orderId;
    document.getElementById('rzpOrderId').textContent = orderId;
    document.getElementById('rzpBusinessName').textContent = pendingRegistration.businessName;
    document.getElementById('rzpAmount').textContent = window.PestUI.formatCurrency(summary.finalAmount);
    const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('rzpDemoModal'));
    modal.show();
  }

  function completeSimulatedPayment(status) {
    const modal = bootstrap.Modal.getInstance(document.getElementById('rzpDemoModal'));
    if (modal) modal.hide();

    if (status === 'Failed') {
      window.PestUI.showToast('Simulated payment failed. You can retry checkout.', 'danger', 'Payment Failed (Demo)');
      return;
    }

    const method = document.querySelector('input[name="rzpMethod"]:checked')?.value || 'UPI (Demo)';
    const txnId = 'DEMO_RZP_' + Math.floor(100000 + Math.random() * 900000);
    const today = window.PestStorage.formatDateISO(new Date());
    const expiry = window.PestStorage.addDaysISO(today, billingCycle === 'yearly' ? 365 : 30);

    const newContractor = window.PestStorage.addRecord('contractors', {
      name: pendingRegistration.name,
      businessName: pendingRegistration.businessName,
      phone: pendingRegistration.phone,
      email: pendingRegistration.email,
      username: pendingRegistration.username,
      password: pendingRegistration.password,
      address: pendingRegistration.address,
      gstNumber: pendingRegistration.gstNumber,
      planId: pendingRegistration.planId,
      billingCycle: pendingRegistration.billingCycle,
      paymentStatus: 'Successful',
      approvalStatus: 'Pending Approval',
      rejectionReason: '',
      registrationDate: today,
      subscriptionExpiry: expiry
    });

    window.PestStorage.addRecord('payments', {
      orderId: pendingRegistration.orderId,
      txnId,
      contractorName: pendingRegistration.name,
      businessName: pendingRegistration.businessName,
      planName: pendingRegistration.planName,
      amount: pendingRegistration.finalAmount,
      method,
      status: 'Successful',
      date: today
    });

    window.PestStorage.addRecord('notifications', {
      type: 'New contractor registration',
      title: `New Contractor Pending Approval`,
      message: `${pendingRegistration.businessName} (${pendingRegistration.name}) registered on ${pendingRegistration.planName}.`,
      audience: 'superadmin',
      read: false,
      createdAt: `${today} Just now`
    });

    document.getElementById('regFormCard').classList.add('d-none');
    document.getElementById('regSuccessCard').classList.remove('d-none');
    document.getElementById('succOrderId').textContent = pendingRegistration.orderId;
    document.getElementById('succTxnId').textContent = txnId;
    document.getElementById('succPlan').textContent = pendingRegistration.planName;
    document.getElementById('succAmount').textContent = window.PestUI.formatCurrency(pendingRegistration.finalAmount);
    document.getElementById('succUsername').textContent = newContractor.email;

    window.PestUI.showToast('Registration & Demo Payment Successful!', 'success');
  }

  document.addEventListener('DOMContentLoaded', initRegisterPage);
})(window);
