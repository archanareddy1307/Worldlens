// Decorative rotating globe shown behind the whole app. Purely visual, hidden from screen readers.
const PARALLELS = [-60, -30, 0, 30, 60];
const MERIDIANS = [0, 1, 2, 3, 4, 5];
const R = 190;

export default function GlobeBackground() {
  return (
    <div className="globe-bg" aria-hidden="true">
      <svg viewBox="0 0 400 400" focusable="false">
        <defs>
          <radialGradient id="globe-ocean" cx="38%" cy="32%" r="75%">
            <stop offset="0%" stopColor="var(--globe-a)" />
            <stop offset="100%" stopColor="var(--globe-b)" />
          </radialGradient>
          <clipPath id="globe-clip"><circle cx="200" cy="200" r={R} /></clipPath>
        </defs>

        <circle cx="200" cy="200" r={R} fill="url(#globe-ocean)" />

        <g className="globe-lines" clipPath="url(#globe-clip)" transform="rotate(-23 200 200)">
          {PARALLELS.map((lat) => {
            const rad = (lat * Math.PI) / 180;
            const y = 200 - R * Math.sin(rad);
            const half = R * Math.cos(rad);
            return (
              <line key={lat} x1={200 - half} x2={200 + half} y1={y} y2={y}
                className={lat === 0 ? "equator" : undefined} />
            );
          })}
          {MERIDIANS.map((i) => (
            <ellipse key={i} cx="200" cy="200" rx={R} ry={R} className="meridian"
              style={{ animationDelay: `${-i * 5}s` }} />
          ))}
        </g>

        <circle cx="200" cy="200" r={R} className="globe-rim" />
      </svg>
    </div>
  );
}
