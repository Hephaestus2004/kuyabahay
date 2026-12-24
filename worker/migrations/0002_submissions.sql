CREATE TABLE inquiries (
  id INTEGER PRIMARY KEY,
  inquiry_id TEXT NOT NULL UNIQUE,
  data TEXT NOT NULL
);

CREATE TABLE subscribers (
  email TEXT PRIMARY KEY
);

-- Abort the migration if legacy data cannot be copied without loss.
CREATE TABLE migration_valid (valid INTEGER NOT NULL CHECK (valid = 1));
INSERT INTO migration_valid
SELECT CASE WHEN (json_type(data, '$.inquiries') IS NULL OR json_type(data, '$.inquiries') = 'array')
  AND (json_type(data, '$.subscribers') IS NULL OR json_type(data, '$.subscribers') = 'array')
  AND NOT EXISTS (SELECT 1 FROM json_each(data, '$.inquiries')
    WHERE CASE WHEN type = 'object' THEN json_type(value, '$.id') IS NOT 'text'
      OR json_extract(value, '$.id') = '' ELSE 1 END)
  AND NOT EXISTS (SELECT 1 FROM json_each(data, '$.subscribers') WHERE type != 'text')
  THEN 1 ELSE 0 END
FROM cms_state WHERE id = 1;

-- Legacy inquiries were stored newest first. Preserve that order by inserting oldest first.
INSERT INTO inquiries (inquiry_id, data)
SELECT json_extract(value, '$.id'), value
FROM cms_state, json_each(cms_state.data, '$.inquiries')
WHERE cms_state.id = 1
ORDER BY CAST(json_each.key AS INTEGER) DESC;

INSERT INTO subscribers (email)
SELECT value FROM cms_state, json_each(cms_state.data, '$.subscribers')
WHERE cms_state.id = 1;

-- Stale editor revisions cannot overwrite content from before migration.
UPDATE cms_state
SET data = json_remove(data, '$.inquiries', '$.subscribers'), revision = revision + 1
WHERE id = 1;
DROP TABLE migration_valid;
