export default function JunctionMarker({label,status='online'}:{label:string;status?:string}){return <span className={`junction-marker ${status}`}>{label}</span>}
