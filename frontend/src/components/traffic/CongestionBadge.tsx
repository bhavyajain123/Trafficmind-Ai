export default function CongestionBadge({level}:{level:string}){return <span className={`badge badge-${level==='critical'?'red':level==='high'?'amber':'green'}`}>{level.toUpperCase()}</span>}
