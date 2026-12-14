# Tracking and Discovery — Circuit Breaker

Rules and guidance for this site's analytics (CorreaX Constellation
Tracker), its conversion goals, and its SEO/GEO discovery surface.
Fleet audit baseline: 2026-12-14.

## This site

- **Origin:** https://cb.correax.com
- **Tracker siteKey:** `circuit-breaker`
- **Consent mode (registry contract):** `eu-opt-in`
- **Client:** Hosted client (`https://tracker.correax.com/client/v1/tracker.js`, `data-site-key="circuit-breaker"`, `data-consent-mode="eu-opt-in"`), injected at build time by `scripts/tracker-markup.mjs` when `CB_TRACKER_ENABLED=true`, plus the slim bootstrap at `public/client/tracker-bootstrap.js` (consent UI wiring only). The consent choice block lives in the settings panel (Privacy section). Migrated 2026-12-14; the local core is deleted.

Registered goals for this site:

| Goal | Fed by | Status |
|---|---|---|
| Played 5+ minutes | `engagement` event with `engagedMs >= 300000` | WIRED (2026-12-14): the hosted client sends engagement events by default. |
| Engaged 5+ minutes (fleet) | same `engagement` events | Automatic with the hosted client. |

## Resolved gaps (2026-12-14 migration)

- No engagement instrumentation: closed by the hosted client.
- Local core gaps (no `tracker_ignore` / webdriver guard, non-EU denial override, hardcoded enabling meta): closed; the hosted client carries the guards and honors a stored denial in every timezone, and activation is the build-time env gate.

## Tracker rules (fleet-wide)

- **One registry.** `site-registry.json` in the analytics-correax repo is the
  single source of truth for siteKeys, origins, and consent modes. If this
  site's identity changes, change the registry first; everything else
  (server allow-lists, CORS, dashboard) derives from it.
- **Canonical client.** The hosted client at
  `https://tracker.correax.com/client/v1/tracker.js` is the standard
  integration. Per-site client copies are legacy: do not add new ones, do
  not fork the hosted client, and plan migration to the hosted client
  instead of patching a local copy.
- **Consent.** The consent mode in the registry is the contract. In
  `always-opt-in` mode nothing may be sent before explicit consent. In
  `eu-opt-in` mode European-timezone visitors are gated, and a stored
  denial, Do Not Track, and the `tracker_ignore` flag must always block
  sending.
- **Production only.** The tracker activates on the production site only,
  never on localhost, previews, or staging.
- **Payload discipline.** Only event names in the tracker's approved list
  may be sent. Props are categorical values only: never PII, never free
  text, never form content, never raw scores. Paths are sent without
  query strings.
- **CSP.** If this site sets a Content-Security-Policy, `connect-src`
  must include `https://tracker.correax.com` or collection silently fails.
- **Disclosure.** The site's privacy copy must describe what the tracker
  actually collects (page paths, referrer domain, screen width, campaign
  tags, and any goal events) and the consent posture in the registry.

## Goals

Goals are registered only in the tracker repo (`src/goals.js` in
analytics-correax) and only with Fabio's approval. A goal counts only
when this site's client actually sends the matching events; registering
a goal in the tracker does not instrument this site. Page-path goals are
computed at report time from stored page views, so they apply
retroactively to the dashboard range.

## SEO / GEO readiness rules

The tracker dashboard's Site discovery health panel checks these daily;
keep all of them green:

- `/robots.txt` returns 200, declares a user-agent, links the sitemap,
  and never disallows the whole site.
- `/sitemap.xml` returns 200 and lists every canonical page.
- `/llms.txt` returns 200 and opens with a `#` heading describing the
  site (this is the GEO surface: it is what LLM crawlers read first).
- Every page carries a canonical link, a title, and a meta description.
- The homepage carries valid JSON-LD structured data.
- When content changes, update the sitemap and `llms.txt` in the same
  change; stale discovery files are treated as defects.

## Change procedure

1. Registry or goals change needed? Make it in analytics-correax first
   (Fabio approves), deploy the tracker, then change this site.
2. Client change? Prefer migrating to the hosted client over editing a
   local copy. Keep the siteKey and consent mode from the registry.
3. After any tracker change, verify live: the page loads the client,
   an event is accepted (204), and the dashboard reflects it.
