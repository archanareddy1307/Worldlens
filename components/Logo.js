// WorldLens mark: a lens with meridian lines. Decorative; the product name is always written next to it.
export default function Logo({ size = 40 }) {
  return (
    <span className="logo" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.62} height={size * 0.62} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="14" cy="14" r="9" />
        <ellipse cx="14" cy="14" rx="4" ry="9" />
        <path d="M5 14h18" />
        <path d="M21 21l7 7" strokeWidth="3" />
      </svg>
    </span>
  );
}
