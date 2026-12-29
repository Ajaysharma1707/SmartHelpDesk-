import apiClient from './apiClient';

export const getArticles = async () => {
  const response = await apiClient.get('/articles');
  return response.data;
};

export const getArticleById = async (id) => {
  const response = await apiClient.get(`/articles/${id}`);
  return response.data;
};

export const getArticlesByCategory = async (category) => {
  const response = await apiClient.get(`/articles/category/${category}`);
  return response.data;
};

export const createArticle = async (articleData) => {
  const response = await apiClient.post('/articles', articleData);
  return response.data;
};

export const updateArticle = async (id, articleData) => {
  const response = await apiClient.put(`/articles/${id}`, articleData);
  return response.data;
};

export const saveArticleDraft = async (id, draftData) => {
  const response = await apiClient.post(`/articles/${id}/draft`, draftData);
  return response.data;
};

export const publishArticleDraft = async (id, publishData) => {
  const response = await apiClient.post(`/articles/${id}/publish`, publishData);
  return response.data;
};

export const getArticleVersions = async (id) => {
  const response = await apiClient.get(`/articles/${id}/versions`);
  return response.data;
};

export const getArticleVersion = async (id, versionId) => {
  const response = await apiClient.get(`/articles/${id}/versions/${versionId}`);
  return response.data;
};

export const restoreArticleVersion = async (id, versionId) => {
  const response = await apiClient.post(`/articles/${id}/versions/${versionId}/restore`);
  return response.data;
};

export const deleteArticle = async (id) => {
  const response = await apiClient.delete(`/articles/${id}`);
  return response.data;
};
