-- Configurable defaults only; no sample properties or admin credentials.
INSERT INTO website_settings(setting_key,setting_value) VALUES
('business_name','Varnika Properties'),('website_name','Landcart'),
('hero_heading','Find a place for what comes next.'),('hero_description','Thoughtful property guidance from Varnika Properties.')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);
