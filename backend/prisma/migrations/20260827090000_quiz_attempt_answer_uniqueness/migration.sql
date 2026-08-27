-- Keep the newest answer if an earlier concurrent submission created duplicates.
WITH ranked_answers AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (
      PARTITION BY "attemptId", "questionId"
      ORDER BY "createdAt" DESC, "id" DESC
    ) AS row_number
  FROM "quiz_attempt_answers"
)
DELETE FROM "quiz_attempt_answers"
WHERE "id" IN (
  SELECT "id"
  FROM ranked_answers
  WHERE row_number > 1
);

CREATE UNIQUE INDEX "quiz_attempt_answers_attemptId_questionId_key"
ON "quiz_attempt_answers"("attemptId", "questionId");
