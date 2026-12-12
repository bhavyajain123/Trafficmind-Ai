
import { api } from './api';

export type ClosureReason =
  | 'construction'
  | 'accident'
  | 'maintenance'
  | 'public_event'
  | 'emergency'
  | 'other';

export type ClosureType = 'full' | 'partial';

export type RoadClosureStatus =
  | 'scheduled'
  | 'active'
  | 'completed'
  | 'cancelled';

export interface ClosureJunction {
  _id: string;
  junctionId: string;
  name: string;
  location?: {
    address?: string;
  };
}

export interface ClosureCreator {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'trafficOfficer' | 'citizen';
}

export interface RoadClosure {
  _id: string;
  roadName: string;
  description: string;
  reason: ClosureReason;
  closureType: ClosureType;
  affectedJunctions: ClosureJunction[];
  startLocation: string;
  endLocation: string;
  diversionRoute: string;
  startTime: string;
  expectedEndTime: string;
  actualEndTime?: string | null;
  status: RoadClosureStatus;
  createdBy?: ClosureCreator;
  createdAt: string;
  updatedAt: string;
}

export interface RoadClosurePayload {
  roadName: string;
  description: string;
  reason: ClosureReason;
  closureType: ClosureType;
  affectedJunctions: string[];
  startLocation: string;
  endLocation: string;
  diversionRoute: string;
  startTime: string;
  expectedEndTime: string;
}

interface RoadClosureListResponse {
  success: boolean;
  count: number;
  roadClosures: RoadClosure[];
}

interface RoadClosureResponse {
  success: boolean;
  message: string;
  roadClosure: RoadClosure;
}

export const roadClosureService = {
  async list(filters?: {
    status?: RoadClosureStatus;
    reason?: ClosureReason;
    closureType?: ClosureType;
    junction?: string;
  }): Promise<RoadClosure[]> {
    const response = await api.get<RoadClosureListResponse>(
      '/road-closures',
      { params: filters }
    );

    return response.data.roadClosures;
  },

  async listActive(): Promise<RoadClosure[]> {
    const response = await api.get<RoadClosureListResponse>(
      '/road-closures/active'
    );

    return response.data.roadClosures;
  },

  async getById(id: string): Promise<RoadClosure> {
    const response = await api.get<RoadClosureResponse>(
      `/road-closures/${id}`
    );

    return response.data.roadClosure;
  },

  async create(payload: RoadClosurePayload): Promise<RoadClosure> {
    const response = await api.post<RoadClosureResponse>(
      '/road-closures',
      payload
    );

    return response.data.roadClosure;
  },

  async update(
    id: string,
    payload: Partial<RoadClosurePayload>
  ): Promise<RoadClosure> {
    const response = await api.patch<RoadClosureResponse>(
      `/road-closures/${id}`,
      payload
    );

    return response.data.roadClosure;
  },

  async updateStatus(
    id: string,
    status: RoadClosureStatus
  ): Promise<RoadClosure> {
    const response = await api.patch<RoadClosureResponse>(
      `/road-closures/${id}/status`,
      { status }
    );

    return response.data.roadClosure;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/road-closures/${id}`);
  }
};
