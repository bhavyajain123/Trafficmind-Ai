
import { api, isDemoMode } from './api';

export const trafficService = {
  async list() {
    if (isDemoMode) return [];

    const response = await api.get('/traffic');
    return response.data;
  },

  async listByJunction(junctionId: string) {
    if (isDemoMode) return [];

    const response = await api.get('/traffic', {
      params: { junction: junctionId }
    });

    return response.data.trafficRecords ?? [];
  },

  async create(payload: unknown) {
    if (isDemoMode) return { demo: true, payload };

    const response = await api.post('/traffic', payload);
    return response.data;
  }
};
