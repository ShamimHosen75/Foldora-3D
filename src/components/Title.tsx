import { Fragment } from 'react'

/** Renders title lines; words wrapped in *asterisks* become italic accents. */
export function TitleLines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => {
        const parts = line.split(/(\*[^*]+\*)/g).filter(Boolean)
        return (
          <span className="line" key={i} style={{ ['--i' as string]: i }}>
            <span className="line__inner">
              {parts.map((part, j) =>
                part.startsWith('*') ? (
                  <em key={j}>{part.slice(1, -1)}</em>
                ) : (
                  <Fragment key={j}>{part}</Fragment>
                ),
              )}
            </span>
          </span>
        )
      })}
    </>
  )
}
