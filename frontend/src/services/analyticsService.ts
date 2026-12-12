
import {api} from './api';

export interface DateRangeParams {
  startDate?: string;
  endDate?: string;
}

export interface AnalyticsOverview {
  totalIncidents: number;
  totalTrafficRecords: number;
  totalEmergencies: number;
  totalAccidents: number;
  resolvedIncidents: number;
  activeEmergencies: number;
  totalInjuries: number;
  totalFatalities: number;
}

export interface AnalyticsGroup {
  _id: string;
  count: number;
}

export interface TrafficAnalytics {
  density: AnalyticsGroup[];
  congestion: AnalyticsGroup[];
  sources: AnalyticsGroup[];
  summary: {
    totalRecords: number;
    totalVehicles: number;
    averageVehicles: number;
    averageSpeed: number;
  };
}

export interface JunctionAnalytics {
  junctionId: string;
  junctionName: string;
  totalRecords: number;
  totalVehicles: number;
  averageVehicles: number;
  averageSpeed: number;
  lowCongestion: number;
  mediumCongestion: number;
  highCongestion: number;
}

export interface AnalyticsTrends {
  incidents: AnalyticsGroup[];
  traffic: AnalyticsGroup[];
  emergencies: AnalyticsGroup[];
  accidents: AnalyticsGroup[];
}

export const analyticsService = {
  async getOverview(params?: DateRangeParams) {
    const response = await api.get<{ success: boolean; data: AnalyticsOverview }>(
      '/analytics/overview',
      { params }
    );
    return response.data.data;
  },

  async getIncidents(params?: DateRangeParams) {
    const response = await api.get('/analytics/incidents', { params });
    return response.data.data;
  },

  async getTraffic(params?: DateRangeParams) {
    const response = await api.get<{ success: boolean; data: TrafficAnalytics }>(
      '/analytics/traffic',
      { params }
    );
    return response.data.data;
  },

  async getEmergencies(params?: DateRangeParams) {
    const response = await api.get('/analytics/emergencies', { params });
    return response.data.data;
  },

  async getAccidents(params?: DateRangeParams) {
    const response = await api.get('/analytics/accidents', { params });
    return response.data.data;
  },


async getJunctions(params?: DateRangeParams) {
  const response = await api.get<{
    success: boolean;
    message: string;
    data: JunctionAnalytics[];
  }>('/analytics/junctions', { params });

  return response.data.data;
},


  async getTrends(params?: DateRangeParams) {
    const response = await api.get<{ success: boolean; data: AnalyticsTrends }>(
      '/analytics/trends',
      { params }
    );
    return response.data.data;
  }
};
