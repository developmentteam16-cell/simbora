# Varnikha Properties

A modern real estate website with Manrope/Inter typography, navy and gold branding, responsive property discovery and direct WhatsApp enquiries.

## Current implementation

The local Node API (`node-api.mjs`) provides public property search/details, locations, published reviews, settings, builder demo profile/dashboard data, and enquiry submission through MySQL. The existing PHP API remains in place for admin authentication and management and for the current deployment path. MySQL schema and setup instructions are in `database/` and `docs/`.

The frontend reads public listings/settings and stores enquiries through the Node API during local development, then offers a WhatsApp handoff. Admin pages still call the PHP session API. `npm run seed:demo` adds clearly labeled demo projects, sample photos, and a builder profile/dashboard preview for client presentations.

**Deployment note:** the existing frontend remains a Next.js static export, not the requested Vite app. See `docs/LOCAL_DEVELOPMENT.md` and `docs/HOSTINGER_DEPLOYMENT.md` for the current bridge and remaining frontend migration.

The legacy sample catalogue definition remains in `src/lib/data.ts`, but public listing pages read the API and no sample properties are seeded.

## Local development

Requires Node.js 22+.

```powershell
cd D:\Varnikha\varnikha-properties
npm.cmd install
npm.cmd run api
npm.cmd run dev
```

Configure MySQL in the ignored `backend/.env` file and the API URL in `.env.local` first. Open http://localhost:3000 after starting both API and frontend terminals. Development uses `.next-dev/` and production uses `.next/`, so builds do not overwrite an active development server's chunks.

```sh
npm run typecheck
npm test
npm run build
```

The static export is `out/`. `node scripts/serve.mjs` serves it; `PORT` selects a different preview port.

## Public GitHub website

Repository: https://github.com/srirudratripsworkplace-glitch/Varnihka

The workflow `.github/workflows/deploy.yml` builds and deploys the site on pushes to `main`. GitHub Pages must be enabled with **GitHub Actions** as its source. The workflow supplies the repository base path and canonical site URL. All navigation, form searches, fonts, images and favicon support the project subdirectory.

The expected public Pages address is https://srirudratripsworkplace-glitch.github.io/Varnihka/ after GitHub reports a successful deployment. Visitors do not need your computer running or access to your network.

For a custom domain, Vercel, or root-level Sites hosting, leave `NEXT_PUBLIC_BASE_PATH` empty. Set `NEXT_PUBLIC_SITE_URL` to the deployed origin. For a GitHub project site, set the base path to `/Varnihka` and the site URL to the full project URL. Values are applied at build time.

## Configuration

| Variable | Default / purpose |
| --- | --- |
| `NEXT_PUBLIC_BUSINESS_WHATSAPP` | `917207887445` |
| `NEXT_PUBLIC_BUSINESS_PHONE` | `+917207887445` |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Empty until an official email is provided |
| `NEXT_PUBLIC_API_BASE_URL` | Same-origin API path, `/api` (the deployment server proxies API requests) |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, supplied automatically by Pages workflow |
| `NEXT_PUBLIC_BASE_PATH` | Empty for root hosting, `/Varnihka` for GitHub Pages |

## Validation

`npm test` checks input validation and WhatsApp message formatting; archived SQL access rules are also exercised in an in-memory PostgreSQL engine without a database service. `scripts/browser-qa.mjs` checks buyer/seller/contact/site-visit WhatsApp handoffs, privacy and responsive navigation. WhatsApp is intercepted during QA so no real messages are sent. It asserts there are no enquiry HTTP writes, storage uploads, cookies, localStorage or sessionStorage.

`node scripts/responsive-qa.mjs` checks the main pages at 11 widths from 320px to 1920px. Run against a served static export and set `QA_BASE_URL` for the correct port and optional base path. `CHROME_PATH` selects the local Chrome executable.

Photography loads from Unsplash and fonts from Google Fonts. Sample property galleries are visual examples and do not claim to represent verified Indian property listings. The privacy page describes the actual WhatsApp-only flow.
