import { Inbox } from 'lucide-react';
export default function EmptyState({title='No records found',description='New activity will appear here.'}:{title?:string;description?:string}){return <div className="empty-state"><Inbox size={28}/><strong>{title}</strong><span>{description}</span></div>}
