
import {api} from './api';

export type VehicleType =
  | 'car'
  | 'bike'
  | 'bus'
  | 'truck'
  | 'auto'
  | 'ambulance'
  | 'other';

export interface RegisteredBy {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'trafficOfficer' | 'citizen';
}

export interface Vehicle {
  _id: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  ownerName: string;
  ownerPhone?: string;
  brand?: string;
  model?: string;
  color?: string;
  registrationState?: string;
  isActive: boolean;
  registeredBy?: RegisteredBy;
  createdAt: string;
  updatedAt: string;
}

export interface VehiclePayload {
  registrationNumber: string;
  vehicleType: VehicleType;
  ownerName: string;
  ownerPhone?: string;
  brand?: string;
  model?: string;
  color?: string;
  registrationState?: string;
}

interface VehicleListResponse {
  success: boolean;
  count: number;
  vehicles: Vehicle[];
}

interface VehicleResponse {
  success: boolean;
  message: string;
  vehicle: Vehicle;
}

export const vehicleService = {
  async list(filters?: {
    vehicleType?: VehicleType;
    isActive?: boolean;
    registrationNumber?: string;
  }): Promise<Vehicle[]> {
    const response = await api.get<VehicleListResponse>(
      '/vehicles',
      { params: filters }
    );

    return response.data.vehicles;
  },

  async getById(id: string): Promise<Vehicle> {
    const response = await api.get<VehicleResponse>(
      `/vehicles/${id}`
    );

    return response.data.vehicle;
  },

  async create(payload: VehiclePayload): Promise<Vehicle> {
    const response = await api.post<VehicleResponse>(
      '/vehicles',
      payload
    );

    return response.data.vehicle;
  },

  async update(
    id: string,
    payload: Partial<VehiclePayload>
  ): Promise<Vehicle> {
    const response = await api.patch<VehicleResponse>(
      `/vehicles/${id}`,
      payload
    );

    return response.data.vehicle;
  },

  async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<Vehicle> {
    const response = await api.patch<VehicleResponse>(
      `/vehicles/${id}/status`,
      { isActive }
    );

    return response.data.vehicle;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/vehicles/${id}`);
  },
};
