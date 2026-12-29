import apiClient from './apiClient';

// ── Ticket Assignment ─────────────────────────────────────────────────────────

export const assignTicket = async (ticketId, assignee, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.post(`/tickets/${id}/assign`, { assignee, reason });
  return response.data;
};

export const reassignTicket = async (ticketId, assignee, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.put(`/tickets/${id}/assignee`, { assignee, reason });
  return response.data;
};

export const unassignTicket = async (ticketId, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.delete(`/tickets/${id}/assignee`, { data: { reason } });
  return response.data;
};

// ── Admin Ticket Assignment (role-validated, by user ID) ─────────────────────

/**
 * Admin-only assignment: sends assigneeId (numeric) + assigneeRole for server-side role validation.
 * Uses POST /api/tickets/{id}/assign with { assigneeId, assigneeRole, reason }
 */
export const adminAssignTicket = async (ticketId, assigneeId, assigneeRole, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.post(`/tickets/${id}/assign`, {
    assigneeId: Number(assigneeId),
    assigneeRole,
    reason,
  });
  return response.data;
};

/**
 * Admin-only reassignment: sends assigneeId (numeric) + assigneeRole for server-side role validation.
 * Uses PUT /api/tickets/{id}/assignee with { assigneeId, assigneeRole, reason }
 */
export const adminReassignTicket = async (ticketId, assigneeId, assigneeRole, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.put(`/tickets/${id}/assignee`, {
    assigneeId: Number(assigneeId),
    assigneeRole,
    reason,
  });
  return response.data;
};

// ── Role & User Management ───────────────────────────────────────────────────

export const changeUserRole = async (userId, role, reason = '') => {
  const response = await apiClient.post(`/auth/users/${userId}/role`, { role, reason });
  return response.data;
};

export const changeUserStatus = async (userId, status, reason = '') => {
  const response = await apiClient.post(`/auth/users/${userId}/status`, { status, reason });
  return response.data;
};

// ── Permission Management ─────────────────────────────────────────────────────

export const getUserPermissions = async (userId) => {
  const response = await apiClient.get(`/users/${userId}/permissions`);
  return response.data;
};

export const grantPermission = async (userId, permission) => {
  const response = await apiClient.post(`/users/${userId}/permissions`, { permission });
  return response.data;
};

export const revokePermission = async (userId, permissionName) => {
  const response = await apiClient.delete(`/users/${userId}/permissions/${permissionName}`);
  return response.data;
};

// ── Audit Logs ────────────────────────────────────────────────────────────────

export const getAuditLogs = async ({ actor, action, entityType, entityId } = {}) => {
  const params = {};
  if (actor) params.actor = actor;
  if (action) params.action = action;
  if (entityType) params.entityType = entityType;
  if (entityId) params.entityId = entityId;
  const response = await apiClient.get('/audit-logs', { params });
  return response.data;
};
