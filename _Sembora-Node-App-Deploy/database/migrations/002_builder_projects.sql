-- Builder portal foundation for the project marketplace.
-- Apply after 001_initial.sql on MySQL 8.0.16+.
CREATE TABLE builders (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(160) NOT NULL,
 company_name VARCHAR(180) NOT NULL,
 email VARCHAR(254) NOT NULL UNIQUE,
 phone VARCHAR(24) NOT NULL,
 password_hash VARCHAR(255) NOT NULL,
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 verified_at DATETIME NULL,
 last_login DATETIME NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE properties
 ADD COLUMN builder_id BIGINT UNSIGNED NULL AFTER property_reference,
 ADD COLUMN launch_status VARCHAR(40) NULL,
 ADD COLUMN possession_date DATE NULL,
 ADD CONSTRAINT fk_properties_builder FOREIGN KEY(builder_id) REFERENCES builders(id) ON DELETE SET NULL,
 ADD INDEX idx_builder_projects(builder_id,status,created_at);

CREATE TABLE property_views (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 property_id BIGINT UNSIGNED NOT NULL,
 viewed_on DATE NOT NULL,
 view_count INT UNSIGNED NOT NULL DEFAULT 0,
 UNIQUE KEY uq_property_view_day(property_id,viewed_on),
 CONSTRAINT fk_views_property FOREIGN KEY(property_id) REFERENCES properties(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE site_visits (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 property_id BIGINT UNSIGNED NULL,
 builder_id BIGINT UNSIGNED NULL,
 customer_name VARCHAR(120) NOT NULL,
 phone VARCHAR(24) NOT NULL,
 email VARCHAR(254) NULL,
 preferred_date DATE NULL,
 preferred_time VARCHAR(40) NULL,
 status ENUM('New','Confirmed','Completed','Cancelled') NOT NULL DEFAULT 'New',
 notes TEXT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_visits_property FOREIGN KEY(property_id) REFERENCES properties(id) ON DELETE SET NULL,
 CONSTRAINT fk_visits_builder FOREIGN KEY(builder_id) REFERENCES builders(id) ON DELETE SET NULL,
 INDEX idx_builder_visits(builder_id,status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
