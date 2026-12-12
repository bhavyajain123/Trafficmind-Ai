interface SignalPhaseCardProps {
  direction: string;
  color: string;
  seconds: number;
}

export default function SignalPhaseCard({
  direction,
  color,
  seconds,
}: SignalPhaseCardProps) {
  return (
    <div className="phase-card">
      <span className={`phase-light ${color}`} />

      <div className="phase-card-info">
        <strong>{direction}</strong>
        <small>
          RECOMMENDED GREEN · {seconds}s allocation
        </small>
      </div>
    </div>
  );
}