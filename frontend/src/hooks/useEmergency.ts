import { emergencyEvents } from '../data/demo';

export const useEmergency = () => ({
  events: emergencyEvents,
  activeCount: emergencyEvents.length,
});