# WorldLens – Global Development Explorer

WorldLens compares two to five countries on a single World Bank development indicator (population, GDP per capita, life expectancy and more). It shows a line chart, headline stat cards, plain-language insights and a year-by-year table, and the whole comparison can be shared as a link.

**Live demo:** **Live demo:** [https://worldlens-snowy.vercel.app](https://worldlens-snowy.vercel.app)

## Features
- Compare 2–5 countries across 8 indicators (add/remove countries as chips)
- Shareable URLs: country list, indicator, year range and index mode live in the link
- Insights: growth %, biggest yearly change, who leads
- Index view (start = 100) to compare countries of very different size
- Year-range filter, CSV export, dark mode
- **Login-protected**: signed session cookies, logout, rate limiting, security headers
- Accessibility: labelled controls, live status messages, chart text summary, table captions, keyboard focus
- Loading, error and empty states, plus a clearly labelled sample-data fallback if the API is down
- Unit tests (Vitest) and a GitHub Actions workflow (test + build)

## Setup

**Requirements:** Node.js 18 or newer and npm. No API key is needed.

```bash
git clone <your-repo-url>
cd worldlens
npm install
```

Create a file named `.env.local` in the project root (next to `package.json`):

```
SITE_USER=your-username
SITE_PASSWORD=your-strong-password
AUTH_SECRET=a-random-string-of-at-least-32-characters
```

Generate a secret with `openssl rand -base64 48`. Then:

```bash
npm run dev      # http://localhost:3000  (log in with SITE_USER / SITE_PASSWORD)
npm test         # unit tests
npm run build    # production build
npm start        # run the production build
```

`.env.local` is git-ignored; only `.env.example` (placeholders) is committed. Restart the dev server after changing it.

### Deploy (Vercel)
Push to GitHub, import the repo on vercel.com, add the same three variables under Project → Settings → Environment Variables, then deploy. In production the site returns a 503 error until all three are set.

## API and libraries used

**Data source:** [World Bank Indicators API v2](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation) (data licensed CC BY 4.0). No key required.
- `GET /v2/country/{ISO2;ISO2}/indicator/{code}?format=json&per_page=500&date=1990:2024` – yearly values
- `GET /v2/country?format=json&per_page=400` – country list (regional aggregates removed)

The browser never calls the World Bank directly. It calls this app's own routes, which validate input and cache responses (24 hours for data, 7 days for the country list):
- `/api/indicator` – validated, cached proxy
- `/api/countries` – cached country list
- `/api/auth/login`, `/api/auth/logout` – session handling

**Libraries**

| Library | Used for |
|---|---|
| Next.js 14 (App Router) + React 18 | framework, server routes, middleware |
| Recharts | line chart |
| Vitest | unit tests |
| d3-geo, topojson-client, world-atlas (dev only) | one-off script that generated the background world map |

## Security
- Every page and API route requires login (`middleware.js`); only `/login` and the login endpoint are public.
- Sessions are HMAC-SHA256 signed cookies: HttpOnly, SameSite=Lax, Secure in production, 8-hour expiry.
- Constant-time credential comparison, a delay on failed attempts, a rate limit of 5 failures per IP per 15 minutes, and an Origin check on login/logout.
- Post-login redirects are limited to same-site paths (no open redirect).
- `next.config.js` sets a Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `nosniff` and a referrer policy.
- If login variables are missing in production, the site refuses to serve instead of opening up.

## Project structure
```
app/page.js                  page state, URL sync, layout
app/login/page.js            login form
app/api/indicator/route.js   validated, cached World Bank proxy
app/api/countries/route.js   cached country list
app/api/auth/*               login and logout routes
middleware.js                login gate for all routes
next.config.js               security headers
components/                  Controls, Chart, StatCards, Insights, DataTable, GlobeBackground
hooks/useIndicatorData.js    loading/error/fallback logic
lib/analysis.js              merge, normalise, insights, CSV (unit tested)
lib/auth.js                  session tokens, rate limiting (unit tested)
lib/url.js                   share-URL parse/build (unit tested)
lib/worldbank.js, data.js    API helpers, indicators, sample data
tests/                       Vitest tests
```

## Design decisions
- **Server route for the API:** caching, fewer calls to a public API, no CORS issues, input validation.
- **`history.replaceState`:** shareable links without extra page loads.
- **ISO2 country codes:** the data endpoint returns 2-letter ids, so the dropdown uses them.
- **Pure functions in `lib/analysis.js`:** easy to unit test.
- **Cookie sessions with Web Crypto:** works in the Edge middleware without a database or extra dependency.

## Limitations
- **Data coverage:** World Bank data is often one to two years behind, and some indicators (e.g. literacy) are sparse or missing for some countries. The latest year can differ between countries.
- **Year range:** requests cover 1990–2024 only.
- **Sample fallback:** if the API is down, sample data exists only for population and GDP per capita for IN, CN, US and BR. It is rounded, illustrative and labelled as not official.
- **Index view** needs a non-zero first value per country.
- **One indicator at a time**, up to 5 countries. No map view and no AI summary (an AI key would have to stay server-side).
- **Authentication is a single shared account.** The rate limiter is per server instance (serverless instances do not share memory), so it is best-effort. For multiple users or strict limits, use a provider such as Auth.js with a shared store.
- No end-to-end browser tests; unit tests cover the analysis, URL and auth logic.

## Data source
World Bank Indicators API, CC BY 4.0. This project is not affiliated with or endorsed by the World Bank.

## License
MIT – see `LICENSE`.
