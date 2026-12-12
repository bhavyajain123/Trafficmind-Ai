
import { api } from './api';

export interface VehicleDetection {
  class_id?: number;
  vehicle_type: string;
  confidence: number;
  bbox: number[];
}

export interface TrackedVehicle extends VehicleDetection {
  track_id: number;
}

export interface TrackingResult {
  success: boolean;
  tracking_engine: string;
  total_detections: number;
  total_tracked: number;
  tracked_detections: TrackedVehicle[];
}

export interface DensityResult {
  success?: boolean;
  vehicle_count: number;
  occupancy: {
    weighted_vehicle_units: number;
    capacity_units: number;
    occupancy_percent: number;
  };
  queue: {
    vehicle_count: number;
    estimated_queue_pixels: number;
    estimated_queue_vehicles: number;
  };
  congestion_level: string;
  recommendation: string;
}

interface DetectionResponse {
  success: boolean;
  message: string;
  result: {
    success?: boolean;
    detections: VehicleDetection[];
    [key: string]: unknown;
  };
}
export interface PedestrianDetection {
  class_id?: number;
  confidence: number;
  bbox: number[];
  [key: string]: unknown;
}

export interface PedestrianDetectionResponse {
  success: boolean;
  message: string;
  result: {
    success?: boolean;
    summary?: {
      total_pedestrians: number;
      detections: PedestrianDetection[];
    };
    total_pedestrians: number;
    detections: PedestrianDetection[];
  };
}

interface DensityResponse {
  success: boolean;
  message: string;
  result: DensityResult;
}

interface TrackingResponse {
  success: boolean;
  message: string;
  result: TrackingResult;
}

export interface VideoFrameResult {
  frame_number: number;
  timestamp_seconds: number | null;
  vehicle_count: number;
  vehicles: TrackedVehicle[];
}
export interface VideoPreviewFrame {
  frame_number: number;
  timestamp_seconds: number | null;
  image: string;
}

export interface VideoTrackingResult {
  success: boolean;
  message: string;
  video: {
    total_frames: number;
    processed_frames: number;
    fps: number | null;
    frame_stride: number;
  };
  tracking: {
    tracking_engine: string;
    unique_vehicle_ids_assigned: number;
    vehicle_detection_counts: Record<string, number>;
  };
  frames: VideoFrameResult[];
  preview_frames: VideoPreviewFrame[];
}

interface VideoProcessingResponse {
  success: boolean;
  message: string;
  result: VideoTrackingResult;
}

interface HealthResponse {
  success: boolean;
  message: string;
  aiService: Record<string, unknown>;
}

export interface LiveTrafficStatus {
  status: 'live' | 'stopped' | 'connecting' | 'error';
  vehicle_count: number;
  vehicle_types: Record<string, number>;
  last_updated: string | null;
  error: string | null;
}

interface LiveTrafficStatusResponse {
  success: boolean;
  data: LiveTrafficStatus;
  message?: string;
}

interface LiveTrafficActionResponse {
  success: boolean;
  message: string;
}

export interface ForecastPayload {
  junction: string;
  hour: number;
  day_of_week: number;
  is_weekend: number;
  month: number;
  vehicle_count: number;
  average_speed: number | null;
previous_traffic: number | null;
  occupancy: number;
  capacity: number;
}

export interface ForecastResponse {
  success: boolean;
  message: string;
  forecast: {
    predictedVehicleCount: number;
    predictedOccupancy: number;
    predictedTraffic: 'low' | 'medium' | 'high';
    model: string;
  };
  prediction: unknown;
}


export interface SignalApproachPayload {
  name: string;
  detections: VehicleDetection[];
  capacity: number;
  lane_count: number;
}

export interface SignalOptimizationPayload {
  north_south: SignalApproachPayload;
  east_west: SignalApproachPayload;
  cycle_seconds?: number;
  yellow_seconds?: number;
  min_green?: number;
  max_green?: number;
}

export interface SignalApproachResult {
  name: string;
  demand_score: number;
  green_seconds: number;
  analysis: DensityResult;
}

export interface SignalOptimizationResult {
  success: boolean;
  mode: string;
  optimization_method: string;
  hardware_connected: boolean;
  cycle_seconds: number;
  yellow_seconds: number;
  approaches: SignalApproachResult[];
}

interface SignalOptimizationResponse {
  success: boolean;
  message: string;
  result: SignalOptimizationResult;
}


export interface AdaptiveSignalHistoryRecord {
  _id: string;
  junctionName: string;
  mode: string;
  optimization_method: string;
  hardware_connected: boolean;
  cycle_seconds: number;
  yellow_seconds: number;
  approaches: SignalApproachResult[];
  createdAt: string;
}

export interface AdaptiveSignalHistoryResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  history: AdaptiveSignalHistoryRecord[];
}

interface SaveAdaptiveSignalHistoryResponse {
  success: boolean;
  message: string;
  history: AdaptiveSignalHistoryRecord;
}


export interface AccidentAnalysisPayload {
  collision_detected: boolean;
  stationary_frames: number;
  speed: number;
  abnormal_motion: boolean;
  previous_speed: number;
  current_speed: number;
  previous_direction: number;
  current_direction: number;
  distance: number;
  relative_speed: number;
  traffic_value: number;
  vehicles_involved: number;
  road_blocked: boolean;
  emergency_required: boolean;
  injuries_reported: boolean;
  stopped_vehicle: boolean;
  camera_confirmation: boolean;
}

