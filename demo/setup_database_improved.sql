-- ScreenFlow Database Setup Script
-- This script creates all tables and inserts seed data
-- Run this in the 'postgres' database (or your target database)
--
-- IMPORTANT: If you get "permission denied for schema public" error:
-- 1. Run fix_permissions.sql first (as postgres superuser), OR
-- 2. Use the postgres superuser account to run this script
-- 3. Or ask your Cloud SQL admin to grant CREATE privileges

-- Note: UUID extension is not needed as we use TEXT for IDs and insert UUIDs as strings
-- If you need UUID generation in the database, ask your Cloud SQL admin to enable it:
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- GRANT PERMISSIONS (if you have superuser access)
-- ============================================
-- Uncomment these lines if you're running as postgres superuser:
-- GRANT CREATE ON SCHEMA public TO PUBLIC;
-- GRANT ALL ON SCHEMA public TO PUBLIC;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO PUBLIC;

-- ============================================
-- DROP EXISTING TABLES (if they exist)
-- ============================================
-- Uncomment the following lines if you want to start fresh
-- DROP TABLE IF EXISTS "Response" CASCADE;
-- DROP TABLE IF EXISTS "Report" CASCADE;
-- DROP TABLE IF EXISTS "Question" CASCADE;
-- DROP TABLE IF EXISTS "Candidate" CASCADE;
-- DROP TABLE IF EXISTS "Assessment" CASCADE;
-- DROP TABLE IF EXISTS "Admin" CASCADE;
-- DROP TABLE IF EXISTS "AuditLog" CASCADE;

-- ============================================
-- CREATE TABLES
-- ============================================

-- CreateTable
CREATE TABLE IF NOT EXISTS "Assessment" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "track" TEXT NOT NULL,
    "seniority" TEXT NOT NULL,
    "experience" TEXT NOT NULL,
    "timeMinutes" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "skills" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'published',
    "passThreshold" DOUBLE PRECISION NOT NULL DEFAULT 60,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Question" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "options" JSONB,
    "correctAnswer" TEXT,
    "rubric" TEXT,
    "keyPoints" TEXT[],
    "starterCode" TEXT,
    "language" TEXT,
    "points" INTEGER NOT NULL DEFAULT 10,
    "orderIndex" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Candidate" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "accessToken" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'not_started',
    "startedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),
    "timeRemaining" INTEGER,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Response" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answer" TEXT,
    "codeSubmission" TEXT,
    "language" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Response_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Report" (
    "id" TEXT NOT NULL,
    "candidateId" TEXT NOT NULL,
    "mcqScore" DOUBLE PRECISION NOT NULL,
    "mcqTotal" INTEGER NOT NULL,
    "shortAnswerScore" DOUBLE PRECISION NOT NULL,
    "shortAnswerTotal" INTEGER NOT NULL,
    "codingScore" DOUBLE PRECISION NOT NULL,
    "codingTotal" INTEGER NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL,
    "percentage" DOUBLE PRECISION NOT NULL,
    "passed" BOOLEAN NOT NULL,
    "grade" TEXT NOT NULL,
    "questionScores" JSONB NOT NULL,
    "aiFeedback" JSONB,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "details" JSONB,
    "userId" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- ============================================
-- GRANT PRIVILEGES ON TABLES
-- ============================================
-- Grant all privileges so any user can insert/update/delete
GRANT ALL PRIVILEGES ON TABLE "Assessment" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "Question" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "Candidate" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "Response" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "Report" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "Admin" TO PUBLIC;
GRANT ALL PRIVILEGES ON TABLE "AuditLog" TO PUBLIC;

