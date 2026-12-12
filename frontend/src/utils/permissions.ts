import type { User } from '../types/auth.types';
export const canManageSignals = (user: User | null) =>
  user?.role === "admin" || user?.role === "trafficOfficer";
export const canManageUsers = (user: User | null) => user?.role === 'admin';
