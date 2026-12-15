# Accounteque Services, Inc

Website for [actq.com](https://www.actq.com/): a static site built with [Eleventy](https://www.11ty.dev/) and deployed on Vercel.

## Local development

Requires Node 24+ (see `.nvmrc`).

```sh
npm install
npm start          # dev server with live reload at http://localhost:8080
npm run build      # production build into public/
npm run check      # build + HTML validation + internal link check (what CI runs)
```

Sass is compiled by Eleventy itself, so there's nothing else to run.

## Where things live

| What | Where |
| --- | --- |
| Phone, email, address, hours, nav, portal and form links | `src/_data/site.js` |
| Pages | `src/index.njk`, `src/pages/*.njk` |
| Layouts and shared pieces (header, footer, forms) | `src/_includes/` |
| Styles | `src/static/css/styles.scss` |
| Calculator logic | `src/static/js/calculators.js` |
| Photos (resized to AVIF and JPEG at build time) | `src/photos/` |
| Logo, touch icon, share image (copied as-is) | `src/assets/` (favicon at `src/favicon.ico`) |
| Security headers, caching, redirects | `vercel.json` |

To regenerate the favicon, touch icon and share image after a logo change: `node scripts/make-icons.js scripts/logo-mark.png`.

## Deploying

Vercel builds every push. Pushes to `main` deploy to production (actq.com); other branches get a preview URL.
Merge a branch into `main` to release; to roll back, promote an earlier deployment in the Vercel dashboard.

## Forms

The contact and newsletter forms post to [FormSubmit](https://formsubmit.co/), which emails the office.
After submitting, people land on `/thanks/` or `/subscribed/`.
