export type SignalColor = 'red' | 'amber' | 'green';
export interface SignalPhase { id: string; direction: string; color: SignalColor; remainingSeconds: number; queueLength: number; }
export interface SignalPlan { junctionId: string; mode: 'fixed'|'adaptive'|'manual'; cycleSeconds: number; phases: SignalPhase[]; lastOptimizedAt: string; }
