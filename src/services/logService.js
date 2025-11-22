import api from './api';

export const logService = {
  getAll: async (page = 1, limit = 50) => {
    const response = await api.get('/logs', {
      params: { page, limit }
    });
    return response.data;
  }
};