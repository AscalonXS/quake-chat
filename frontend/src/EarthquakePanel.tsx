import { useEffect, useState } from 'react'
import type { Quake } from './types'
import { useEarthquakes } from './useEarthquakes'

const MIN_MAGNITUDE = 2.5
const MAX_ROWS = 10

function timeAgo(timeMs: number, nowMs: number) {
  const minutes = Math.max(
    0,
    Math.round((nowMs - timeMs) / 60_000),
  )

  if (minutes < 1) return 'just now'

  if (minutes < 60) {
    return `${minutes} min ago`
  }

  const hours = Math.round(minutes / 60)

  if (hours < 24) {
    return `${hours} h ago`
  }

  return `${Math.round(hours / 24)} d ago`
}

function clockTime(timeMs: number) {
  return new Date(timeMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function magnitudeColor(
  mag: number,
  darkMode: boolean,
) {
  if (mag >= 5) {
    return 'bg-red-600 text-white'
  }

  if (mag >= 4) {
    return 'bg-amber-500 text-white'
  }

  return darkMode
    ? 'bg-slate-700 text-slate-100'
    : 'bg-slate-200 text-slate-800'
}

function QuakeRow({
  quake,
  now,
  darkMode,
}: {
  quake: Quake
  now: number
  darkMode: boolean
}) {
  return (
    <li
      className={`
        flex
        items-center
        gap-3
        rounded-lg
        border
        px-3
        py-2

        ${
          darkMode
            ? 'border-slate-700 bg-slate-900'
            : 'border-slate-200 bg-white'
        }
      `}
    >
      {/* Magnitude */}

      <span
        className={`
          w-12
          shrink-0
          rounded-md
          py-1
          text-center
          text-sm
          font-bold

          ${magnitudeColor(quake.mag, darkMode)}
        `}
      >
        {quake.mag.toFixed(1)}
      </span>

      {/* Information */}

      <span className="min-w-0 flex-1">
        <span
          className={`
            block
            break-words
            text-sm

            ${
              darkMode
                ? 'text-slate-100'
                : 'text-slate-900'
            }
          `}
        >
          {quake.place}
        </span>

        <span
          className={`
            block
            text-xs

            ${
              darkMode
                ? 'text-slate-400'
                : 'text-slate-500'
            }
          `}
        >
          {timeAgo(quake.time, now)} · depth{' '}
          {Math.round(quake.depth_km)} km
        </span>
      </span>
    </li>
  )
}

export function EarthquakePanel({
  darkMode,
}: {
  darkMode: boolean
}) {
  const {
    data,
    error,
  } = useEarthquakes()

  const [open, setOpen] = useState(false)

  const [now, setNow] = useState(
    () => Date.now(),
  )

  // Update "x min ago" every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 60_000)

    return () => clearInterval(timer)
  }, [])

  // Filter noticeable earthquakes
  const notable =
    data?.events.filter(
      (q) => q.mag >= MIN_MAGNITUDE,
    ) ?? []

  // Maximum 10 earthquakes
  const quakes = (
    notable.length > 0
      ? notable
      : (data?.events ?? [])
  ).slice(0, MAX_ROWS)

  const latest = quakes[0]

  return (
    <aside
      className={`
        flex
        h-full
        min-h-0
        w-full
        flex-col
        overflow-hidden

        ${
          darkMode
            ? 'border-slate-700 bg-slate-950'
            : 'border-slate-200 bg-slate-100'
        }

        border
        rounded-xl
      `}
    >

      {/* ==========================================
          HEADER
          ========================================== */}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`
          flex
          w-full
          shrink-0
          items-center
          gap-2
          px-4
          py-3
          text-left

          ${
            darkMode
              ? 'hover:bg-slate-900'
              : 'hover:bg-slate-200'
          }

          lg:pointer-events-none
        `}
      >
        <span className="min-w-0 flex-1">

          {/* Title */}

          <span
            className={`
              block
              text-sm
              font-semibold

              ${
                darkMode
                  ? 'text-slate-100'
                  : 'text-slate-900'
              }
            `}
          >
            Recent earthquakes
          </span>

          {/* Mobile latest earthquake */}

          <span
            className={`
              block
              truncate
              text-xs
              lg:hidden

              ${
                darkMode
                  ? 'text-slate-400'
                  : 'text-slate-600'
              }
            `}
          >
            {latest
              ? `Latest: M ${latest.mag.toFixed(
                  1,
                )} · ${latest.place}`
              : error
                ? 'Could not load'
                : 'Loading…'}
          </span>

        </span>

        {/* Mobile open/close */}

        <span
          className={`
            lg:hidden

            ${
              darkMode
                ? 'text-slate-400'
                : 'text-slate-500'
            }
          `}
        >
          {open ? '▲' : '▼'}
        </span>
      </button>

      {/* ==========================================
          SCROLLABLE CONTENT
          
          IMPORTANT:
          flex-1 + min-h-0 + overflow-y-auto
          means ONLY this area scrolls.
          ========================================== */}

      <div
        className={`
          ${open ? 'flex' : 'hidden'}

          min-h-0
          flex-1
          flex-col
          overflow-hidden

          lg:flex
        `}
      >

        {/* Description */}

        <div className="shrink-0 px-4 pt-1">

          <p
            className={`
              mb-2
              text-xs

              ${
                darkMode
                  ? 'text-slate-400'
                  : 'text-slate-500'
              }
            `}
          >
            Worldwide, past 24 hours, magnitude{' '}
            {MIN_MAGNITUDE.toFixed(1)}+
          </p>

        </div>

        {/* ======================================
            ACTUAL SCROLL AREA
            ====================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            px-4
            pb-3
          "
        >

          {/* Loading */}

          {!data && !error && (
            <p
              className={`
                text-sm

                ${
                  darkMode
                    ? 'text-slate-400'
                    : 'text-slate-500'
                }
              `}
            >
              Loading earthquakes…
            </p>
          )}

          {/* Error */}

          {!data && error && (
            <p
              role="alert"
              className={`
                rounded-lg
                border
                px-3
                py-2
                text-sm

                ${
                  darkMode
                    ? 'border-red-900 bg-red-950/50 text-red-300'
                    : 'border-red-300 bg-red-50 text-red-800'
                }
              `}
            >
              Could not load earthquake data.
              We will try again in a few minutes.
            </p>
          )}

          {/* Data */}

          {data && (
            <>

              {/* Stale warning */}

              {(error || data.stale) && (
                <p
                  role="alert"
                  className={`
                    mb-2
                    rounded-lg
                    border
                    px-3
                    py-2
                    text-xs

                    ${
                      darkMode
                        ? 'border-amber-800 bg-amber-950/50 text-amber-200'
                        : 'border-amber-300 bg-amber-50 text-amber-900'
                    }
                  `}
                >
                  {data.source === 'sample'
                    ? 'The live feed is offline. Showing a saved sample earthquake.'
                    : 'The live feed is not responding. Showing the last data received.'}
                </p>
              )}

              {/* Earthquake list */}

              <ul className="flex flex-col gap-2">
                {quakes.map((quake) => (
                  <QuakeRow
                    key={quake.id}
                    quake={quake}
                    now={now}
                    darkMode={darkMode}
                  />
                ))}
              </ul>

              {/* Updated time */}

              <p
                className={`
                  mt-2
                  text-xs

                  ${
                    darkMode
                      ? 'text-slate-400'
                      : 'text-slate-500'
                  }
                `}
              >
                {data.updated_at
                  ? `Last updated ${clockTime(
                      data.updated_at * 1000,
                    )} · refreshes every 5 minutes`
                  : 'Not updated yet'}
              </p>

            </>
          )}

        </div>
      </div>
    </aside>
  )
}