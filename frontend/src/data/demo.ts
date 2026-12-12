import type { Junction, MetricPoint } from '../types/traffic.types';
export const junctions: Junction[] = [
  { id:'J-001', name:'Raj Nagar Crossing', area:'Ghaziabad', status:'online', lat:28.6852, lng:77.4538, lanes:[
    {id:'N',name:'Northbound',vehicles:42,density:'high',avgSpeed:18,queueLength:21},
    {id:'S',name:'Southbound',vehicles:18,density:'moderate',avgSpeed:31,queueLength:8},
    {id:'E',name:'Eastbound',vehicles:11,density:'low',avgSpeed:42,queueLength:4},
    {id:'W',name:'Westbound',vehicles:31,density:'moderate',avgSpeed:24,queueLength:14}
  ]},
  { id:'J-002', name:'Indirapuram Habitat', area:'Ghaziabad', status:'online', lat:28.6435, lng:77.3702, lanes:[
    {id:'N',name:'Northbound',vehicles:26,density:'moderate',avgSpeed:26,queueLength:12},
    {id:'S',name:'Southbound',vehicles:37,density:'high',avgSpeed:19,queueLength:18},
    {id:'E',name:'Eastbound',vehicles:9,density:'low',avgSpeed:44,queueLength:3},
    {id:'W',name:'Westbound',vehicles:14,density:'low',avgSpeed:38,queueLength:6}
  ]},
  { id:'J-003', name:'Mohan Nagar Junction', area:'Ghaziabad', status:'warning', lat:28.6768, lng:77.3906, lanes:[
    {id:'N',name:'Northbound',vehicles:51,density:'critical',avgSpeed:9,queueLength:29},
    {id:'S',name:'Southbound',vehicles:33,density:'high',avgSpeed:17,queueLength:17},
    {id:'E',name:'Eastbound',vehicles:22,density:'moderate',avgSpeed:29,queueLength:10},
    {id:'W',name:'Westbound',vehicles:12,density:'low',avgSpeed:40,queueLength:5}
  ]},
  { id:'J-004', name:'Vaishali Metro Road', area:'Ghaziabad', status:'online', lat:28.6492, lng:77.3391, lanes:[
    {id:'N',name:'Northbound',vehicles:16,density:'low',avgSpeed:39,queueLength:6},
    {id:'S',name:'Southbound',vehicles:24,density:'moderate',avgSpeed:28,queueLength:11},
    {id:'E',name:'Eastbound',vehicles:29,density:'moderate',avgSpeed:23,queueLength:13},
    {id:'W',name:'Westbound',vehicles:8,density:'low',avgSpeed:46,queueLength:2}
  ]}
];
export const trafficSeries: MetricPoint[] = Array.from({length:12},(_,i)=>({
  time:`${String(8+i).padStart(2,'0')}:00`,
  vehicles:Math.round(420 + Math.sin(i/2)*140 + i*8),
  waiting:Math.round(38 + Math.cos(i/2)*12 + i*.7)
}));
export const emergencyEvents = [
  {id:'EM-2048',vehicle:'Ambulance' as const,location:'Raj Nagar Crossing',destination:'Yashoda Hospital',priority:'critical' as const,status:'corridor_active' as const,etaMinutes:4,createdAt:new Date().toISOString()},
  {id:'EM-2047',vehicle:'Fire brigade' as const,location:'Mohan Nagar Junction',destination:'Industrial Area',priority:'high' as const,status:'detected' as const,etaMinutes:7,createdAt:new Date(Date.now()-12*60000).toISOString()}
];
