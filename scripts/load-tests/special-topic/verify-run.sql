\if :{?run_id}
\else
  \echo 'Thiếu biến run_id. Dùng: psql ... -v run_id=YYYYMMDD-HHMM'
  \quit 2
\endif

\set name_pattern 'K6 P05 ' :run_id ' %'

BEGIN READ ONLY;

SELECT
  :'run_id' AS run_id,
  COUNT(DISTINCT p.id) AS participants,
  COUNT(DISTINCT a.id) AS attempts,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status IN ('SUBMITTED', 'EXPIRED')) AS submitted_attempts,
  COUNT(DISTINCT a.id) FILTER (WHERE a.status = 'IN_PROGRESS') AS in_progress_attempts,
  COUNT(ans.id) AS answer_rows
FROM special_topic_participants p
LEFT JOIN special_topic_attempts a ON a."participantId" = p.id
LEFT JOIN special_topic_answers ans ON ans."attemptId" = a.id
WHERE p."fullName" LIKE :'name_pattern';

SELECT COUNT(*) AS duplicate_attempt_question_groups
FROM (
  SELECT ans."attemptId", ans."questionId"
  FROM special_topic_answers ans
  JOIN special_topic_attempts a ON a.id = ans."attemptId"
  JOIN special_topic_participants p ON p.id = a."participantId"
  WHERE p."fullName" LIKE :'name_pattern'
  GROUP BY ans."attemptId", ans."questionId"
  HAVING COUNT(*) > 1
) duplicates;

SELECT
  a.status,
  COUNT(*) AS attempts,
  MIN(a."timeTaken") AS min_time_seconds,
  MAX(a."timeTaken") AS max_time_seconds,
  ROUND(AVG(a."timeTaken")::numeric, 2) AS avg_time_seconds
FROM special_topic_attempts a
JOIN special_topic_participants p ON p.id = a."participantId"
WHERE p."fullName" LIKE :'name_pattern'
GROUP BY a.status
ORDER BY a.status;

COMMIT;

