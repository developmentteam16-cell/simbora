# Database setup

1. Create a MySQL 8 database named `landcart_db` and a dedicated database user with access only to that database.
2. Import `database/migrations/001_initial.sql` with phpMyAdmin or the MySQL client.
3. Import `database/migrations/002_builder_projects.sql` to add builder records, project ownership, daily view metrics, and site visit records.
4. Import `database/migrations/003_builder_profile.sql` to add public builder profile fields.
5. Import `database/migrations/004_builder_approval_workflow.sql` to add builder and project review states.
6. Optionally import `database/seeders/development.sql`. It contains configurable brand defaults.
7. Configure MySQL credentials and a stable `SESSION_SECRET` in the ignored `backend/.env` file and the frontend API URL in `.env.local`.
8. Run `npm run seed:demo` to add clearly marked demo listings, sample images, and a demo builder profile. The script can be rerun safely.
9. Create or reset the Node admin account by setting `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (12+ characters) in a terminal and running `npm run admin:setup`. Then use `/admin/login/`.

The migrations define the relational schema, foreign keys and search indexes. MySQL 8.0.16 or later is recommended for enforced `CHECK` constraints. Apply migrations 001 through 004 in order. Demo inventory and sample enquiry metrics are explicitly labeled and should be removed or replaced before launch.
