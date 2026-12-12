import { create } from 'zustand';
interface Notice { id:string; title:string; message:string; level:'info'|'warning'|'critical'; }
interface State { notices:Notice[]; add:(notice:Notice)=>void; dismiss:(id:string)=>void; }
export const useNotificationStore = create<State>(set=>({notices:[],add:n=>set(s=>({notices:[n,...s.notices]})),dismiss:id=>set(s=>({notices:s.notices.filter(n=>n.id!==id)}))}));
