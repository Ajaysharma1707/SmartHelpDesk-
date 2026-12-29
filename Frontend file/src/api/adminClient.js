import apiClient from './apiClient';

/**
 * Admin Management & Monitoring API Client
 */

export const getAdminDashboard = async () => {
  const response = await apiClient.get('/admin/dashboard');
  return response.data;
};

export const getDataAdministrators = async () => {
  const response = await apiClient.get('/admin/data-administrators');
  return response.data;
};

export const getDataAdministrator = async (id) => {
  const response = await apiClient.get(`/admin/data-administrators/${id}`);
  return response.data;
};

export const getDataAdministratorWorkload = async (id) => {
  const response = await apiClient.get(`/admin/data-administrators/${id}/workload`);
  return response.data;
};

export const getAdminActivity = async () => {
  const response = await apiClient.get('/admin/activity');
  return response.data;
};

export const getUnassignedTickets = async () => {
  const response = await apiClient.get('/admin/tickets/unassigned');
  return response.data;
};

export const adminAssignTicket = async (ticketId, assigneeId, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.post(`/admin/tickets/${id}/assign`, {
    assigneeId: Number(assigneeId),
    reason,
  });
  return response.data;
};

export const adminReassignTicket = async (ticketId, assigneeId, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.put(`/admin/tickets/${id}/assignee`, {
    assigneeId: Number(assigneeId),
    reason,
  });
  return response.data;
};

export const adminUnassignTicket = async (ticketId, reason = '') => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.delete(`/admin/tickets/${id}/assignee`, {
    data: { reason },
  });
  return response.data;
};

export const getTicketAssignmentHistory = async (ticketId) => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.get(`/tickets/${id}/assignment-history`);
  return response.data;
};

export const sendPresenceHeartbeat = async () => {
  try {
    const response = await apiClient.post('/tickets/presence/heartbeat');
    return response.data;
  } catch (err) {
    // Ignore heartbeat network glitches quietly
    return null;
  }
};
