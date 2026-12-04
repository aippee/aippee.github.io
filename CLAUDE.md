# CLAUDE.md

## Deploy

Pushing to `main` deploys the site to https://ainopekkarinen.fi via GitHub Actions (`.github/workflows/deploy.yml` → GitHub Pages). Repo: `aippee/aippee.github.io` (the old `terapia-sivusto-fi` remote URL redirects there).

## Analytics

Two cookieless tools, so no cookie banner is needed. Don't add anything that sets cookies, records sessions, or makes heatmaps (Google Analytics, Hotjar, Clarity, Meta Pixel…) without adding a consent banner first.

- **Cloudflare Web Analytics**: page views, referrers, devices, countries. The snippet is at the end of `<body>` in `index.html`. The dashboard is in Cloudflare under Web Analytics → ainopekkarinen.fi.
- **Umami Cloud** (free Hobby plan): page views and custom events. The script is in `<head>` in `index.html` (website id `c58d9fbf-…`). The dashboard is at https://cloud.umami.is. Umami counts single-page-app route changes automatically.

### Custom events (Umami)

- **Click events** need no JavaScript. Add `data-umami-event="<name>"` to a link or button, plus optional `data-umami-event-<key>="<value>"` attributes for properties.
- **Events from code**: call `track(name, data)` from `src/lib/analytics.ts`. It does nothing if Umami isn't loaded and never throws.
- **Page engagement**: `usePageEngagement(page)` in `src/hooks/usePageEngagement.ts` sends these events, each at most once per page view:
  - `section-view` (the first time each `[data-section="…"]` element is at least 40% visible)
  - `scroll-depth` (25, 50, 75, 100)
  - `time-on-page` (15, 30, 60, 120 and 300 s of time with the tab visible)

The Dating Reset page (`src/pages/DatingReset.tsx`) uses all of these:

| Event | Properties | Fires on |
|---|---|---|
| `cta-calendly` | `position`: intro / join / video | Click on one of the three call-booking buttons |
| `instagram-click` | `coach`: aino / helmi | Click on a coach's Instagram link |
| `video-play` | none | The intro video starts |
| `video-progress` | `percent`: 25 / 50 / 75 | The video reaches 25, 50 or 75% |
| `video-complete` | none | The video ends |
| `section-view`, `scroll-depth`, `time-on-page` | `page`: dating-reset | Sent by `usePageEngagement` |

When you add a new section or button to a tracked page, give it a `data-section` or `data-umami-event` attribute and update this table.

## Gotcha

The project lives in `~/Desktop`, which syncs to iCloud. Git writes sometimes fail with `index.lock … Operation timed out`, and local builds are slow. Retrying the git command usually works.
