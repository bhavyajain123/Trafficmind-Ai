import { create } from 'zustand';
import { junctions } from '../data/demo';
import type { Junction } from '../types/traffic.types';
interface State { junctions: Junction[]; selectedJunction: string; setSelected: (id:string)=>void; updateJunctions:(items:Junction[])=>void; }
export const useTrafficStore = create<State>(set => ({
  junctions, selectedJunction:'J-001', setSelected:id=>set({selectedJunction:id}), updateJunctions:items=>set({junctions:items})
}));
