
import {api} from './api';

export interface Junction {
  _id: string;
  junctionId: string;
  name: string;
  description?: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  roadsConnected: number;
  signalStatus: 'working' | 'faulty' | 'manual' | 'notInstalled';
  status: 'active' | 'inactive' | 'maintenance';
  isActive: boolean;
  installedAt: string;
  createdAt: string;
  updatedAt: string;
}

interface JunctionListResponse {
  success: boolean;
  count: number;
  junctions: Junction[];
}

interface JunctionResponse {
  success: boolean;
  message: string;
  junction: Junction;
}

export interface JunctionPayload {
  junctionId: string;
  name: string;
  description?: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  roadsConnected?: number;
  signalStatus?: Junction['signalStatus'];
  status?: Junction['status'];
  isActive?: boolean;
  installedAt?: string;
}

export const junctionService = {
  async list(params?: {
    status?: Junction['status'];
    isActive?: boolean;
  }): Promise<Junction[]> {
    const response = await api.get<JunctionListResponse>(
      '/junctions',
      { params }
    );

    return response.data.junctions;
  },

  async getById(id: string): Promise<Junction> {
    const response = await api.get<JunctionResponse>(
      `/junctions/${id}`
    );

    return response.data.junction;
  },

  async create(payload: JunctionPayload): Promise<Junction> {
    const response = await api.post<JunctionResponse>(
      '/junctions',
      payload
    );

    return response.data.junction;
  },

  async update(
    id: string,
    payload: Partial<JunctionPayload>
  ): Promise<Junction> {
    const response = await api.patch<JunctionResponse>(
      `/junctions/${id}`,
      payload
    );

    return response.data.junction;
  },

  async updateStatus(
    id: string,
    status: Junction['status']
  ): Promise<Junction> {
    const response = await api.patch<JunctionResponse>(
      `/junctions/${id}/status`,
      { status }
    );

    return response.data.junction;
  },

  async updateSignalStatus(
    id: string,
    signalStatus: Junction['signalStatus']
  ): Promise<Junction> {
    const response = await api.patch<JunctionResponse>(
      `/junctions/${id}/signal-status`,
      { signalStatus }
    );

    return response.data.junction;
  },

  async updateActiveStatus(
    id: string,
    isActive: boolean
  ): Promise<Junction> {
    const response = await api.patch<JunctionResponse>(
      `/junctions/${id}/active`,
      { isActive }
    );

    return response.data.junction;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/junctions/${id}`);
  }
};
