
import { api } from "./api";

export type InvestigationStatus =
  | "pending"
  | "investigating"
  | "completed";

export type AccidentType =
  | "collision"
  | "hitAndRun"
  | "pedestrian"
  | "vehicleOverturn"
  | "fire"
  | "other";

export interface AccidentIncident {
  _id: string;
  title: string;
  description: string;
  incidentType: string;
  severity: "low" | "medium" | "high" | "critical";
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
  status: string;
  createdAt: string;
}

export interface Accident {
  _id: string;
  incident: AccidentIncident;
  accidentType: AccidentType;
  vehiclesInvolved: number;
  injuries: number;
  fatalities: number;
  investigationStatus: InvestigationStatus;
  investigationNotes: string;
  accidentDate: string;
  reportedBy?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  investigatedBy?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

interface AccidentListResponse {
  success: boolean;
  count: number;
  accidents: Accident[];
}

interface AccidentResponse {
  success: boolean;
  message: string;
  accident: Accident;
}

export interface UpdateInvestigationPayload {
  investigationStatus?: InvestigationStatus;
  investigationNotes?: string;
}
export interface CreateAccidentPayload {
  incident: string;
  accidentType: AccidentType;
  vehiclesInvolved?: number;
  injuries?: number;
  fatalities?: number;
  accidentDate?: string;
}


export const accidentService = {
  getAll: async (): Promise<Accident[]> => {
    const response = await api.get<AccidentListResponse>("/accidents");
    return response.data.accidents;
  },
  create: async (
  payload: CreateAccidentPayload
): Promise<Accident> => {
  const response = await api.post<AccidentResponse>(
    "/accidents",
    payload
  );

  return response.data.accident;
},

  getById: async (id: string): Promise<Accident> => {
    const response = await api.get<AccidentResponse>(
      `/accidents/${id}`
    );
    return response.data.accident;
  },

  updateInvestigation: async (
    id: string,
    payload: UpdateInvestigationPayload
  ): Promise<Accident> => {
    const response = await api.patch<AccidentResponse>(
      `/accidents/${id}/investigation`,
      payload
    );
    return response.data.accident;
  },
};
