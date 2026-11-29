import Globe from 'react-globe.gl'
import type { Quake } from './types'

type EarthquakeGlobeProps = {
  earthquakes: Quake[]
}

export function EarthquakeGlobe({
  earthquakes,
}: EarthquakeGlobeProps) {
  const points = earthquakes.filter(
    (quake) =>
      Number.isFinite(quake.latitude) &&
      Number.isFinite(quake.longitude)
  )

  return (
    <div
      className="
        relative
        h-[300px]
        w-full
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-slate-950
        shadow-sm

        dark:border-slate-700
        dark:bg-slate-950
      "
    >

      {/* Globe title */}
      <div
        className="
          absolute
          left-3
          top-3
          z-10
          rounded-lg
          bg-white/90
          px-3
          py-2
          shadow

          dark:bg-slate-900/90
        "
      >
        <p
          className="
            text-sm
            font-semibold
            text-slate-900
            dark:text-slate-100
          "
        >
          Live Earthquakes
        </p>

        <p
          className="
            text-xs
            text-slate-600
            dark:text-slate-400
          "
        >
          Red dots show recent earthquakes
        </p>
      </div>


      {/* Globe */}
      <div className="flex h-full w-full items-center justify-center">

        <Globe
          width={380}
          height={300}

          backgroundColor="rgba(0,0,0,0)"

          globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"

          pointsData={points}

          pointLat="latitude"
          pointLng="longitude"

          pointColor={() => '#ef4444'}

          pointRadius={(quake: object) => {
            const q = quake as Quake

            return Math.max(
              0.25,
              Math.min(q.mag * 0.08, 0.8)
            )
          }}

          pointAltitude={(quake: object) => {
            const q = quake as Quake

            return Math.max(
              0.01,
              Math.min(q.mag * 0.01, 0.08)
            )
          }}

          pointLabel={(quake: object) => {
            const q = quake as Quake

            return `
              <div style="
                background: #0f172a;
                color: #f8fafc;
                padding: 8px 10px;
                border-radius: 8px;
                font-family: sans-serif;
                max-width: 250px;
                border: 1px solid #334155;
              ">
                <strong>M ${q.mag.toFixed(1)}</strong><br/>
                ${q.place}<br/>
                Depth: ${Math.round(q.depth_km)} km
              </div>
            `
          }}

          pointsMerge={false}

          atmosphereColor="#60a5fa"
          atmosphereAltitude={0.15}
        />

      </div>

    </div>
  )
}