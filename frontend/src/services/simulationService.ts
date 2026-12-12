
import { api } from './api';

export type SimulationScenario =
  | 'normal_traffic'
  | 'heavy_traffic'
  | 'peak_hour'
  | 'signal_optimization'
  | 'emergency_scenario';

export type TrafficDensity = 'low' | 'medium' | 'high';

export type SimulationStatus =
  | 'draft'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface SimulationInput {
  vehicleCount: number;
  trafficDensity: TrafficDensity;
  averageSpeed?: number;
  simulationDuration: number;
  signalTiming: {
    greenTime: number;
    yellowTime?: number;
    redTime: number;
  };
}

export interface SimulationPayload {
  name: string;
  description?: string;
  junctionId: string;
  scenario: SimulationScenario;
  input: SimulationInput;
}

export interface SimulationResultsData {
  estimatedAverageSpeed: number | null;
  estimatedWaitingTime: number | null;
  estimatedCongestionLevel: TrafficDensity | null;
  estimatedVehiclesProcessed: number | null;
  performanceScore: number | null;
}

export interface SimulationCreator {
  _id: string;
  name: string;
  email: string;
}

export interface TrafficSimulation {
  _id: string;
  simulationId: string;
  name: string;
  description: string;
  junctionId: string;
  scenario: SimulationScenario;
  input: SimulationInput;
  status: SimulationStatus;
  results: SimulationResultsData;
  startedAt?: string | null;
  completedAt?: string | null;
  createdBy?: SimulationCreator | null;
  createdAt: string;
  updatedAt: string;
}

interface SimulationListResponse {
  success: boolean;
  count: number;
  data: TrafficSimulation[];
}

interface SimulationResponse {
  success: boolean;
  message?: string;
  data: TrafficSimulation;
}

interface SimulationFilters {
  status?: SimulationStatus;
  junctionId?: string;
  scenario?: SimulationScenario;
}

export const simulationService = {
  async list(filters: SimulationFilters = {}): Promise<TrafficSimulation[]> {
    const response = await api.get<SimulationListResponse>(
      '/simulations',
      { params: filters }
    );

    return response.data.data;
  },

  async getById(id: string): Promise<TrafficSimulation> {
    const response = await api.get<SimulationResponse>(
      `/simulations/${id}`
    );

    return response.data.data;
  },

  async create(payload: SimulationPayload): Promise<TrafficSimulation> {
    const response = await api.post<SimulationResponse>(
      '/simulations',
      payload
    );

    return response.data.data;
  },

  async run(id: string): Promise<TrafficSimulation> {
    const response = await api.post<SimulationResponse>(
      `/simulations/${id}/run`
    );

    return response.data.data;
  },

  async cancel(id: string): Promise<TrafficSimulation> {
    const response = await api.patch<SimulationResponse>(
      `/simulations/${id}/status`,
      { status: 'cancelled' }
    );

    return response.data.data;
  },
};
