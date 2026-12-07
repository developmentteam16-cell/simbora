-- Builder application and project moderation workflow; apply after migration 003.
ALTER TABLE builders
 ADD COLUMN account_status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
 ADD COLUMN reviewed_at DATETIME NULL,
 ADD COLUMN review_notes VARCHAR(1000) NULL,
 ADD INDEX idx_builder_review(account_status,created_at);

ALTER TABLE properties
 ADD COLUMN review_status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
 ADD COLUMN review_notes VARCHAR(1000) NULL,
 ADD COLUMN reviewed_at DATETIME NULL,
 ADD INDEX idx_property_review(review_status,created_at);

-- Keep only the existing presentation account and its explicitly labeled demo listings public.
UPDATE builders SET account_status='Approved' WHERE email='demo-builder@example.invalid';
UPDATE properties SET review_status='Approved' WHERE launch_status='Demo';
