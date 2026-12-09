export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`} aria-label="Foldora 3D">
      <span aria-hidden="true">
        Foldora<sup>3D</sup>
      </span>
    </span>
  )
}
