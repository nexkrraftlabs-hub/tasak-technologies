/**
 * PestNova Demo Authentication & Role Session Manager
 * By Tasak Technologies
 */
(function (window) {
  'use strict';

  const SESSION_KEY = 'pestnova_demo_session';

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(userObj) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userObj));
  }

  function logout(redirectPath) {
    localStorage.removeItem(SESSION_KEY);
    if (redirectPath) {
      window.location.href = redirectPath;
    }
  }

  function loginWithCredentials(identifier, password) {
    const idClean = (identifier || '').trim().toLowerCase();
    const pwd = password || '';

    // Check Super Admin
    if ((idClean === 'admin@pestnova.demo' || idClean === 'superadmin' || idClean === 'admin') && pwd === 'admin123') {
      const session = {
        id: 'superadmin_1',
        role: 'superadmin',
        name: 'Tasak Super Admin',
        email: 'admin@pestnova.demo',
        username: 'superadmin'
      };
      setSession(session);
      return { ok: true, session, redirect: 'super-admin.html' };
    }

    const db = window.PestStorage.getData();

    // Check Contractors
    const ctr = db.contractors.find(
      c => (c.email.toLowerCase() === idClean || c.username.toLowerCase() === idClean) && c.password === pwd
    );
    if (ctr) {
      if (ctr.approvalStatus === 'Rejected') {
        return { ok: false, message: `Account Rejected: ${ctr.rejectionReason || 'Contact Super Admin.'}` };
      }
      if (ctr.approvalStatus === 'Suspended') {
        return { ok: false, message: 'Account Suspended. Please contact Super Admin.' };
      }
      const session = {
        id: ctr.id,
        role: 'contractor',
        name: ctr.name,
        businessName: ctr.businessName,
        email: ctr.email,
        username: ctr.username,
        approvalStatus: ctr.approvalStatus,
        planId: ctr.planId
      };
      setSession(session);
      return { ok: true, session, redirect: 'contractor-dashboard.html' };
    }

    // Check Calling Agents
    const agt = db.agents.find(
      a => (a.email.toLowerCase() === idClean || a.username.toLowerCase() === idClean) && a.password === pwd
    );
    if (agt) {
      if (agt.status !== 'Active') {
        return { ok: false, message: 'This Calling Agent account is currently inactive.' };
      }
      const session = {
        id: agt.id,
        role: 'agent',
        name: agt.fullName,
        email: agt.email,
        username: agt.username,
        commissionPercent: agt.commissionPercent
      };
      setSession(session);
      return { ok: true, session, redirect: 'contractor-dashboard.html' };
    }

    // Check Technicians
    const tech = db.technicians.find(
      t => (t.email.toLowerCase() === idClean || t.username.toLowerCase() === idClean) && t.password === pwd
    );
    if (tech) {
      if (tech.status !== 'Active') {
        return { ok: false, message: 'This Technician account is currently inactive.' };
      }
      const session = {
        id: tech.id,
        role: 'technician',
        name: tech.name,
        email: tech.email,
        username: tech.username,
        assignedArea: tech.assignedArea
      };
      setSession(session);
      return { ok: true, session, redirect: 'technician-app.html' };
    }

    return { ok: false, message: 'Invalid demo credentials. Try one of the quick Demo Login buttons below.' };
  }

  function demoLogin(role) {
    if (role === 'contractor') return loginWithCredentials('contractor@pestnova.demo', 'password123');
    if (role === 'agent') return loginWithCredentials('agent@pestnova.demo', 'password123');
    if (role === 'technician') return loginWithCredentials('tech@pestnova.demo', 'password123');
    if (role === 'superadmin') return loginWithCredentials('admin@pestnova.demo', 'admin123');
    return { ok: false, message: 'Unknown demo role.' };
  }

  function requireRole(allowedRoles, loginPath = 'login.html') {
    const session = getSession();
    if (!session || !allowedRoles.includes(session.role)) {
      window.location.href = loginPath;
      return null;
    }
    return session;
  }

  window.PestAuth = {
    getSession,
    setSession,
    logout,
    loginWithCredentials,
    demoLogin,
    requireRole
  };
})(window);