-- ============================================
-- CREATE INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS "Assessment_role_idx" ON "Assessment"("role");
CREATE INDEX IF NOT EXISTS "Assessment_status_idx" ON "Assessment"("status");
CREATE INDEX IF NOT EXISTS "Question_assessmentId_idx" ON "Question"("assessmentId");
CREATE UNIQUE INDEX IF NOT EXISTS "Candidate_accessToken_key" ON "Candidate"("accessToken");
CREATE INDEX IF NOT EXISTS "Candidate_accessToken_idx" ON "Candidate"("accessToken");
CREATE INDEX IF NOT EXISTS "Candidate_email_idx" ON "Candidate"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "Candidate_assessmentId_email_key" ON "Candidate"("assessmentId", "email");
CREATE INDEX IF NOT EXISTS "Response_candidateId_idx" ON "Response"("candidateId");
CREATE UNIQUE INDEX IF NOT EXISTS "Response_candidateId_questionId_key" ON "Response"("candidateId", "questionId");
CREATE UNIQUE INDEX IF NOT EXISTS "Report_candidateId_key" ON "Report"("candidateId");
CREATE INDEX IF NOT EXISTS "Report_passed_idx" ON "Report"("passed");
CREATE INDEX IF NOT EXISTS "Report_generatedAt_idx" ON "Report"("generatedAt");
CREATE UNIQUE INDEX IF NOT EXISTS "Admin_email_key" ON "Admin"("email");
CREATE INDEX IF NOT EXISTS "AuditLog_action_idx" ON "AuditLog"("action");
CREATE INDEX IF NOT EXISTS "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- ============================================
-- CREATE FOREIGN KEYS
-- ============================================

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Question_assessmentId_fkey'
    ) THEN
        ALTER TABLE "Question" ADD CONSTRAINT "Question_assessmentId_fkey" 
        FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Candidate_assessmentId_fkey'
    ) THEN
        ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_assessmentId_fkey" 
        FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Response_candidateId_fkey'
    ) THEN
        ALTER TABLE "Response" ADD CONSTRAINT "Response_candidateId_fkey" 
        FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Response_questionId_fkey'
    ) THEN
        ALTER TABLE "Response" ADD CONSTRAINT "Response_questionId_fkey" 
        FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Report_candidateId_fkey'
    ) THEN
        ALTER TABLE "Report" ADD CONSTRAINT "Report_candidateId_fkey" 
        FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- ============================================
-- SEED DATA
-- ============================================

-- ScreenFlow Database Seed Data for Cloud SQL
-- Generated for Firebase Data Connect
-- Import this file into Cloud SQL to seed the database

-- ============================================
-- Admin User
-- ============================================
INSERT INTO "Admin" (id, email, "passwordHash", name, "createdAt") 
VALUES ('9e8d6404-e00b-4fa6-84c5-363986da1c6a', 'admin@screenflow.com', '$2a$10$Z5XbG50S2koXALQAZMmCIehZeKfEmfUOzuJNWsqnpYcL5ulnW0VgC', 'Admin User', NOW())
ON CONFLICT (email) DO NOTHING;

-- ============================================
-- Assessments
-- ============================================

