
import {api} from './api';

export interface RouteJunction {
  junctionId: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface RouteTrafficDetail {
  junctionId: string;
  junctionName: string;
  congestionLevel: 'low' | 'medium' | 'high' | 'unknown';
  averageSpeed: number | null;
}

export interface RouteClosureWarning {
  roadName: string;
  reason: string;
  startLocation: string;
  endLocation: string;
}

export interface OptimizedRoute {
  routeId: number;
  distanceMeters: number;
  distanceKm: number;
  durationSeconds: number;
  durationMinutes: number;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][];
  };
  legs: unknown[];
  optimizationScore: number;
  isBlocked: boolean;
  closureWarnings: RouteClosureWarning[];
  trafficDetails: RouteTrafficDetail[];
  nearbyJunctionCount: number;
}

export interface RouteOptimizationResult {
  source: RouteJunction;
  destination: RouteJunction;
  totalRoutes: number;
  optimization: {
    routesEvaluated: number;
    blockedRoutes: number;
    bestRoute: OptimizedRoute | null;
    alternativeRoutes: OptimizedRoute[];
    message: string;
  };
}

interface OptimizeRouteResponse {
  success: boolean;
  message: string;
  data: RouteOptimizationResult;
}

export interface OptimizeRoutePayload {
  sourceJunctionId: string;
  destinationJunctionId: string;
}

export const routeOptimizationService = {
  async optimize(
    payload: OptimizeRoutePayload
  ): Promise<RouteOptimizationResult> {
    const response = await api.post<OptimizeRouteResponse>(
      '/routes/optimize',
      payload
    );

    return response.data.data;
  },
};
