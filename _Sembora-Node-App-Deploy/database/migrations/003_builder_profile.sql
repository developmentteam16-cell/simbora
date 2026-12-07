-- Builder public profile fields; apply after 002_builder_projects.sql.
ALTER TABLE builders
 ADD COLUMN tagline VARCHAR(180) NULL AFTER company_name,
 ADD COLUMN description TEXT NULL AFTER tagline,
 ADD COLUMN website_url VARCHAR(255) NULL AFTER description,
 ADD COLUMN logo_path VARCHAR(500) NULL AFTER website_url;
