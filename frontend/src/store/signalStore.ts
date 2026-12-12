
import { create } from 'zustand';
import type {
  VehicleDetection,
  SignalOptimizationResult,
} from '../services/aiService';

type Approach = 'north_south' | 'east_west';

interface ApproachData {
  detections: VehicleDetection[];
  ready: boolean;
}

export interface SignalHistoryEntry {
  id: string;
  time: string;
  junction: string;
  phase: string;
  duration: string;
  mode: string;
}

interface State {
  mode: 'adaptive' | 'fixed' | 'manual';
  setMode: (mode: State['mode']) => void;

  approach: Approach;
  setApproach: (approach: Approach) => void;

  approachData: Record<Approach, ApproachData>;

  saveApproachData: (
    approach: Approach,
    detections: VehicleDetection[]
  ) => void;

  clearApproachData: (approach: Approach) => void;

  history: SignalHistoryEntry[];
  addHistory: (result: SignalOptimizationResult) => void;
}

export const useSignalStore = create<State>((set) => ({
  mode: 'adaptive',
  setMode: (mode) => set({ mode }),

  approach: 'north_south',
  setApproach: (approach) => set({ approach }),

  approachData: {
    north_south: { detections: [], ready: false },
    east_west: { detections: [], ready: false },
  },

  saveApproachData: (approach, detections) =>
    set((state) => ({
      approachData: {
        ...state.approachData,
        [approach]: {
          detections,
          ready: true,
        },
      },
    })),

  clearApproachData: (approach) =>
    set((state) => ({
      approachData: {
        ...state.approachData,
        [approach]: {
          detections: [],
          ready: false,
        },
      },
    })),

  history: [],

  addHistory: (result) =>
    set((state) => {
      const timestamp = new Date();

      const time = timestamp.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

      const entries = result.approaches.map((approach) => ({
        id: `${timestamp.getTime()}-${approach.name}`,
        time,
        junction: 'Current Junction',
        phase: approach.name,
        duration: `${approach.green_seconds} sec`,
        mode: 'Adaptive',
      }));

      return {
        history: [...entries, ...state.history].slice(0, 20),
      };
    }),
}));