export interface AccidentAnalysisResult {
  success: boolean;
  accident: {
    incident_type: string;
    is_incident: boolean;
  };
  motion: {
    abnormal_motion: boolean;
    sudden_braking: boolean;
    rapid_acceleration: boolean;
    direction_change: boolean;
    speed_change: number;
  };
  collision_risk: {
    time_to_collision: number;
    risk_level: string;
  };
  anomaly: {
    is_anomaly: boolean;
    score: number;
    value: number;
    baseline_mean?: number;
    message?: string;
  };
  severity: {
    severity_score: number;
    severity_level: string;
  };
  verification: {
    verified: boolean;
    confidence: number;
    status: string;
  };
}

interface AccidentAnalysisApiResponse {
  success: boolean;
  message: string;
  result: AccidentAnalysisResult;
}


export interface EmergencyAnalysisPayload {
  vehicle_id: string;
  detected_label: string;
  start_junction: string;
  destination_junction: string;
  road_network: Record<string, Record<string, number>>;
  speed_kmph: number;
  waiting_time: number;
  distance_to_junction_km: number;
  traffic_delay_minutes: number;
  green_duration: number;
  signal_phase: number;
  num_phases: number;
  green_time: number;
  pedestrians_present: boolean;
  crossing_completed: boolean;
}

export interface EmergencyAnalysisResponse {
  success: boolean;
  message: string;
  result: {
    success: boolean;
    service: string;

    vehicle: {
      vehicle_id: string;
      detected_label: string;
      vehicle_type: string;
      is_emergency: boolean;
      priority_score: number;
    };

    route: {
      route: string[];
      distance: number;
    };

    arrival_estimate: {
      distance_km: number;
      speed_kmph: number;
      travel_time_minutes: number;
      traffic_delay_minutes: number;
      estimated_arrival_minutes: number;
    };

    signal_safety: {
      safe: boolean;
      errors: string[];
      yellow_time: number;
      all_red_time: number;
      pedestrian_clear: boolean;
      transition_plan: {
        yellow_duration: number;
        all_red_duration: number;
        green_allowed: boolean;
      };
    };

    green_corridor: {
      activated: boolean;
      details: {
        vehicle_id: string;
        route: string[];
        green_duration: number;
        status: string;
        cleared_junctions: string[];
      } | null;
      hardware_connected: boolean;
      mode: string;
      next_junction: string | null;
    };
  };
}




export const aiService = {
  async health() {
    const response = await api.get<HealthResponse>('/ai/health');
    return response.data;
  },
  async analyzeAccident(payload: AccidentAnalysisPayload) {
  const response = await api.post<AccidentAnalysisApiResponse>(
    '/ai/accident-intelligence/analyze',
    payload,
    { timeout: 35000 }
  );

  return response.data;
},

async analyzeEmergency(payload: EmergencyAnalysisPayload) {
  const response = await api.post<EmergencyAnalysisResponse>(
    '/ai/emergency-intelligence/analyze',
    payload,
    { timeout: 35000 }
  );

  return response.data;
},


  async detectVehicles(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<DetectionResponse>(
      '/ai/detect',
      formData,
      {
        headers: {
          'Content-Type': undefined
        },
        timeout: 65000
      }
    );

    return response.data;
  },
  async detectPedestrians(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post<PedestrianDetectionResponse>(
    '/ai/detect/pedestrians',
    formData,
    {
      headers: {
        'Content-Type': undefined
      },
      timeout: 65000
    }
  );

  return response.data;
},

  async trackVehicles(detections: VehicleDetection[]) {
    const response = await api.post<TrackingResponse>(
      '/ai/tracking/update',
      { detections },
      {
        timeout: 35000
      }
    );

    return response.data;
  },

  async analyzeDensity(
    detections: VehicleDetection[],
    capacity: number,
    laneCount: number
  ) {
    const response = await api.post<DensityResponse>(
      '/ai/density',
      {
        detections,
        capacity,
        lane_count: laneCount
      },
      {
        timeout: 35000
      }
    );

    return response.data;
  },
    

  async processVideo(file: File, frameStride: number = 3) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post<VideoProcessingResponse>(
      `/ai/video/process?frame_stride=${frameStride}`,
      formData,
      {
        headers: {
          'Content-Type': undefined
        },
        timeout: 190000
      }
    );

    return response.data;
  },
    async forecastTraffic(payload: ForecastPayload) {
    const response = await api.post<ForecastResponse>(
      '/ai/forecast',
      payload,
      { timeout: 35000 }
    );
    

    return response.data;
  },

async optimizeSignalTiming(payload: SignalOptimizationPayload) {
  const response = await api.post<SignalOptimizationResponse>(
    '/ai/signal/optimize',
    payload,
    { timeout: 35000 }
  );

  return response.data;
},

async saveSignalHistory(result: SignalOptimizationResult) {
  const response = await api.post<SaveAdaptiveSignalHistoryResponse>(
    '/ai/signal/history',
    { result },
    { timeout: 35000 }
  );

  return response.data;
},

async getSignalHistory(page: number = 1, limit: number = 20) {
  const response = await api.get<AdaptiveSignalHistoryResponse>(
    '/ai/signal/history',
    {
      params: { page, limit },
      timeout: 35000
    }
  );

  return response.data;
},

async startLiveTraffic() {
  const response = await api.post<LiveTrafficActionResponse>(
    '/ai/video/live/start',
    {},
    { timeout: 15000 }
  );

  return response.data;
},

async stopLiveTraffic() {
  const response = await api.post<LiveTrafficActionResponse>(
    '/ai/video/live/stop',
    {},
    { timeout: 15000 }
  );

  return response.data;
},

async getLiveTrafficStatus() {
  const response = await api.get<LiveTrafficStatusResponse>(
    '/ai/video/live/status',
    { timeout: 10000 }
  );

  return response.data;
},

getLiveTrafficStreamUrl() {
  const baseURL = (api.defaults.baseURL || '/api').replace(/\/$/, '');
  return `${baseURL}/ai/video/live/stream`;
}


};
