import type { TimeProps } from './time';
import { c } from './ui';

export function Time({ label, value, onChange, disabled }: TimeProps) {
  return <input type="time" aria-label={label} value={value} disabled={disabled}
    style={{ background: 'transparent', border: 0, fontFamily: 'JakartaBold', fontSize: 16, color: c.blue,
      padding: 8, boxSizing: 'border-box', minHeight: 48, maxWidth: '100%' }}
    onChange={event => { if (event.target.value) onChange(event.target.value); }} />;
}
