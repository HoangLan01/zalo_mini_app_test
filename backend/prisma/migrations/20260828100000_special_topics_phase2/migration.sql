CREATE TYPE "SpecialTopicStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED');
CREATE TYPE "SpecialTopicAttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'EXPIRED');

CREATE TABLE "departments" (
  "id" TEXT NOT NULL,
  "code" VARCHAR(50),
  "name" VARCHAR(255) NOT NULL,
  "normalizedName" VARCHAR(255) NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topics" (
  "id" TEXT NOT NULL,
  "slug" VARCHAR(120) NOT NULL,
  "title" VARCHAR(255) NOT NULL,
  "description" TEXT,
  "status" "SpecialTopicStatus" NOT NULL DEFAULT 'DRAFT',
  "version" INTEGER NOT NULL DEFAULT 1,
  "order" INTEGER NOT NULL DEFAULT 0,
  "allowRetake" BOOLEAN NOT NULL DEFAULT true,
  "timeLimitSeconds" INTEGER,
  "opensAt" TIMESTAMPTZ(6),
  "closesAt" TIMESTAMPTZ(6),
  "publishedAt" TIMESTAMPTZ(6),
  "closedAt" TIMESTAMPTZ(6),
  "archivedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "special_topics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topic_questions" (
  "id" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "points" INTEGER NOT NULL DEFAULT 1,
  "order" INTEGER NOT NULL DEFAULT 0,
  "explanation" TEXT,
  "archivedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "special_topic_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topic_options" (
  "id" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  "archivedAt" TIMESTAMPTZ(6),
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "special_topic_options_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topic_participants" (
  "id" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "departmentId" TEXT NOT NULL,
  "fullName" VARCHAR(100) NOT NULL,
  "normalizedName" VARCHAR(100) NOT NULL,
  "departmentNameSnapshot" VARCHAR(255) NOT NULL,
  "accessTokenHash" VARCHAR(64) NOT NULL,
  "consentAcceptedAt" TIMESTAMPTZ(6) NOT NULL,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "special_topic_participants_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topic_attempts" (
  "id" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "clientAttemptId" VARCHAR(64) NOT NULL,
  "topicVersion" INTEGER NOT NULL,
  "score" INTEGER NOT NULL DEFAULT 0,
  "maxScore" INTEGER NOT NULL DEFAULT 0,
  "timeTaken" INTEGER NOT NULL DEFAULT 0,
  "status" "SpecialTopicAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
  "startedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "submittedAt" TIMESTAMPTZ(6),
  CONSTRAINT "special_topic_attempts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "special_topic_answers" (
  "id" TEXT NOT NULL,
  "attemptId" TEXT NOT NULL,
  "questionId" TEXT NOT NULL,
  "selectedOptionId" TEXT,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  "pointsAwarded" INTEGER NOT NULL DEFAULT 0,
  "questionContent" TEXT NOT NULL,
  "selectedOptionContent" TEXT,
  "correctOptionContent" TEXT,
  "explanation" TEXT,
  "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "special_topic_answers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "departments_code_key" ON "departments"("code");
CREATE UNIQUE INDEX "departments_normalizedName_key" ON "departments"("normalizedName");
CREATE INDEX "departments_isActive_order_name_idx" ON "departments"("isActive", "order", "name");

CREATE UNIQUE INDEX "special_topics_slug_key" ON "special_topics"("slug");
CREATE INDEX "special_topics_status_archivedAt_opensAt_closesAt_idx" ON "special_topics"("status", "archivedAt", "opensAt", "closesAt");
CREATE INDEX "special_topics_order_createdAt_idx" ON "special_topics"("order", "createdAt" DESC);

CREATE INDEX "special_topic_questions_topicId_archivedAt_order_idx" ON "special_topic_questions"("topicId", "archivedAt", "order");
CREATE INDEX "special_topic_options_questionId_archivedAt_order_idx" ON "special_topic_options"("questionId", "archivedAt", "order");

CREATE UNIQUE INDEX "special_topic_participants_accessTokenHash_key" ON "special_topic_participants"("accessTokenHash");
CREATE INDEX "special_topic_participants_topicId_departmentId_normalizedName_idx" ON "special_topic_participants"("topicId", "departmentId", "normalizedName");
CREATE INDEX "special_topic_participants_createdAt_idx" ON "special_topic_participants"("createdAt" DESC);

CREATE INDEX "special_topic_attempts_topicId_status_submittedAt_idx" ON "special_topic_attempts"("topicId", "status", "submittedAt");
CREATE INDEX "special_topic_attempts_participantId_startedAt_idx" ON "special_topic_attempts"("participantId", "startedAt" DESC);
CREATE INDEX "special_topic_attempts_topicId_score_timeTaken_submittedAt_idx" ON "special_topic_attempts"("topicId", "score" DESC, "timeTaken", "submittedAt");
CREATE UNIQUE INDEX "special_topic_attempts_clientAttemptId_key" ON "special_topic_attempts"("clientAttemptId");

CREATE INDEX "special_topic_answers_attemptId_idx" ON "special_topic_answers"("attemptId");
CREATE INDEX "special_topic_answers_questionId_idx" ON "special_topic_answers"("questionId");
CREATE UNIQUE INDEX "special_topic_answers_attemptId_questionId_key" ON "special_topic_answers"("attemptId", "questionId");

ALTER TABLE "special_topic_questions"
  ADD CONSTRAINT "special_topic_questions_topicId_fkey"
  FOREIGN KEY ("topicId") REFERENCES "special_topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_options"
  ADD CONSTRAINT "special_topic_options_questionId_fkey"
  FOREIGN KEY ("questionId") REFERENCES "special_topic_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_participants"
  ADD CONSTRAINT "special_topic_participants_topicId_fkey"
  FOREIGN KEY ("topicId") REFERENCES "special_topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_participants"
  ADD CONSTRAINT "special_topic_participants_departmentId_fkey"
  FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_attempts"
  ADD CONSTRAINT "special_topic_attempts_topicId_fkey"
  FOREIGN KEY ("topicId") REFERENCES "special_topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_attempts"
  ADD CONSTRAINT "special_topic_attempts_participantId_fkey"
  FOREIGN KEY ("participantId") REFERENCES "special_topic_participants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_answers"
  ADD CONSTRAINT "special_topic_answers_attemptId_fkey"
  FOREIGN KEY ("attemptId") REFERENCES "special_topic_attempts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_answers"
  ADD CONSTRAINT "special_topic_answers_questionId_fkey"
  FOREIGN KEY ("questionId") REFERENCES "special_topic_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "special_topic_answers"
  ADD CONSTRAINT "special_topic_answers_selectedOptionId_fkey"
  FOREIGN KEY ("selectedOptionId") REFERENCES "special_topic_options"("id") ON DELETE SET NULL ON UPDATE CASCADE;
