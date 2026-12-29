/**
 * Centralized Role-Based Permission Architecture for SmartHelpDesk
 */

export function normalizeRole(r) {
  if (!r) return "Employee";
  const s = String(r).toUpperCase().trim();
  if (s.includes("DATA") && s.includes("ADMIN")) return "Data Administrator";
  if (s.includes("ADMIN")) return "Administrator";
  if (s.includes("MANAGER")) return "IT Manager";
  if (s.includes("AGENT")) return "Data Administrator"; // Support Agent acts as Data Administrator
  return "Employee";
}

export const ROLE_PERMISSIONS = {
  Administrator: {
    "admin.dashboardView": true,
    "admin.monitor": true,
    "ticket.view": true,
    "ticket.viewAll": true,
    "ticket.assign": true,
    "ticket.reassign": true,
    "ticket.unassign": true,
    "ticket.assignToSelf": true,
    "ticket.statusUpdate": true,
    "user.view": true,
    "user.manage": true,
    "role.manage": true,
    "activity.view": true,
    "auditLog.view": true,
    "knowledgeBase.view": true,
    "knowledgeBase.create": true,
    "knowledgeBase.edit": true,
    "knowledgeBase.delete": true,
  },
  "Data Administrator": {
    "admin.dashboardView": false,
    "admin.monitor": false,
    "ticket.view": true,
    "ticket.viewAll": true,
    "ticket.viewAssigned": true,
    "ticket.updateAssigned": true,
    "ticket.resolveAssigned": true,
    "ticket.assign": false,
    "ticket.reassign": false,
    "ticket.unassign": false,
    "ticket.assignToSelf": false,
    "ticket.statusUpdate": true,
    "user.view": false,
    "user.manage": false,
    "role.manage": false,
    "activity.view": false,
    "activity.selfView": true,
    "auditLog.view": false,
    "knowledgeBase.view": true,
    "knowledgeBase.create": false,
    "knowledgeBase.edit": false,
    "knowledgeBase.delete": false,
  },
  "Support Agent": {
    "admin.dashboardView": false,
    "admin.monitor": false,
    "ticket.view": true,
    "ticket.viewAll": true,
    "ticket.viewAssigned": true,
    "ticket.updateAssigned": true,
    "ticket.resolveAssigned": true,
    "ticket.assign": false,
    "ticket.reassign": false,
    "ticket.unassign": false,
    "ticket.assignToSelf": false,
    "ticket.statusUpdate": true,
    "user.view": false,
    "user.manage": false,
    "role.manage": false,
    "activity.view": false,
    "activity.selfView": true,
    "auditLog.view": false,
    "knowledgeBase.view": true,
    "knowledgeBase.create": false,
    "knowledgeBase.edit": false,
    "knowledgeBase.delete": false,
  },
  "IT Manager": {
    "admin.dashboardView": false,
    "admin.monitor": false,
    "ticket.view": true,
    "ticket.viewAll": true,
    "ticket.assign": true,
    "ticket.reassign": true,
    "ticket.unassign": true,
    "ticket.assignToSelf": true,
    "ticket.statusUpdate": true,
    "user.view": true,
    "user.manage": false,
    "role.manage": false,
    "activity.view": false,
    "auditLog.view": false,
    "knowledgeBase.view": true,
    "knowledgeBase.create": false,
    "knowledgeBase.edit": false,
    "knowledgeBase.delete": false,
  },
  Employee: {
    "admin.dashboardView": false,
    "admin.monitor": false,
    "ticket.view": true,
    "ticket.create": true,
    "ticket.viewOwn": true,
    "ticket.viewAll": false,
    "ticket.assign": false,
    "ticket.reassign": false,
    "ticket.unassign": false,
    "ticket.assignToSelf": false,
    "ticket.statusUpdate": false,
    "user.view": false,
    "user.manage": false,
    "role.manage": false,
    "activity.view": false,
    "auditLog.view": false,
    "knowledgeBase.view": true,
    "knowledgeBase.create": false,
    "knowledgeBase.edit": false,
    "knowledgeBase.delete": false,
  },
};

/**
 * Check if a user or role has permission to perform an action.
 * @param {string|object} userOrRole - Either a role string (e.g. "Data Administrator") or user object with .role
 * @param {string} permission - The permission key to check (e.g. "ticket.assign")
 * @returns {boolean}
 */
export function can(userOrRole, permission) {
  if (!userOrRole || !permission) return false;
  const rawRole = typeof userOrRole === "string" ? userOrRole : (userOrRole.role || userOrRole.userRole || "Employee");
  const normalized = normalizeRole(rawRole);
  const perms = ROLE_PERMISSIONS[normalized] || ROLE_PERMISSIONS.Employee;
  return Boolean(perms[permission]);
}

export function getRolePermissions(userOrRole) {
  const rawRole = typeof userOrRole === "string" ? userOrRole : (userOrRole?.role || userOrRole?.userRole || "Employee");
  const normalized = normalizeRole(rawRole);
  return ROLE_PERMISSIONS[normalized] || ROLE_PERMISSIONS.Employee;
}
