import { api } from './api';

export type PredictionLevel = 'low' | 'medium' | 'high';

export interface PredictionJunction {
  _id: string;
  name: string;
  location?: {
    address?: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface Prediction {
  predictedVehicleCount?: number | null;
forecastStatus?: 'not_requested' | 'success' | 'failed';
forecastError?: string;
forecastedAt?: string | null;
occupancy?: number | null;
  _id: string;
  junction: PredictionJunction | null;
  vehicleCount: number;
  averageSpeed: number;
  trafficDensity: PredictionLevel;
  congestionLevel: PredictionLevel;
  predictedTraffic: PredictionLevel;
  predictionTime: string;
  modelVersion?: string;
  source?: 'ml' | 'manual';
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PredictionPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PredictionListResponse {
  success: boolean;
  message: string;
  data: {
    predictions: Prediction[];
    pagination: PredictionPagination;
  };
}

interface SinglePredictionResponse {
  success: boolean;
  message: string;
  data: {
    prediction: Prediction;
  };
}

export const predictionService = {
  async list(params?: {
    junction?: string;
    congestionLevel?: PredictionLevel;
    predictedTraffic?: PredictionLevel;
    page?: number;
    limit?: number;
  }) {
    const response = await api.get<PredictionListResponse>(
      '/predictions',
      { params }
    );

    return response.data.data;
  },

  async getById(id: string) {
    const response = await api.get<SinglePredictionResponse>(
      `/predictions/${id}`
    );

    return response.data.data.prediction;
  },

  async getByJunction(
    junctionId: string,
    params?: { page?: number; limit?: number }
  ) {
    const response = await api.get<PredictionListResponse>(
      `/predictions/junction/${junctionId}`,
      { params }
    );

    return response.data.data;
  }
};
