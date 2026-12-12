export default function SignalTimer({seconds}:{seconds:number}){return <span className="timer-chip">00:{String(seconds).padStart(2,'0')}</span>}
