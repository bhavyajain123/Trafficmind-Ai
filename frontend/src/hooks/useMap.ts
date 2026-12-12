import { useState } from 'react';
export function useMap(){ const [center,setCenter]=useState<[number,number]>([28.6692,77.4538]); return {center,setCenter}; }
