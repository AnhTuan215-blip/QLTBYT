ALTER TABLE assets ADD COLUMN drive_link TEXT DEFAULT '';
ALTER TABLE inspection ADD COLUMN asset_code TEXT DEFAULT '';

UPDATE inspection
SET asset_code = COALESCE(
  (SELECT code FROM assets WHERE LOWER(TRIM(assets.name)) = LOWER(TRIM(inspection.name)) LIMIT 1),
  ''
)
WHERE COALESCE(asset_code, '') = '';
