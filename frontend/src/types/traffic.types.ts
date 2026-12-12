export type Density = 'low' | 'moderate' | 'high' | 'critical';
export interface LaneTraffic { id: string; name: string; vehicles: number; density: Density; avgSpeed: number; queueLength: number; }
export interface Junction { id: string; name: string; area: string; status: 'online' | 'offline' | 'warning'; lanes: LaneTraffic[]; lat: number; lng: number; }
export interface TrafficSnapshot { timestamp: string; totalVehicles: number; avgSpeed: number; congestionIndex: number; activeJunctions: number; }
export interface VehicleDetection { id: string; type: 'car'|'bus'|'truck'|'motorcycle'|'emergency'|'auto'; confidence: number; lane: string; timestamp: string; }
export interface MetricPoint {
  time: string;
  vehicles: number;
  waiting: number;
}