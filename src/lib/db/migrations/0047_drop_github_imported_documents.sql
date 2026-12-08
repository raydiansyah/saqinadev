-- v1 removed the GitHub import and sync. Files it copied into projects stay behind as documents
-- named "<file> (GitHub)" with a "repo-" slug. Remove them, with their versions and signatures
-- (cascade) and the activity lines about them. A PRD that was promoted from one has another
-- slug and a plain title, so it is kept.
WITH gone AS (
  DELETE FROM "documents"
  WHERE "slug" LIKE 'repo-%' AND "title" LIKE '% (GitHub)'
  RETURNING "id"
)
DELETE FROM "activities"
WHERE "entity_type" = 'document' AND "entity_id"::text IN (SELECT "id"::text FROM gone);
