
import { api } from './api';

export type EmergencyType =
  | 'medical'
  | 'fire'
  | 'accident'
  | 'crime'
  | 'traffic'
  | 'other';

export type EmergencyPriority =
  | 'low'
  | 'medium'
  | 'high'
  | 'critical';

export type EmergencyStatus =
  | 'pending'
  | 'acknowledged'
  | 'dispatched'
  | 'onScene'
  | 'resolved'
  | 'cancelled';

export interface EmergencyLocation {
  address: string;
  latitude: number;
  longitude: number;
}

export interface Emergency {
  _id: string;
  emergencyId: string;
  emergencyType: EmergencyType;
  title: string;
  description: string;
  priority: EmergencyPriority;
  location: EmergencyLocation;
  status: EmergencyStatus;
  reportedBy?: {
    _id: string;
    name: string;
    email?: string;
  };
  assignedOfficer?: {
    _id: string;
    name: string;
    email?: string;
  } | null;
  relatedIncident?: string | null;
  responseNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmergencyPayload {
  emergencyId: string;
  emergencyType: EmergencyType;
  title: string;
  description: string;
  priority?: EmergencyPriority;
  location: EmergencyLocation;
  relatedIncident?: string;
}

export const emergencyService = {
async list(): Promise<{ emergencies: Emergency[]; count?: number }> {
  const response = await api.get('/emergencies');
  return response.data;
},

  async getById(id: string): Promise<Emergency> {
    const response = await api.get(`/emergencies/${id}`);
    return response.data.emergency;
  },

  async create(payload: CreateEmergencyPayload) {
    const response = await api.post('/emergencies', payload);
    return response.data;
  },

async assign(id: string, officerId: string) {
  const response = await api.patch(`/emergencies/${id}/assign`, {
    officerId
  });
  return response.data;
},

  async updateStatus(id: string, status: EmergencyStatus) {
    const response = await api.patch(`/emergencies/${id}/status`, {
      status
    });
    return response.data;
  },

  async updateNotes(id: string, responseNotes: string) {
    const response = await api.patch(`/emergencies/${id}/notes`, {
      responseNotes
    });
    return response.data;
  }
};
