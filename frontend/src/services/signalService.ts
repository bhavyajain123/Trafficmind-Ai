import { api, isDemoMode } from './api';
export const signalService = {
  async list() {
    if (isDemoMode) return [];
    const response = await api.get('/signals');
    return response.data;
  },
  async create(payload: unknown) {
    if (isDemoMode) return { demo: true, payload };
    const response = await api.post('/signals', payload);
    return response.data;
  }
};
