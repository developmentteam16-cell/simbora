# Admin guide

Create the initial account with the CLI procedure in the deployment guide. Admin REST routes require a PHP session and CSRF token: call `GET /api/csrf`, sign in at `POST /api/admin/login`, then send the token in `X-CSRF-Token` on write requests.

API groups cover dashboard metrics, property create/update/delete and image upload, enquiry search/status, review moderation and website settings. Public properties include only published Buy listings. Under ₹99 lakh uses the strict database condition `price < 9900000`.
