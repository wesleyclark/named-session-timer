interface Props {
  progress: number
  label: string
}

const RADIUS = 120
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ProgressRing({ progress, label }: Props): React.JSX.Element {
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div className="ring">
      <svg viewBox="0 0 260 260" aria-hidden="true">
        <circle className="ring-track" cx="130" cy="130" r={RADIUS} />
        <circle
          className="ring-bar"
          cx="130"
          cy="130"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
        />
      </svg>
      <div className="ring-label" role="timer">
        {label}
      </div>
    </div>
  )
}
