import apiClient from './apiClient';

export const getTickets = async (params = {}) => {
  const queryParams = {};
  if (params && params.status && params.status !== "All") queryParams.status = params.status;
  if (params && params.priority && params.priority !== "All") queryParams.priority = params.priority;
  if (params && params.search && params.search.trim()) queryParams.search = params.search.trim();
  const response = await apiClient.get('/tickets', { params: queryParams });
  return response.data;
};

export const getTicketById = async (id) => {
  const response = await apiClient.get(`/tickets/${id}`);
  return response.data;
};

export const getTicketsByUser = async (employee) => {
  const response = await apiClient.get(`/tickets/user/${employee}`);
  return response.data;
};

export const createTicket = async (ticketData) => {
  const response = await apiClient.post('/tickets', ticketData);
  return response.data;
};

export const updateTicket = async (id, ticketData) => {
  const response = await apiClient.put(`/tickets/${id}`, ticketData);
  return response.data;
};

export const updateTicketStatus = async (id, status) => {
  const response = await apiClient.put(`/tickets/${id}/status`, { status });
  return response.data;
};

export const deleteTicket = async (id) => {
  const response = await apiClient.delete(`/tickets/${id}`);
  return response.data;
};

export const getTicketStats = async () => {
  const response = await apiClient.get('/tickets/stats');
  return response.data;
};

/**
 * Upload a single photo attachment to a ticket.
 * @param {string|number} ticketId - numeric ticket ID (not TKT- prefixed)
 * @param {File} file - the image File object
 * @param {function} onUploadProgress - optional progress callback (event) => void
 */
export const uploadAttachment = async (ticketId, file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post(`/tickets/${ticketId}/attachments`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
    timeout: 30000,
  });
  return response.data;
};

/**
 * Get attachment metadata list for a ticket.
 */
export const getAttachments = async (ticketId) => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.get(`/tickets/${id}/attachments`);
  return response.data;
};

/**
 * Send ticket data to AI summarization endpoint.
 * @param {object} ticketData
 * @returns {Promise<{summary: string}>}
 */
export const summarizeTicket = async (ticketData) => {
  const response = await apiClient.post('/summarize', { ticket: ticketData });
  return response.data;
};

/**
 * Patch ticket fields (e.g. summary).
 * @param {string|number} ticketId
 * @param {object} patchData
 */
export const patchTicket = async (ticketId, patchData) => {
  const id = String(ticketId).replace(/^TKT-/i, '');
  const response = await apiClient.patch(`/tickets/${id}`, patchData);
  return response.data;
};

