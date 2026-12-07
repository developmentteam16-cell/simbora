# Local development

The existing website uses Next.js 15 and React 19 and exports static files to `out/`. Install Node.js 22+, run `npm install`, then `npm run dev`; build with `npm run build`.

For local public-site development, the Node API uses MySQL 8 through the `mysql2` driver. Copy `backend/.env.example` to `backend/.env` and set the local MySQL credentials there. Set `NEXT_PUBLIC_API_BASE_URL=/api` in the root `.env.local`; the Next.js development server proxies `/api` and `/uploads` to the local API, so phones on the same network use the site host instead of their own `127.0.0.1`. Run `npm run api` and `npm run dev` in separate terminals. The API health check is `http://127.0.0.1:8001/api/health` on the development computer.

The Node API now handles builder registration and login, builder project submissions, and admin review of builder applications and projects. New builder accounts and all new listings remain unpublished until an admin approves them. Create the Node admin account with the `admin:setup` instructions in `DATABASE_SETUP.md`.

The production backend uses PHP/MySQL, not Supabase. The existing React frontend is still a Next.js static export and needs migration before it matches the requested Vite stack.
