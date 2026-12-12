
import { api } from './api';

export type GreenCorridorStatus =
  | 'requested'
  | 'active'
  | 'completed'
  | 'cancelled';

export type GreenCorridorVehicleType =
  | 'ambulance'
  | 'fire_brigade'
  | 'police'
  | 'other';

export interface GreenCorridor {
  _id: string;
  corridorId: string;
  vehicleType: GreenCorridorVehicleType;
  vehicleNumber: string;
  sourceJunctionId: string;
  destinationJunctionId: string;
  status: GreenCorridorStatus;
  priority: 'high' | 'critical';
  routeGeometry: unknown;
  estimatedDuration: number | null;
  actualDuration: number | null;
  requestedBy?: {
    _id?: string;
    name?: string;
    email?: string;
  } | null;
  activatedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGreenCorridorPayload {
  vehicleType: GreenCorridorVehicleType;
  vehicleNumber: string;
  sourceJunctionId: string;
  destinationJunctionId: string;
}

interface GreenCorridorListResponse {
  success: boolean;
  count: number;
  data: GreenCorridor[];
}

interface GreenCorridorResponse {
  success: boolean;
  message?: string;
  data: GreenCorridor;
}

export const greenCorridorService = {
  async list(params?: {
    status?: GreenCorridorStatus;
    vehicleType?: GreenCorridorVehicleType;
  }): Promise<GreenCorridor[]> {
    const response = await api.get<GreenCorridorListResponse>(
      '/green-corridors',
      { params }
    );
    return response.data.data;
  },

  async getById(id: string): Promise<GreenCorridor> {
    const response = await api.get<GreenCorridorResponse>(
      `/green-corridors/${id}`
    );
    return response.data.data;
  },

  async create(
    payload: CreateGreenCorridorPayload
  ): Promise<GreenCorridor> {
    const response = await api.post<GreenCorridorResponse>(
      '/green-corridors',
      payload
    );
    return response.data.data;
  },

  async updateStatus(
    id: string,
    status: Exclude<GreenCorridorStatus, 'requested'>
  ): Promise<GreenCorridor> {
    const response = await api.patch<GreenCorridorResponse>(
      `/green-corridors/${id}/status`,
      { status }
    );
    return response.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/green-corridors/${id}`);
  },
};
