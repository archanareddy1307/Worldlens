import Logo from "./Logo";

// Slim icon navigation rail. Every control has a text label for screen readers and a tooltip.
export default function Rail({ theme, onToggleTheme, onLogout }) {
  return (
    <aside className="rail" aria-label="Main navigation">
      <a className="rail-logo" href="/" aria-label="WorldLens home"><Logo size={42} /></a>
      <nav className="rail-nav" aria-label="Pages">
        <a className="rail-btn active" href="/" aria-current="page" title="Explorer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
          <span className="sr-only">Explorer</span>
        </a>
      </nav>
      <div className="rail-foot">
        <button type="button" className="rail-btn" onClick={onToggleTheme} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
          <span className="sr-only">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>
        <button type="button" className="rail-btn" onClick={onLogout} title="Log out">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
          <span className="sr-only">Log out</span>
        </button>
      </div>
    </aside>
  );
}
