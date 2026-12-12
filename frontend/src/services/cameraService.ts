
import {api} from './api';

export interface Camera {
  _id: string;
  cameraId: string;
  name: string;
  description?: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  junction?: {
    _id: string;
    junctionId: string;
    name: string;
    location?: {
      address: string;
      latitude: number;
      longitude: number;
    };
  } | null;
  streamUrl?: string;
  status: 'online' | 'offline' | 'maintenance';
  isActive: boolean;
  installedAt?: string | null;
  lastOnlineAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CameraPayload {
  cameraId: string;
  name: string;
  description?: string;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  junction?: string | null;
  streamUrl?: string;
  status?: Camera['status'];
  isActive?: boolean;
  installedAt?: string;
}

interface CameraListResponse {
  success: boolean;
  count: number;
  cameras: Camera[];
}

interface CameraResponse {
  success: boolean;
  message: string;
  camera: Camera;
}

export const cameraService = {
  async list(params?: {
    status?: Camera['status'];
    isActive?: boolean;
    junction?: string;
  }): Promise<Camera[]> {
    const response = await api.get<CameraListResponse>(
      '/cameras',
      { params }
    );

    return response.data.cameras;
  },

  async getById(id: string): Promise<Camera> {
    const response = await api.get<CameraResponse>(
      `/cameras/${id}`
    );

    return response.data.camera;
  },

  async create(payload: CameraPayload): Promise<Camera> {
    const response = await api.post<CameraResponse>(
      '/cameras',
      payload
    );

    return response.data.camera;
  },

  async update(
    id: string,
    payload: Partial<CameraPayload>
  ): Promise<Camera> {
    const response = await api.patch<CameraResponse>(
      `/cameras/${id}`,
      payload
    );

    return response.data.camera;
  },

  async updateStatus(
    id: string,
    status: Camera['status']
  ): Promise<Camera> {
    const response = await api.patch<CameraResponse>(
      `/cameras/${id}/status`,
      { status }
    );

    return response.data.camera;
  },

  async updateActiveStatus(
    id: string,
    isActive: boolean
  ): Promise<Camera> {
    const response = await api.patch<CameraResponse>(
      `/cameras/${id}/active`,
      { isActive }
    );

    return response.data.camera;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/cameras/${id}`);
  }
};
