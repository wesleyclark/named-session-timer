import { joinHms, splitHms } from '../format'

interface Props {
  totalSec: number
  disabled: boolean
  onChange: (totalSec: number) => void
}

interface FieldProps {
  label: string
  value: number
  max: number
  onChange: (v: number) => void
}

function Field({ label, value, max, onChange }: FieldProps): React.JSX.Element {
  return (
    <label>
      {label}
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}

export default function DurationInput({ totalSec, disabled, onChange }: Props): React.JSX.Element {
  const { h, m, s } = splitHms(totalSec)
  return (
    <fieldset className="duration" disabled={disabled}>
      <legend>Duration</legend>
      <div className="duration-fields">
        <Field label="Hours" value={h} max={24} onChange={(v) => onChange(joinHms(v, m, s))} />
        <Field label="Minutes" value={m} max={59} onChange={(v) => onChange(joinHms(h, v, s))} />
        <Field label="Seconds" value={s} max={59} onChange={(v) => onChange(joinHms(h, m, v))} />
      </div>
    </fieldset>
  )
}
