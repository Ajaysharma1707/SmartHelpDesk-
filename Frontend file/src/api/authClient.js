import apiClient from './apiClient';

export const login = async (credentials) => {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
};

export const register = async (userData) => {
  const response = await apiClient.post('/auth/register', userData);
  return response.data;
};

export const signup = async (userData) => {
  const response = await apiClient.post('/auth/signup', userData);
  return response.data;
};

export const getPendingUsers = async () => {
  const response = await apiClient.get('/auth/pending-users');
  return response.data;
};

export const updateUserApproval = async (id, status) => {
  const response = await apiClient.patch(`/auth/users/${id}/approval`, { status });
  return response.data;
};

export const approveUser = async (id) => {
  return updateUserApproval(id, 'APPROVED');
};

export const rejectUser = async (id) => {
  return updateUserApproval(id, 'REJECTED');
};

export const getProfile = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await apiClient.put('/auth/me', profileData);
  return response.data;
};

export const logout = async () => {
  const response = await apiClient.post('/auth/logout');
  return response.data;
};


