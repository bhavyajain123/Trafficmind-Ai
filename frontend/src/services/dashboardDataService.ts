
import {api} from './api';

interface TrafficRecord {
  _id: string;
  junction: {
    _id: string;
    junctionId: string;
    name: string;
  } | null;
  vehicleCount: number;
  averageSpeed: number;
  congestionLevel: 'low' | 'medium' | 'high';
  predictionTime: string;
}

interface JunctionRecord {
  _id: string;
  junctionId: string;
  name: string;
  status: 'active' | 'inactive' | 'maintenance';
  isActive: boolean;
  signalStatus: 'working' | 'faulty' | 'manual' | 'notInstalled';
  location: {
    address: string;
    latitude: number;
    longitude: number;
  };
}

interface TrafficResponse {
  success: boolean;
  trafficRecords: TrafficRecord[];
}

interface JunctionResponse {
  success: boolean;
  junctions: JunctionRecord[];
}

export interface DashboardMetrics {
  vehiclesDetected: number;
  averageSpeed: number;
  activeJunctions: number;
  totalJunctions: number;
  highCongestionJunctions: number;
}
export interface DashboardDateRangeParams {
  startDate?: string;
  endDate?: string;
}

export interface JunctionCongestion {
  name: string;
  low: number;
  medium: number;
  high: number;
}
export interface TrafficVolumePoint {
  time: string;
  vehicles: number;
}

export const dashboardDataService = {
  async getMetrics(): Promise<DashboardMetrics> {
    const [trafficResponse, junctionResponse] = await Promise.all([
      api.get<TrafficResponse>('/traffic'),
      api.get<JunctionResponse>('/junctions'),
    ]);

    const trafficRecords = trafficResponse.data.trafficRecords ?? [];
    const junctions = junctionResponse.data.junctions ?? [];

   
    const latestByJunction = new Map<string, TrafficRecord>();

    for (const record of trafficRecords) {
      const junctionId = record.junction?._id;

      if (junctionId && !latestByJunction.has(junctionId)) {
        latestByJunction.set(junctionId, record);
      }
    }

    const latestRecords = Array.from(latestByJunction.values());

    const vehiclesDetected = latestRecords.reduce(
      (total, record) => total + record.vehicleCount,
      0
    );

    const totalVehicles = latestRecords.reduce(
      (total, record) => total + record.vehicleCount,
      0
    );

    const averageSpeed =
      totalVehicles > 0
        ? latestRecords.reduce(
            (total, record) =>
              total + record.averageSpeed * record.vehicleCount,
            0
          ) / totalVehicles
        : 0;

    return {
      vehiclesDetected,
      averageSpeed: Number(averageSpeed.toFixed(1)),
      activeJunctions: junctions.filter(
        (junction) => junction.isActive && junction.status === 'active'
      ).length,
      totalJunctions: junctions.length,
      highCongestionJunctions: latestRecords.filter(
        (record) => record.congestionLevel === 'high'
      ).length,
    };
  },
async getCongestionData(
  params: DashboardDateRangeParams = {}
): Promise<JunctionCongestion[]> {
  const response = await api.get<TrafficResponse>('/traffic', { params });

  const trafficRecords = response.data.trafficRecords ?? [];
  const latestByJunction = new Map<string, TrafficRecord>();

  
  for (const record of trafficRecords) {
    const junctionId = record.junction?._id;

    if (junctionId && !latestByJunction.has(junctionId)) {
      latestByJunction.set(junctionId, record);
    }
  }

  return Array.from(latestByJunction.values()).map((record) => ({
    name: record.junction?.name ?? 'Unknown',
    low: record.congestionLevel === 'low' ? 1 : 0,
    medium: record.congestionLevel === 'medium' ? 1 : 0,
    high: record.congestionLevel === 'high' ? 1 : 0,
  }));
},
async getTrafficVolumeData(
  params: DashboardDateRangeParams = {}
): Promise<TrafficVolumePoint[]> {
  const response = await api.get<TrafficResponse>('/traffic', { params });
  const records = response.data.trafficRecords ?? [];

 
  const hourlyRecords = new Map<string, Map<string, TrafficRecord>>();

  for (const record of records) {
    if (!record.junction?._id || !record.predictionTime) continue;

    const date = new Date(record.predictionTime);

    if (Number.isNaN(date.getTime())) continue;

    date.setMinutes(0, 0, 0);

    const hourKey = date.toISOString();
    const junctionId = record.junction._id;

    if (!hourlyRecords.has(hourKey)) {
      hourlyRecords.set(hourKey, new Map());
    }

    const junctionRecords = hourlyRecords.get(hourKey)!;

    if (!junctionRecords.has(junctionId)) {
      junctionRecords.set(junctionId, record);
    }
  }

  return Array.from(hourlyRecords.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([hour, junctionRecords]) => ({
      time: new Date(hour).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      vehicles: Array.from(junctionRecords.values()).reduce(
        (total, record) => total + record.vehicleCount,
        0
      ),
    }));
},
async getJunctionSummary() {
  const [junctionResponse, trafficResponse] = await Promise.all([
    api.get<JunctionResponse>('/junctions'),
    api.get<TrafficResponse>('/traffic'),
    
    
  ]);

  const junctions = junctionResponse.data.junctions ?? [];
  const trafficRecords = trafficResponse.data.trafficRecords ?? [];

  const latestByJunction = new Map<string, TrafficRecord>();

  for (const record of trafficRecords) {
    const junctionId = record.junction?._id;

    if (junctionId && !latestByJunction.has(junctionId)) {
      latestByJunction.set(junctionId, record);
    }
  }

  return junctions.map((junction) => {
    const traffic = latestByJunction.get(junction._id);

    return {
      id: junction.junctionId,
      name: junction.name,
      vehicles: traffic?.vehicleCount ?? 0,
      latitude: junction.location?.latitude,
longitude: junction.location?.longitude,
    status: (
  junction.status === 'active' && junction.isActive
    ? 'online'
    : junction.status === 'maintenance' || junction.signalStatus === 'faulty'
      ? 'warning'
      : 'offline'
) as 'online' | 'warning' | 'offline',
    };
  });
},
};
