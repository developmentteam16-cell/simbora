# Hostinger deployment

Targets Hostinger Premium shared hosting with PHP 8.2+, Apache and MySQL. Node is needed only to build the static frontend locally.

1. In hPanel create a MySQL database and dedicated user, and grant database access.
2. Import `database/migrations/001_initial.sql` in phpMyAdmin. Do not add sample properties to production.
3. Upload the PHP application with `backend/public` as the API document root, or map `/api` to it. Keep `backend/src`, `backend/bin` and configuration outside `public_html` where possible.
4. Configure PHP environment values for `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `APP_ORIGIN`, and session/upload settings. Use the HTTPS site origin. Never place secrets in the frontend build.
5. Set the frontend API base URL to `/api`, build locally using `npm run build`, and upload `out/` to `public_html`.
6. Enable Apache `mod_rewrite`; `backend/public/.htaccess` routes API requests to `index.php`. If separately hosted, configure a host rewrite from `/api/*` to the PHP document root.
7. Provide a writable image directory mapped to `/uploads`. Apply `uploads/.htaccess` or equivalent rules to disable script execution. Grant write access only to the PHP account.
8. Create the first admin with SSH/CLI: set `LANDCART_INITIAL_ADMIN_PASSWORD` to a unique password of 14+ characters in that process, then run `php backend/bin/create-admin.php admin@example.com 'Administrator'`. It is CLI-only and stores a hash. Remove the temporary variable afterward.
9. Over HTTPS verify `GET /api/csrf`, login/logout, property filters, enquiry submissions and image uploads. Review PHP logs and confirm no credentials are logged.

Confirm that the target Hostinger account provides PHP 8.2+, MySQL, SSH/CLI access and environment variable support before deployment. If CLI is unavailable, create the initial account from a trusted local CLI against the database; never add a default password or public setup route.
