import { Wordmark } from './Wordmark'

/** Minimal intro veil while the 3D chunk boots (usually well under a second). */
export function Loader({ done }: { done: boolean }) {
  return (
    <div className={`loader ${done ? 'is-done' : ''}`} role="status" aria-live="polite" aria-hidden={done}>
      <Wordmark />
      <span className="loader__bar" aria-hidden="true">
        <span />
      </span>
      <span className="visually-hidden">{done ? 'Loaded' : 'Preparing the dough…'}</span>
    </div>
  )
}
