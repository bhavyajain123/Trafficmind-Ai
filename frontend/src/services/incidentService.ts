
import {api} from "./api";

export type IncidentType =
  | "accident"
  | "trafficJam"
  | "roadBlockage"
  | "signalFailure"
  | "roadDamage"
  | "other";

export type IncidentSeverity =
  | "low"
  | "medium"
  | "high"
  | "critical";

export type IncidentStatus =
  | "reported"
  | "verified"
  | "assigned"
  | "inProgress"
  | "resolved"
  | "rejected";

export interface IncidentUser {
  _id: string;
  name: string;
  email: string;
}

export interface Incident {
  _id: string;
  title: string;
  description: string;
  incidentType: IncidentType;
  severity: IncidentSeverity;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  imageUrl?: string | null;
  status: IncidentStatus;
  reportedBy: IncidentUser;
  assignedOfficer?: IncidentUser | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface IncidentListResponse {
  success: boolean;
  count: number;
  incidents: Incident[];
}

interface IncidentResponse {
  success: boolean;
  message: string;
  incident: Incident;
}

export const incidentService = {
  async list(): Promise<Incident[]> {
    const response = await api.get<IncidentListResponse>("/incidents");
    return response.data.incidents;
  },

  async getById(id: string): Promise<Incident> {
    const response = await api.get<IncidentResponse>(`/incidents/${id}`);
    return response.data.incident;
  },
  async create(payload: {
  title: string;
  description: string;
  incidentType: IncidentType;
  severity?: IncidentSeverity;
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  imageUrl?: string | null;
}): Promise<Incident> {
  const response = await api.post<IncidentResponse>(
    "/incidents",
    payload
  );

  return response.data.incident;
},

  async updateStatus(
    id: string,
    status: IncidentStatus
  ): Promise<Incident> {
    const response = await api.patch<IncidentResponse>(
      `/incidents/${id}/status`,
      { status }
    );
    return response.data.incident;
  },

  async assignOfficer(
    id: string,
    officerId: string
  ): Promise<Incident> {
    const response = await api.patch<IncidentResponse>(
      `/incidents/${id}/assign`,
      { officerId }
    );
    return response.data.incident;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/incidents/${id}`);
  },
};