-- Assessment: Frontend Developer Assessment
INSERT INTO "Assessment" (id, title, role, track, seniority, experience, "timeMinutes", description, skills, status, "passThreshold", "createdAt", "updatedAt") VALUES (
  'fe-sde2',
  'Frontend Developer Assessment',
  'fe-sde2',
  'frontend',
  'mid',
  '5-10 years',
  45,
  'Assessment for Frontend Developer position focusing on React.js, Redux, JavaScript ES6+, and performance optimization.',
  '{React.js,Redux,JavaScript ES6+,CSS3,Micro Frontend,Performance}',
  'published',
  60.0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  skills = EXCLUDED.skills,
  "updatedAt" = NOW();

-- Questions for Frontend Developer Assessment
INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'dac15c01-68d9-4839-af5e-d85b39591ec7',
  'fe-sde2',
  'mcq',
  'In Redux, which of the following correctly describes the data flow pattern?',
  '[{"id":"a","text":"View → Reducer → Action → Store → View","isCorrect":false},{"id":"b","text":"View → Action → Reducer → Store → View","isCorrect":true},{"id":"c","text":"Store → Action → Reducer → View → Store","isCorrect":false},{"id":"d","text":"Action → View → Store → Reducer → Action","isCorrect":false}]',
  'b',
  NULL,
  '{view,action,reducer,store,unidirectional}',
  NULL,
  NULL,
  10,
  1,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '9d9aff68-7869-42ec-80bf-bb4f6a0efcef',
  'fe-sde2',
  'mcq',
  'Which React hook should you use to memoize an expensive calculation that depends on specific values?',
  '[{"id":"a","text":"useCallback","isCorrect":false},{"id":"b","text":"useMemo","isCorrect":true},{"id":"c","text":"useEffect","isCorrect":false},{"id":"d","text":"useRef","isCorrect":false}]',
  'b',
  NULL,
  '{useMemo,memoize,expensive,calculation,dependencies}',
  NULL,
  NULL,
  10,
  2,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'effaa7df-5e6f-479b-8e1a-088527c21fa9',
  'fe-sde2',
  'mcq',
  'In CSS Grid, which property is used to define the gap between grid items?',
  '[{"id":"a","text":"grid-spacing","isCorrect":false},{"id":"b","text":"grid-gap or gap","isCorrect":true},{"id":"c","text":"grid-margin","isCorrect":false},{"id":"d","text":"grid-padding","isCorrect":false}]',
  'b',
  NULL,
  '{gap,grid-gap,spacing,grid}',
  NULL,
  NULL,
  10,
  3,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '78a4fdfd-17c4-4b75-9d2a-c20227df6bcd',
  'fe-sde2',
  'mcq',
  'Which of the following is a key benefit of Micro Frontend architecture?',
  '[{"id":"a","text":"Single codebase for easier debugging","isCorrect":false},{"id":"b","text":"Independent deployment and team autonomy for different modules","isCorrect":true},{"id":"c","text":"Reduced bundle size by combining all modules","isCorrect":false},{"id":"d","text":"Elimination of cross-browser compatibility issues","isCorrect":false}]',
  'b',
  NULL,
  '{independent,deployment,autonomy,modules,teams}',
  NULL,
  NULL,
  10,
  4,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '4f83d9b7-fc50-4ffd-a733-81db70317bab',
  'fe-sde2',
  'mcq',
  'What is the output of the following ES6 code?\n```javascript\nconst arr = [1, 2, 3];\nconst [a, ...rest] = arr;\nconsole.log(rest);\n```',
  '[{"id":"a","text":"[1]","isCorrect":false},{"id":"b","text":"[2, 3]","isCorrect":true},{"id":"c","text":"[1, 2, 3]","isCorrect":false},{"id":"d","text":"undefined","isCorrect":false}]',
  'b',
  NULL,
  '{destructuring,rest,spread,array}',
  NULL,
  NULL,
  10,
  5,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'f725c209-fa89-4efd-9cb1-1621386af8d1',
  'fe-sde2',
  'short_answer',
  'Explain the difference between controlled and uncontrolled components in React. When would you use each approach? Provide examples.',
  NULL,
  NULL,
  'Evaluate for: 1) Clear definition of controlled (React state manages value) vs uncontrolled (DOM manages value), 2) Mention of value prop and onChange for controlled, 3) Mention of refs for uncontrolled, 4) Use cases: controlled for validation/dynamic forms, uncontrolled for simple forms/file inputs, 5) Code examples or clear descriptions.',
  '{controlled,uncontrolled,state,ref,onChange,value,form,validation,DOM}',
  NULL,
  NULL,
  20,
  6,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '8e15adb9-001e-4d31-90ae-03daba550853',
  'fe-sde2',
  'short_answer',
  'A React application is experiencing slow performance with a product listing page that renders 1000+ items. Users report lag when scrolling and filtering. Describe your approach to diagnose and fix these performance issues.',
  NULL,
  NULL,
  'Evaluate for: 1) Virtualization (react-window/react-virtualized), 2) React DevTools Profiler usage, 3) Memoization (useMemo, useCallback, React.memo), 4) Debouncing/throttling for filters, 5) Pagination or infinite scroll alternatives, 6) Code splitting and lazy loading.',
  '{virtualization,react-window,useMemo,useCallback,memo,profiler,debounce,pagination,lazy,performance}',
  NULL,
  NULL,
  20,
  7,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'b658c2bf-c63b-4414-8c42-6f0e8831cfba',
  'fe-sde2',
  'coding',
  'Implement a custom React hook `useDebounce(value, delay)` that debounces a value. This is commonly used for search inputs to avoid making API calls on every keystroke.\n\nRequirements:\n1. Accept a value and delay in milliseconds\n2. Return the debounced value that updates only after the specified delay\n3. If the value changes before the delay expires, the timer should reset\n4. Clean up the timeout when the component unmounts',
  NULL,
  NULL,
  'Evaluate for: 1) Correct use of useState to store debounced value, 2) useEffect with proper dependency array, 3) setTimeout for delay, 4) clearTimeout for cleanup and reset, 5) Return statement for debounced value, 6) Clean code structure.',
  '{useState,useEffect,setTimeout,clearTimeout,cleanup,return,debounce,delay}',
  'function useDebounce(value, delay) {\n  // Your implementation here\n  // Hint: Use useState and useEffect\n  \n}\n\n// Test: This should log the value only after 500ms of no changes\n// const debouncedValue = useDebounce(searchTerm, 500);',
  'javascript',
  30,
  8,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Assessment: Backend Developer Assessment
INSERT INTO "Assessment" (id, title, role, track, seniority, experience, "timeMinutes", description, skills, status, "passThreshold", "createdAt", "updatedAt") VALUES (
  'be-sde2',
  'Backend Developer Assessment',
  'be-sde2',
  'backend',
  'mid',
  '3-6 years',
  45,
  'Assessment for Backend Developer position focusing on Java/Node.js, databases, Kafka, Redis, and microservices.',
  '{Java/Node.js,PostgreSQL,MongoDB,Kafka,Redis,Microservices}',
  'published',
  60.0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  skills = EXCLUDED.skills,
  "updatedAt" = NOW();

-- Questions for Backend Developer Assessment
INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '089088b4-1555-4f0a-b1c1-3d06f66fd9df',
  'be-sde2',
  'mcq',
  'In Apache Kafka, what is the purpose of a Consumer Group?',
  '[{"id":"a","text":"To store messages persistently","isCorrect":false},{"id":"b","text":"To allow multiple consumers to read from the same topic with load balancing and fault tolerance","isCorrect":true},{"id":"c","text":"To encrypt messages in transit","isCorrect":false},{"id":"d","text":"To compress messages for storage","isCorrect":false}]',
  'b',
  NULL,
  '{consumer group,load balancing,fault tolerance,partition,offset}',
  NULL,
  NULL,
  10,
  1,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'ee87ac77-af91-4b92-908a-758a0e1c185d',
  'be-sde2',
  'mcq',
  'Which Redis eviction policy removes the least recently used keys when memory is full?',
  '[{"id":"a","text":"volatile-ttl","isCorrect":false},{"id":"b","text":"allkeys-random","isCorrect":false},{"id":"c","text":"allkeys-lru","isCorrect":true},{"id":"d","text":"noeviction","isCorrect":false}]',
  'c',
  NULL,
  '{lru,eviction,memory,allkeys,cache}',
  NULL,
  NULL,
  10,
  2,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '2b861bf6-2877-4e3e-bc7b-c6359ec12331',
  'be-sde2',
  'mcq',
  'Which design pattern is best suited for creating objects without specifying the exact class to instantiate?',
  '[{"id":"a","text":"Singleton Pattern","isCorrect":false},{"id":"b","text":"Factory Pattern","isCorrect":true},{"id":"c","text":"Observer Pattern","isCorrect":false},{"id":"d","text":"Strategy Pattern","isCorrect":false}]',
  'b',
  NULL,
  '{factory,creational,instantiate,object creation,abstraction}',
  NULL,
  NULL,
  10,
  3,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'b1dafea6-2814-4b79-a043-e42edb51fe9e',
  'be-sde2',
  'mcq',
  'In MongoDB, which index type is most efficient for queries that need to match on multiple fields?',
  '[{"id":"a","text":"Single field index","isCorrect":false},{"id":"b","text":"Compound index","isCorrect":true},{"id":"c","text":"Text index","isCorrect":false},{"id":"d","text":"Hashed index","isCorrect":false}]',
  'b',
  NULL,
  '{compound,index,multiple fields,query optimization}',
  NULL,
  NULL,
  10,
  4,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '93319a12-14bf-4a94-9970-e3070d8d850b',
  'be-sde2',
  'mcq',
  'Which pattern is used to handle failures gracefully in microservices by preventing cascading failures?',
  '[{"id":"a","text":"Saga Pattern","isCorrect":false},{"id":"b","text":"Circuit Breaker Pattern","isCorrect":true},{"id":"c","text":"CQRS Pattern","isCorrect":false},{"id":"d","text":"Event Sourcing Pattern","isCorrect":false}]',
  'b',
  NULL,
  '{circuit breaker,fault tolerance,cascading,resilience,fallback}',
  NULL,
  NULL,
  10,
  5,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'c15a6599-df9c-427a-acb2-b336f31ff2fa',
  'be-sde2',
  'short_answer',
  'Design an event-driven order processing system using Apache Kafka for an e-commerce platform. Explain how you would handle: (1) Order creation, (2) Payment processing, (3) Inventory updates, and (4) Notification delivery. Include error handling strategy.',
  NULL,
  NULL,
  'Evaluate for: 1) Clear topic design for each service, 2) Consumer groups for scaling, 3) Dead Letter Queue (DLQ) for failed messages, 4) Idempotent consumers for retry handling, 5) Saga or eventual consistency pattern, 6) Monitoring and alerting considerations.',
  '{topic,consumer group,dlq,dead letter,idempotent,saga,partition,offset,retry,event}',
  NULL,
  NULL,
  20,
  6,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'c20aba66-50d1-4a01-ad7a-859696a2a0ab',
  'be-sde2',
  'short_answer',
  'You need to implement a caching layer using Redis for a high-traffic product catalog API. Describe your caching strategy including: cache invalidation approach, handling cache stampede, TTL strategy, and graceful degradation on cache failures.',
  NULL,
  NULL,
  'Evaluate for: 1) Cache-aside pattern explanation, 2) TTL with jitter to prevent thundering herd, 3) Cache stampede prevention (locking or probabilistic early expiration), 4) Graceful degradation to database on failure, 5) Cache warming strategy, 6) Hit ratio monitoring.',
  '{cache-aside,ttl,jitter,stampede,lock,invalidation,fallback,warming,hit ratio,redis}',
  NULL,
  NULL,
  20,
  7,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '5923661c-a10c-4916-bd9f-350f3c160da8',
  'be-sde2',
  'coding',
  'Implement a Token Bucket rate limiter class that can be used to limit API requests.\n\nRequirements:\n1. Configurable bucket size (max tokens) and refill rate (tokens per second)\n2. `tryAcquire()` method returns true if request is allowed, false if rate limited\n3. Tokens should refill at a steady rate over time\n4. Handle edge cases (empty bucket, time-based refill)',
  NULL,
  NULL,
  'Evaluate for: 1) Proper token tracking with bucketSize, 2) Time-based refill calculation, 3) Correct tryAcquire logic, 4) Use of Date.now() or similar for timing, 5) Math.min to cap at bucket size, 6) Clean implementation.',
  '{tokens,bucket,refill,timestamp,Date.now,Math.min,rate,limit}',
  'class RateLimiter {\n  constructor({ bucketSize, refillRate }) {\n    // bucketSize: maximum tokens\n    // refillRate: tokens added per second\n    // Your implementation here\n  }\n\n  tryAcquire() {\n    // Returns true if token acquired, false if rate limited\n    // Your implementation here\n  }\n}\n\n// Test:\n// const limiter = new RateLimiter({ bucketSize: 5, refillRate: 1 });\n// limiter.tryAcquire(); // true\n// ... 5 more calls\n// limiter.tryAcquire(); // false (bucket empty)',
  'javascript',
  30,
  8,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Assessment: Senior Frontend Developer Assessment
INSERT INTO "Assessment" (id, title, role, track, seniority, experience, "timeMinutes", description, skills, status, "passThreshold", "createdAt", "updatedAt") VALUES (
  'fe-sde3',
  'Senior Frontend Developer Assessment',
  'fe-sde3',
  'frontend',
  'senior',
  '7+ years',
  60,
  'Assessment for Senior Frontend Developer position focusing on architecture, performance optimization, and advanced React patterns.',
  '{React Architecture,State Management,Performance,Micro Frontend,Testing,CI/CD}',
  'published',
  60.0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  skills = EXCLUDED.skills,
  "updatedAt" = NOW();

-- Questions for Senior Frontend Developer Assessment
INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '73097112-7b25-4ae2-9e98-92e4895e0ae9',
  'fe-sde3',
  'mcq',
  'What is the primary purpose of React''s Concurrent Mode?',
  '[{"id":"a","text":"To enable server-side rendering","isCorrect":false},{"id":"b","text":"To allow React to interrupt rendering work and prioritize urgent updates","isCorrect":true},{"id":"c","text":"To compile React code to native mobile apps","isCorrect":false},{"id":"d","text":"To enable TypeScript support","isCorrect":false}]',
  'b',
  NULL,
  '{concurrent,interrupt,prioritize,urgent,rendering}',
  NULL,
  NULL,
  10,
  1,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '6dd1434c-d7ba-49b8-bfb1-061b48e70e40',
  'fe-sde3',
  'mcq',
  'In a Micro Frontend architecture, which approach provides the best runtime isolation between micro apps?',
  '[{"id":"a","text":"NPM packages","isCorrect":false},{"id":"b","text":"iframes","isCorrect":true},{"id":"c","text":"Web Components","isCorrect":false},{"id":"d","text":"Module Federation","isCorrect":false}]',
  'b',
  NULL,
  '{iframe,isolation,sandbox,runtime,security}',
  NULL,
  NULL,
  10,
  2,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'fedafbc5-150f-4903-a5ca-5445e65740e7',
  'fe-sde3',
  'mcq',
  'Which strategy is most effective for code splitting in a large React application?',
  '[{"id":"a","text":"Split by file size only","isCorrect":false},{"id":"b","text":"Route-based splitting with React.lazy and Suspense","isCorrect":true},{"id":"c","text":"Never split code to avoid network requests","isCorrect":false},{"id":"d","text":"Split every component into separate bundles","isCorrect":false}]',
  'b',
  NULL,
  '{lazy,suspense,route,code splitting,dynamic import}',
  NULL,
  NULL,
  10,
  3,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '2d9be5b0-6368-4855-9bed-c4ece6538eb2',
  'fe-sde3',
  'mcq',
  'What is the purpose of the useTransition hook in React 18?',
  '[{"id":"a","text":"To animate component transitions","isCorrect":false},{"id":"b","text":"To mark state updates as non-urgent, keeping the UI responsive","isCorrect":true},{"id":"c","text":"To handle page navigation","isCorrect":false},{"id":"d","text":"To manage CSS transitions","isCorrect":false}]',
  'b',
  NULL,
  '{useTransition,non-urgent,responsive,concurrent,priority}',
  NULL,
  NULL,
  10,
  4,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '328981e8-8d89-4d5e-ba6f-539971e66ed8',
  'fe-sde3',
  'mcq',
  'Which testing approach provides the highest confidence for React components?',
  '[{"id":"a","text":"Unit tests only","isCorrect":false},{"id":"b","text":"Integration tests with React Testing Library","isCorrect":true},{"id":"c","text":"Snapshot tests only","isCorrect":false},{"id":"d","text":"Manual testing","isCorrect":false}]',
  'b',
  NULL,
  '{integration,testing library,user behavior,confidence,RTL}',
  NULL,
  NULL,
  10,
  5,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '53ffa29a-1053-46ec-a527-5cab26a4329d',
  'fe-sde3',
  'short_answer',
  'Design the state management architecture for a large-scale e-commerce application. Compare Redux Toolkit, Zustand, and React Query. Explain when you would use each and how they can work together.',
  NULL,
  NULL,
  'Evaluate for: 1) Clear understanding of each library purpose, 2) Redux for complex global state with middleware needs, 3) Zustand for simpler global state, 4) React Query for server state/caching, 5) How they complement each other, 6) Performance considerations.',
  '{redux,zustand,react-query,server state,client state,cache,middleware,devtools,global}',
  NULL,
  NULL,
  25,
  6,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'b200b48b-e1ad-4505-a16f-f2974021744f',
  'fe-sde3',
  'short_answer',
  'You need to implement a Micro Frontend architecture for a platform with 5 teams working on different features. Describe your approach including: module federation setup, shared dependencies, routing, and communication between micro apps.',
  NULL,
  NULL,
  'Evaluate for: 1) Webpack Module Federation explanation, 2) Shared React/vendor bundles strategy, 3) Shell app routing approach, 4) Event bus or custom events for communication, 5) Independent deployment strategy, 6) Versioning and compatibility.',
  '{module federation,webpack,shell,routing,event,shared,deploy,version,communication,host}',
  NULL,
  NULL,
  25,
  7,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '76097329-ae4b-4731-abe4-d8d6fd1545a4',
  'fe-sde3',
  'coding',
  'Implement a custom hook `useInfiniteScroll` that handles infinite scrolling for a list. The hook should:\n\n1. Accept a callback function to load more data\n2. Use Intersection Observer for efficient scroll detection\n3. Handle loading states\n4. Support a threshold for triggering early loads\n5. Clean up observers on unmount',
  NULL,
  NULL,
  'Evaluate for: 1) IntersectionObserver usage, 2) useRef for element reference, 3) useCallback for stable callback, 4) useEffect with proper cleanup, 5) Loading state management, 6) Threshold and rootMargin options.',
  '{IntersectionObserver,useRef,useCallback,useEffect,cleanup,threshold,loading,observe,disconnect}',
  'function useInfiniteScroll(loadMore, options = {}) {\n  // options: { threshold: 0.5, rootMargin: ''100px'' }\n  // Your implementation here\n  // Return: { ref, isLoading, hasMore }\n  \n}\n\n// Usage:\n// const { ref, isLoading } = useInfiniteScroll(fetchNextPage);\n// <div ref={ref}>Loading trigger</div>',
  'javascript',
  30,
  8,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Assessment: Senior Backend Developer Assessment
INSERT INTO "Assessment" (id, title, role, track, seniority, experience, "timeMinutes", description, skills, status, "passThreshold", "createdAt", "updatedAt") VALUES (
  'be-sde3',
  'Senior Backend Developer Assessment',
  'be-sde3',
  'backend',
  'senior',
  '7+ years',
  60,
  'Assessment for Senior Backend Developer position focusing on system design, distributed systems, Kubernetes, and architecture patterns.',
  '{System Design,Kubernetes,Docker,Kafka,Redis,CQRS/Saga,HLD/LLD}',
  'published',
  60.0,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  skills = EXCLUDED.skills,
  "updatedAt" = NOW();

-- Questions for Senior Backend Developer Assessment
INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '3580a10b-c98b-4f69-badb-1947b5755bdd',
  'be-sde3',
  'mcq',
  'In Kubernetes, what is the difference between a Deployment and a StatefulSet?',
  '[{"id":"a","text":"Deployments are for stateless apps, StatefulSets provide stable network identities and persistent storage for stateful apps","isCorrect":true},{"id":"b","text":"StatefulSets are deprecated in favor of Deployments","isCorrect":false},{"id":"c","text":"Deployments support rolling updates, StatefulSets do not","isCorrect":false},{"id":"d","text":"There is no functional difference","isCorrect":false}]',
  'a',
  NULL,
  '{stateless,stateful,persistent,identity,storage,pod}',
  NULL,
  NULL,
  10,
  1,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '832769e8-c77c-40ea-913e-59aead3bb712',
  'be-sde3',
  'mcq',
  'What is the primary benefit of implementing the CQRS (Command Query Responsibility Segregation) pattern?',
  '[{"id":"a","text":"It reduces the number of database tables needed","isCorrect":false},{"id":"b","text":"It allows independent scaling and optimization of read and write operations","isCorrect":true},{"id":"c","text":"It eliminates the need for caching","isCorrect":false},{"id":"d","text":"It simplifies the codebase by using a single model","isCorrect":false}]',
  'b',
  NULL,
  '{cqrs,read,write,scaling,optimization,separate}',
  NULL,
  NULL,
  10,
  2,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'df51753e-06d5-45fc-afc8-5ebc8fadc1e5',
  'be-sde3',
  'mcq',
  'In the Saga pattern for distributed transactions, what is a compensating transaction?',
  '[{"id":"a","text":"A transaction that runs in parallel to speed up processing","isCorrect":false},{"id":"b","text":"A transaction that undoes the effects of a previous transaction when a later step fails","isCorrect":true},{"id":"c","text":"A transaction that compensates for network latency","isCorrect":false},{"id":"d","text":"A transaction that handles duplicate messages","isCorrect":false}]',
  'b',
  NULL,
  '{compensating,undo,rollback,saga,failure,distributed}',
  NULL,
  NULL,
  10,
  3,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '95b8adcb-2a6d-4f01-9506-d3ae40fa8f28',
  'be-sde3',
  'mcq',
  'What is the main advantage of using multi-stage Docker builds?',
  '[{"id":"a","text":"Faster build times by parallelizing stages","isCorrect":false},{"id":"b","text":"Smaller final image size by excluding build-time dependencies","isCorrect":true},{"id":"c","text":"Automatic security scanning of images","isCorrect":false},{"id":"d","text":"Built-in load balancing between stages","isCorrect":false}]',
  'b',
  NULL,
  '{multi-stage,image size,build dependencies,production,optimize}',
  NULL,
  NULL,
  10,
  4,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  '489578e6-eabb-4243-b963-a44f6fd18b2a',
  'be-sde3',
  'mcq',
  'How does Kafka achieve exactly-once semantics (EOS) for producers?',
  '[{"id":"a","text":"By using synchronous writes only","isCorrect":false},{"id":"b","text":"Through idempotent producers and transactional writes","isCorrect":true},{"id":"c","text":"By storing messages in memory only","isCorrect":false},{"id":"d","text":"Through automatic message deduplication at the consumer","isCorrect":false}]',
  'b',
  NULL,
  '{exactly-once,idempotent,transactional,eos,producer}',
  NULL,
  NULL,
  10,
  5,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'ecfdac29-3612-45b2-8a5a-7cf3aa2c1a5e',
  'be-sde3',
  'short_answer',
  'Design a High-Level Architecture (HLD) for a real-time order tracking system for a large e-commerce platform handling 100K orders per day. Include: system components, data flow, scaling strategy for 10x traffic spikes, and monitoring approach.',
  NULL,
  NULL,
  'Evaluate for: 1) Clear component separation (API Gateway, services), 2) Kafka for event streaming, 3) Redis for real-time cache, 4) Database choices (SQL + NoSQL), 5) WebSocket/SSE for real-time updates, 6) Kubernetes HPA for scaling, 7) Prometheus/Grafana for monitoring, 8) Capacity planning awareness.',
  '{api gateway,microservice,kafka,redis,websocket,kubernetes,hpa,prometheus,grafana,scaling,event}',
  NULL,
  NULL,
  25,
  6,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'e8aac1f3-46e0-4be3-bac6-44554beb2c01',
  'be-sde3',
  'short_answer',
  'A critical production issue: Users report that order confirmations are delayed by 5-10 minutes during peak hours. The system uses Kafka, Redis, and PostgreSQL on Kubernetes. Describe your systematic debugging approach and potential solutions.',
  NULL,
  NULL,
  'Evaluate for: 1) Check Kafka consumer lag first, 2) Redis SLOWLOG and connection pool, 3) PostgreSQL slow queries (pg_stat_statements), 4) Kubernetes pod resources (kubectl top), 5) Distributed tracing (Jaeger/Zipkin), 6) Immediate mitigation (scale consumers), 7) Long-term fixes (optimize, add partitions).',
  '{consumer lag,slowlog,pg_stat,kubectl,tracing,jaeger,scale,partition,connection pool,debug}',
  NULL,
  NULL,
  25,
  7,
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (
  'd0d5b455-3806-4c59-b588-e992cb3c2fa4',
  'be-sde3',
  'coding',
  'Implement a retry mechanism with exponential backoff and jitter for handling transient failures in distributed systems.\n\nRequirements:\n1. `retryWithBackoff(fn, options)` that retries a function on failure\n2. Support: maxRetries, initialDelay, maxDelay, backoffMultiplier\n3. Add jitter (randomization) to prevent thundering herd\n4. Return result on success or throw after all retries exhausted\n5. Log retry attempts',
  NULL,
  NULL,
  'Evaluate for: 1) Proper retry loop with maxRetries, 2) Exponential backoff calculation, 3) Jitter implementation with Math.random, 4) Math.min for maxDelay cap, 5) Proper async/await and try/catch, 6) Logging of attempts, 7) Final error throw after exhaustion.',
  '{retry,backoff,jitter,Math.random,Math.min,await,try,catch,delay,exponential}',
  'async function retryWithBackoff(fn, options = {}) {\n  const {\n    maxRetries = 3,\n    initialDelay = 100,\n    maxDelay = 5000,\n    backoffMultiplier = 2,\n    jitterFactor = 0.1\n  } = options;\n\n  // Your implementation here\n}\n\n// Test:\n// let attempts = 0;\n// const flakyFn = async () => {\n//   attempts++;\n//   if (attempts < 3) throw new Error(''Fail'');\n//   return ''Success'';\n// };\n// await retryWithBackoff(flakyFn); // Should succeed on 3rd attempt',
  'javascript',
  30,
  8,
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- ============================================
-- Seed Data Complete
-- ============================================

