-- ScreenFlow Database Schema
-- PostgreSQL 15

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types
CREATE TYPE assessment_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE question_type AS ENUM ('mcq', 'short_answer', 'coding');
CREATE TYPE candidate_status AS ENUM ('not_started', 'in_progress', 'submitted', 'evaluated');
CREATE TYPE track_type AS ENUM ('frontend', 'backend');
CREATE TYPE seniority_level AS ENUM ('junior', 'mid', 'senior');

-- Assessments table
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    track track_type NOT NULL,
    seniority seniority_level NOT NULL,
    jd_text TEXT NOT NULL,
    competency_matrix JSONB,
    time_limit_minutes INTEGER DEFAULT 60,
    status assessment_status DEFAULT 'draft',
    pass_threshold DECIMAL(5,2) DEFAULT 60.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    type question_type NOT NULL,
    content TEXT NOT NULL,
    options JSONB, -- For MCQ: [{id, text, isCorrect}]
    correct_answer TEXT, -- For MCQ: option id
    rubric TEXT, -- For short answer grading
    test_cases JSONB, -- For coding: [{input, expectedOutput, isHidden}]
    starter_code TEXT, -- For coding tasks
    language VARCHAR(50), -- 'javascript' or 'python'
    points INTEGER DEFAULT 10,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Candidates table
CREATE TABLE candidates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    access_token VARCHAR(64) UNIQUE NOT NULL,
    status candidate_status DEFAULT 'not_started',
    started_at TIMESTAMP WITH TIME ZONE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    time_remaining_seconds INTEGER,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Responses table
CREATE TABLE responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    answer_text TEXT,
    code_submission TEXT,
    language VARCHAR(50),
    execution_result JSONB, -- {stdout, stderr, exitCode, executionTime, testResults}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(candidate_id, question_id)
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID UNIQUE NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    mcq_score DECIMAL(5,2),
    mcq_total INTEGER,
    short_answer_score DECIMAL(5,2),
    short_answer_total INTEGER,
    coding_score DECIMAL(5,2),
    coding_total INTEGER,
    lint_score DECIMAL(5,2),
    overall_score DECIMAL(5,2),
    passed BOOLEAN,
    question_scores JSONB, -- [{questionId, score, maxScore, feedback, testResults}]
    ai_feedback JSONB, -- AI-generated feedback per question
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin audit log
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    details JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_questions_assessment ON questions(assessment_id);
CREATE INDEX idx_candidates_assessment ON candidates(assessment_id);
CREATE INDEX idx_candidates_token ON candidates(access_token);
CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_responses_candidate ON responses(candidate_id);
CREATE INDEX idx_responses_question ON responses(question_id);
CREATE INDEX idx_reports_candidate ON reports(candidate_id);
CREATE INDEX idx_assessments_status ON assessments(status);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_assessments_updated_at
    BEFORE UPDATE ON assessments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_responses_updated_at
    BEFORE UPDATE ON responses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SEED DATA: FRONTEND DEVELOPER ASSESSMENT (SDE-2/3)
-- Based on actual Reliance Retail JD
-- ============================================

INSERT INTO assessments (id, title, track, seniority, jd_text, competency_matrix, time_limit_minutes, status, pass_threshold)
VALUES (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Frontend Developer Assessment - SDE-2/3 (Swadesh)',
    'frontend',
    'mid',
    'Strong Hands-on Frontend Developer responsible for building scalable, high-performance web applications using modern JavaScript frameworks.

Experience: 5-10 years of experience in frontend development

Key Responsibilities:
- Develop scalable, maintainable, and high-performance frontend applications using React.js
- Demonstrate strong hands-on expertise in JavaScript (ES6+), HTML5, and CSS3
- Build responsive and accessible user interfaces using modern CSS, Flexbox/Grid, and UI best practices
- Implement advanced UI interactions and animations using JavaScript (Lottie or similar animation libraries)
- Integrate frontend applications with RESTful APIs and manage data flows efficiently
- Implement and manage application state using Redux and modern state-management alternatives
- Work on Micro Frontend architecture, including module integration and independent deployments
- Collaborate closely with Design, Backend, and QA teams to deliver end-to-end features
- Optimize applications for performance, accessibility, SEO, and cross-browser compatibility
- Write clean, reusable, and well-tested code following coding standards and best practices
- Use Git for version control and follow basic CI/CD pipelines for build and deployment workflows
- Participate in code reviews, technical discussions, and frontend architectural decisions

Required Skills:
- JavaScript (ES6+)
- React.js
- Redux / State Management
- Micro Frontend Architecture
- HTML5, CSS3, Responsive Design
- REST API integration
- Git, basic CI/CD understanding

Qualification: End-to-end ownership of frontend modules, Architecture-level understanding of React applications, Experience handling production deployments and performance issues',
    '{
        "core_skills": ["JavaScript (ES6+)", "React.js", "Redux", "HTML5", "CSS3"],
        "secondary_skills": ["Micro Frontend Architecture", "REST API Integration", "Git", "CI/CD"],
        "concepts": ["Component Architecture", "State Management", "Performance Optimization", "Responsive Design", "Accessibility"],
        "soft_skills": ["Collaboration", "Code Reviews", "Technical Discussions"]
    }',
    75,
    'published',
    60.00
);

-- Frontend Assessment Questions (Based on JD requirements)

-- MCQ 1: React State Management (Redux focus from JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'In Redux, which of the following correctly describes the data flow pattern?',
'[
    {"id": "a", "text": "View → Reducer → Action → Store → View"},
    {"id": "b", "text": "View → Action → Reducer → Store → View"},
    {"id": "c", "text": "Store → Action → Reducer → View → Store"},
    {"id": "d", "text": "Action → View → Store → Reducer → Action"}
]',
'b', 10, 1);

-- MCQ 2: React Performance (Performance optimization from JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000002', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'Which React hook should you use to memoize an expensive calculation that depends on specific values?',
'[
    {"id": "a", "text": "useCallback"},
    {"id": "b", "text": "useMemo"},
    {"id": "c", "text": "useEffect"},
    {"id": "d", "text": "useRef"}
]',
'b', 10, 2);

-- MCQ 3: CSS Flexbox/Grid (From JD: Flexbox/Grid)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'In CSS Grid, which property is used to define the gap between grid items?',
'[
    {"id": "a", "text": "grid-spacing"},
    {"id": "b", "text": "grid-gap or gap"},
    {"id": "c", "text": "grid-margin"},
    {"id": "d", "text": "grid-padding"}
]',
'b', 10, 3);

-- MCQ 4: Micro Frontend Architecture (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'Which of the following is a key benefit of Micro Frontend architecture?',
'[
    {"id": "a", "text": "Single codebase for easier debugging"},
    {"id": "b", "text": "Independent deployment and team autonomy for different modules"},
    {"id": "c", "text": "Reduced bundle size by combining all modules"},
    {"id": "d", "text": "Elimination of cross-browser compatibility issues"}
]',
'b', 10, 4);

-- MCQ 5: ES6+ JavaScript (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000005', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'What is the output of the following ES6 code?
```javascript
const arr = [1, 2, 3];
const [a, ...rest] = arr;
console.log(rest);
```',
'[
    {"id": "a", "text": "[1]"},
    {"id": "b", "text": "[2, 3]"},
    {"id": "c", "text": "[1, 2, 3]"},
    {"id": "d", "text": "undefined"}
]',
'b', 10, 5);

-- MCQ 6: Accessibility (From JD: accessible user interfaces)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000006', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'mcq',
'Which ARIA attribute should be used to indicate that a button controls an expandable section?',
'[
    {"id": "a", "text": "aria-controls"},
    {"id": "b", "text": "aria-owns"},
    {"id": "c", "text": "aria-expanded"},
    {"id": "d", "text": "Both aria-controls and aria-expanded"}
]',
'd', 10, 6);

-- Short Answer 1: State Management Architecture
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000007', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'short_answer',
'You are building a large-scale e-commerce application with React. Describe how you would structure the state management, considering both global state (user auth, cart) and local component state. Compare Redux with modern alternatives like Zustand or React Context + useReducer.',
'Scoring Rubric (0-10):
- 9-10: Comprehensive comparison of Redux vs alternatives, clear separation of global vs local state, mentions middleware, selectors, and performance considerations. Provides specific use cases for each approach.
- 7-8: Good understanding of state management patterns, compares at least 2 approaches with pros/cons, mentions performance
- 5-6: Basic understanding of Redux and one alternative, some comparison but lacks depth
- 3-4: Limited understanding, mentions only one approach without comparison
- 1-2: Vague answer with misconceptions
- 0: No answer or completely incorrect

Key points to look for:
- Redux: predictable state, middleware (thunk/saga), DevTools, boilerplate trade-off
- Zustand: simpler API, less boilerplate, good for medium apps
- Context + useReducer: built-in, good for simpler cases, re-render considerations
- Global vs Local: auth/cart global, form state local
- Performance: selectors, memoization, avoiding unnecessary re-renders',
20, 7);

-- Short Answer 2: Performance Optimization (From JD)
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000008', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'short_answer',
'A React application is experiencing slow performance with a product listing page that renders 1000+ items. Users report lag when scrolling and filtering. Describe your approach to diagnose and fix these performance issues. Include specific React patterns and tools you would use.',
'Scoring Rubric (0-10):
- 9-10: Mentions virtualization (react-window/react-virtualized), React DevTools Profiler, useMemo/useCallback, pagination/infinite scroll, debouncing filters, code splitting. Provides systematic debugging approach.
- 7-8: Covers virtualization and memoization, mentions profiling tools, good practical suggestions
- 5-6: Basic understanding of performance issues, mentions some optimization techniques
- 3-4: Limited techniques mentioned, no systematic approach
- 1-2: Vague suggestions without technical depth
- 0: No answer or completely incorrect

Key points:
- Virtualization for large lists (react-window, react-virtualized)
- React DevTools Profiler to identify slow components
- useMemo for expensive calculations, useCallback for callbacks
- React.memo for preventing unnecessary re-renders
- Debouncing/throttling for filter inputs
- Pagination or infinite scroll as alternatives
- Code splitting and lazy loading',
20, 8);

-- Coding Task: Debounce with React Hook (Combines ES6+, React, Performance)
INSERT INTO questions (id, assessment_id, type, content, test_cases, starter_code, language, points, order_index) VALUES
('q1000001-0000-0000-0000-000000000009', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'coding',
'Implement a custom React hook `useDebounce(value, delay)` that debounces a value. This is commonly used for search inputs to avoid making API calls on every keystroke.

Requirements:
1. The hook should accept a value and delay in milliseconds
2. It should return the debounced value that updates only after the specified delay
3. If the value changes before the delay expires, the timer should reset
4. Clean up the timeout when the component unmounts or value changes

Example usage:
```javascript
function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);
  
  useEffect(() => {
    if (debouncedSearch) {
      // Make API call with debouncedSearch
    }
  }, [debouncedSearch]);
  
  return <input onChange={(e) => setSearchTerm(e.target.value)} />;
}
```',
'[
    {"input": "returns initial value immediately", "expectedOutput": "initial value", "isHidden": false, "description": "Should return the initial value on first render"},
    {"input": "debounces value changes", "expectedOutput": "debounced after delay", "isHidden": false, "description": "Should debounce value changes by the specified delay"},
    {"input": "resets timer on rapid changes", "expectedOutput": "only final value", "isHidden": true, "description": "Should reset timer when value changes before delay expires"},
    {"input": "cleanup on unmount", "expectedOutput": "no memory leak", "isHidden": true, "description": "Should cleanup timeout on unmount"}
]',
'// Implement the useDebounce hook
// You can use React hooks: useState, useEffect

function useDebounce(value, delay) {
  // Your implementation here
  
}

// Test the implementation
const { useState, useEffect } = React;

// Simulated test
let testValue = "initial";
let debouncedResult = useDebounce(testValue, 300);

console.log("Initial debounced value:", debouncedResult);

// Simulate rapid value changes
setTimeout(() => {
  testValue = "changed1";
  console.log("Changed to:", testValue);
}, 100);

setTimeout(() => {
  testValue = "changed2";
  console.log("Changed to:", testValue);
}, 200);

setTimeout(() => {
  testValue = "final";
  console.log("Changed to:", testValue);
}, 250);

// After delay, should show "final"
setTimeout(() => {
  console.log("After debounce delay, value should be: final");
}, 600);',
'javascript', 30, 9);

-- ============================================
-- SEED DATA: BACKEND DEVELOPER ASSESSMENT (SDE-2)
-- Based on actual Reliance Retail JD
-- ============================================

INSERT INTO assessments (id, title, track, seniority, jd_text, competency_matrix, time_limit_minutes, status, pass_threshold)
VALUES (
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'Backend Developer Assessment - SDE-2 (Swadesh)',
    'backend',
    'mid',
    'Java, Spring Boot, Microservices, PostgreSQL, MongoDB, Kafka, Apache Kafka, Redis, Caching, Distributed Cache, Design Patterns, Performance Optimization, Backend Engineer, Java Developer, Software Engineer, E-commerce, Fintech

Experience: 3 to 6 years

Key Responsibilities:
1. Looking for 3–6 years of hands-on experience in Java backend development with strong object-oriented and clean coding practices.
2. Strong experience in writing efficient queries and data access logic using SQL or NoSQL databases (e.g., MongoDB/Cassandra).
3. Practical exposure to Apache Kafka for building or integrating event-driven and streaming-based systems.
4. Experience using Redis for caching and performance optimization in high-traffic applications.
5. Solid understanding and application of common design patterns in real-world projects.
6. Strong debugging and problem-solving skills, especially for production issues and complex defects.
7. Ability to collaborate effectively with product, QA and DevOps teams to deliver features end-to-end.
8. Actively participates in code reviews and contributes to improving overall code quality and performance.
9. Experience with Node.js is a plus, especially for building APIs, tooling or integrating Node.js services with the backend ecosystem.

Qualification: BE/B-Tech/M-Tech or Equivalent Degree in Information Technology/Computer Science',
    '{
        "core_skills": ["Java", "Spring Boot", "Microservices", "PostgreSQL", "MongoDB"],
        "secondary_skills": ["Apache Kafka", "Redis", "Caching", "Node.js"],
        "concepts": ["Design Patterns", "Event-Driven Architecture", "Performance Optimization", "Clean Code"],
        "soft_skills": ["Debugging", "Problem Solving", "Collaboration", "Code Reviews"]
    }',
    75,
    'published',
    60.00
);

-- Backend SDE-2 Assessment Questions

-- MCQ 1: Apache Kafka (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000001', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'In Apache Kafka, what is the purpose of a Consumer Group?',
'[
    {"id": "a", "text": "To store messages persistently"},
    {"id": "b", "text": "To allow multiple consumers to read from the same topic with load balancing and fault tolerance"},
    {"id": "c", "text": "To encrypt messages in transit"},
    {"id": "d", "text": "To compress messages for storage"}
]',
'b', 10, 1);

-- MCQ 2: Redis Caching (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000002', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'Which Redis eviction policy removes the least recently used keys when memory is full?',
'[
    {"id": "a", "text": "volatile-ttl"},
    {"id": "b", "text": "allkeys-random"},
    {"id": "c", "text": "allkeys-lru"},
    {"id": "d", "text": "noeviction"}
]',
'c', 10, 2);

-- MCQ 3: Design Patterns (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000003', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'Which design pattern is best suited for creating objects without specifying the exact class to instantiate?',
'[
    {"id": "a", "text": "Singleton Pattern"},
    {"id": "b", "text": "Factory Pattern"},
    {"id": "c", "text": "Observer Pattern"},
    {"id": "d", "text": "Strategy Pattern"}
]',
'b', 10, 3);

-- MCQ 4: MongoDB (From JD: NoSQL)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000004', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'In MongoDB, which index type is most efficient for queries that need to match on multiple fields?',
'[
    {"id": "a", "text": "Single field index"},
    {"id": "b", "text": "Compound index"},
    {"id": "c", "text": "Text index"},
    {"id": "d", "text": "Hashed index"}
]',
'b', 10, 4);

-- MCQ 5: Microservices (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000005', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'Which pattern is used to handle failures gracefully in microservices by preventing cascading failures?',
'[
    {"id": "a", "text": "Saga Pattern"},
    {"id": "b", "text": "Circuit Breaker Pattern"},
    {"id": "c", "text": "CQRS Pattern"},
    {"id": "d", "text": "Event Sourcing Pattern"}
]',
'b', 10, 5);

-- MCQ 6: SQL/PostgreSQL (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000006', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'mcq',
'What is the difference between INNER JOIN and LEFT JOIN in SQL?',
'[
    {"id": "a", "text": "INNER JOIN returns all rows, LEFT JOIN returns only matching rows"},
    {"id": "b", "text": "INNER JOIN returns only matching rows, LEFT JOIN returns all rows from the left table plus matching rows from the right"},
    {"id": "c", "text": "They are identical in functionality"},
    {"id": "d", "text": "LEFT JOIN is faster than INNER JOIN"}
]',
'b', 10, 6);

-- Short Answer 1: Event-Driven Architecture with Kafka
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000007', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'short_answer',
'Design an event-driven order processing system using Apache Kafka for an e-commerce platform. Explain how you would handle: (1) Order creation, (2) Payment processing, (3) Inventory updates, and (4) Notification delivery. Include how you would handle failures and ensure data consistency.',
'Scoring Rubric (0-10):
- 9-10: Comprehensive design with clear topic structure, consumer groups, error handling (DLQ), idempotency, and saga pattern for distributed transactions. Mentions exactly-once semantics or at-least-once with deduplication.
- 7-8: Good design covering main flows, mentions error handling and at least one consistency mechanism
- 5-6: Basic understanding of Kafka topics and consumers, some error handling mentioned
- 3-4: Limited design, missing key components like error handling
- 1-2: Vague understanding of event-driven architecture
- 0: No answer or completely incorrect

Key points:
- Topic design: orders, payments, inventory, notifications
- Consumer groups for scaling
- Dead Letter Queue (DLQ) for failed messages
- Idempotent consumers to handle retries
- Saga pattern or eventual consistency for distributed transactions
- Monitoring and alerting',
20, 7);

-- Short Answer 2: Redis Caching Strategy
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000008', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'short_answer',
'You need to implement a caching layer using Redis for a high-traffic product catalog API. Describe your caching strategy including: cache invalidation approach, handling cache stampede, TTL strategy, and how you would handle cache failures gracefully.',
'Scoring Rubric (0-10):
- 9-10: Comprehensive strategy covering cache-aside pattern, TTL with jitter, cache stampede prevention (locking/probabilistic early expiration), graceful degradation, and cache warming. Mentions data structures and serialization.
- 7-8: Good strategy with cache invalidation, TTL, and at least one stampede prevention technique
- 5-6: Basic caching understanding, mentions TTL and simple invalidation
- 3-4: Limited strategy, missing key concerns like stampede or failure handling
- 1-2: Vague understanding of caching
- 0: No answer or completely incorrect

Key points:
- Cache-aside (lazy loading) vs write-through
- TTL with randomization/jitter to prevent thundering herd
- Cache stampede: distributed locks, probabilistic early expiration
- Graceful degradation: fallback to DB on cache failure
- Cache warming for cold start
- Monitoring cache hit/miss ratio',
20, 8);

-- Coding Task: Implement Rate Limiter
INSERT INTO questions (id, assessment_id, type, content, test_cases, starter_code, language, points, order_index) VALUES
('q2000001-0000-0000-0000-000000000009', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'coding',
'Implement a Token Bucket rate limiter class that can be used to limit API requests. The rate limiter should:

1. Allow a configurable number of requests per time window
2. Support burst capacity (bucket size)
3. Refill tokens at a steady rate
4. Be thread-safe (conceptually - explain in comments how you would make it thread-safe)

Example usage:
```javascript
const limiter = new RateLimiter({
  bucketSize: 10,      // Max tokens in bucket
  refillRate: 2,       // Tokens added per second
});

limiter.tryAcquire(); // true - token consumed
limiter.tryAcquire(); // true - token consumed
// ... after bucket is empty
limiter.tryAcquire(); // false - rate limited
```',
'[
    {"input": "initial tokens available", "expectedOutput": "true", "isHidden": false, "description": "Should allow requests when tokens are available"},
    {"input": "bucket exhausted", "expectedOutput": "false", "isHidden": false, "description": "Should reject requests when bucket is empty"},
    {"input": "token refill", "expectedOutput": "true after refill", "isHidden": true, "description": "Should refill tokens over time"},
    {"input": "burst capacity", "expectedOutput": "handles burst", "isHidden": true, "description": "Should handle burst up to bucket size"}
]',
'class RateLimiter {
  constructor({ bucketSize, refillRate }) {
    // Your implementation here
    // bucketSize: maximum number of tokens
    // refillRate: tokens added per second
  }

  tryAcquire() {
    // Returns true if a token was acquired, false if rate limited
    // Your implementation here
  }

  // Add any helper methods you need
}

// Test the implementation
const limiter = new RateLimiter({
  bucketSize: 5,
  refillRate: 1  // 1 token per second
});

// Should succeed - initial bucket is full
console.log("Request 1:", limiter.tryAcquire()); // true
console.log("Request 2:", limiter.tryAcquire()); // true
console.log("Request 3:", limiter.tryAcquire()); // true
console.log("Request 4:", limiter.tryAcquire()); // true
console.log("Request 5:", limiter.tryAcquire()); // true
console.log("Request 6 (should be limited):", limiter.tryAcquire()); // false

// Wait for refill and try again
setTimeout(() => {
  console.log("After 1 second, Request 7:", limiter.tryAcquire()); // true (1 token refilled)
}, 1000);',
'javascript', 30, 9);

-- ============================================
-- SEED DATA: BACKEND DEVELOPER ASSESSMENT (SDE-3 - SENIOR)
-- Based on actual Reliance Retail JD
-- ============================================

INSERT INTO assessments (id, title, track, seniority, jd_text, competency_matrix, time_limit_minutes, status, pass_threshold)
VALUES (
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'Senior Backend Developer Assessment - SDE-3 (Swadesh)',
    'backend',
    'senior',
    'Experience Level: 7+ years in Java backend development with strong architecture focus.

Must-Have Technical Skills:
- 7+ years hands-on experience in Java backend architecture with deep OOP design, clean code principles, and scalable enterprise systems.
- Advanced SQL/NoSQL expertise (MongoDB/Cassandra) including schema design, query optimization, and performance tuning at scale.
- Strong Apache Kafka implementation for event streaming, distributed messaging, and real-time data pipelines across microservices.
- Proven Redis caching strategies for high-traffic apps with cache invalidation and distributed consistency models.
- High-Level Design (HLD): Complete system architecture including capacity planning, data flows, scalability patterns, and technology selection.
- Low-Level Design (LLD): Detailed class/sequence diagrams, API contracts, database schemas, and optimized component designs.
- Expertise in multiple design patterns (Singleton, Factory, Observer, Strategy, CQRS, Circuit Breaker, Saga) in production systems.
- Strong Docker knowledge for containerization, multi-stage builds, and best practices.
- Hands-on Kubernetes experience with deployment, scaling, service discovery, ingress, ConfigMaps, and production operations.
- Expert debugging/troubleshooting for distributed systems in containerized environments.

Nice-to-Have: Node.js for full-stack architecture, API gateways, or service mesh.

Interview Focus Areas:
- Architect HLD + LLD for a high-traffic e-commerce order processing system (live diagramming).
- Code Java service with Kafka producer/consumer, Redis caching, and error handling.
- Design system using 3+ design patterns; discuss trade-offs and scalability.
- Debug complex production issue (stack trace + logs) across Kubernetes pods.
- Kubernetes deployment scenario: scaling, rolling updates, troubleshooting.
- Past projects: Kafka pipeline challenges, Redis optimization, Docker/K8s migrations.',
    '{
        "core_skills": ["Java", "System Design (HLD/LLD)", "Apache Kafka", "Redis", "Docker", "Kubernetes"],
        "secondary_skills": ["MongoDB", "Cassandra", "PostgreSQL", "Node.js", "API Gateway"],
        "concepts": ["Design Patterns (CQRS, Saga, Circuit Breaker)", "Distributed Systems", "Event Streaming", "Containerization", "Scalability"],
        "soft_skills": ["Architecture Leadership", "Mentoring", "Cross-functional Collaboration"]
    }',
    90,
    'published',
    65.00
);

-- Senior Backend SDE-3 Assessment Questions

-- MCQ 1: Kubernetes (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000001', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'In Kubernetes, what is the difference between a Deployment and a StatefulSet?',
'[
    {"id": "a", "text": "Deployments are for stateless apps, StatefulSets provide stable network identities and persistent storage for stateful apps"},
    {"id": "b", "text": "StatefulSets are deprecated in favor of Deployments"},
    {"id": "c", "text": "Deployments support rolling updates, StatefulSets do not"},
    {"id": "d", "text": "There is no functional difference, they are aliases"}
]',
'a', 10, 1);

-- MCQ 2: CQRS Pattern (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000002', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'What is the primary benefit of implementing the CQRS (Command Query Responsibility Segregation) pattern?',
'[
    {"id": "a", "text": "It reduces the number of database tables needed"},
    {"id": "b", "text": "It allows independent scaling and optimization of read and write operations"},
    {"id": "c", "text": "It eliminates the need for caching"},
    {"id": "d", "text": "It simplifies the codebase by using a single model"}
]',
'b', 10, 2);

-- MCQ 3: Saga Pattern (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000003', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'In the Saga pattern for distributed transactions, what is a compensating transaction?',
'[
    {"id": "a", "text": "A transaction that runs in parallel to speed up processing"},
    {"id": "b", "text": "A transaction that undoes the effects of a previous transaction when a later step fails"},
    {"id": "c", "text": "A transaction that compensates for network latency"},
    {"id": "d", "text": "A transaction that handles duplicate messages"}
]',
'b', 10, 3);

-- MCQ 4: Docker Multi-stage Builds (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000004', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'What is the main advantage of using multi-stage Docker builds?',
'[
    {"id": "a", "text": "Faster build times by parallelizing stages"},
    {"id": "b", "text": "Smaller final image size by excluding build-time dependencies"},
    {"id": "c", "text": "Automatic security scanning of images"},
    {"id": "d", "text": "Built-in load balancing between stages"}
]',
'b', 10, 4);

-- MCQ 5: Kafka Exactly-Once Semantics (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000005', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'How does Kafka achieve exactly-once semantics (EOS) for producers?',
'[
    {"id": "a", "text": "By using synchronous writes only"},
    {"id": "b", "text": "Through idempotent producers and transactional writes"},
    {"id": "c", "text": "By storing messages in memory only"},
    {"id": "d", "text": "Through automatic message deduplication at the consumer"}
]',
'b', 10, 5);

-- MCQ 6: Distributed Cache Consistency (From JD)
INSERT INTO questions (id, assessment_id, type, content, options, correct_answer, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000006', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'mcq',
'In a distributed Redis cluster, what consistency model does Redis primarily follow?',
'[
    {"id": "a", "text": "Strong consistency with synchronous replication"},
    {"id": "b", "text": "Eventual consistency with asynchronous replication"},
    {"id": "c", "text": "Linearizable consistency"},
    {"id": "d", "text": "Causal consistency"}
]',
'b', 10, 6);

-- Short Answer 1: System Design (HLD)
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000007', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'short_answer',
'Design a High-Level Architecture (HLD) for a real-time order tracking system for a large e-commerce platform handling 100K orders per day. Include:
1. System components and their responsibilities
2. Data flow for order status updates
3. How you would handle 10x traffic spikes during sales events
4. Technology choices with justification
5. Monitoring and alerting strategy',
'Scoring Rubric (0-10):
- 9-10: Comprehensive HLD with clear component separation, event-driven architecture (Kafka), caching strategy (Redis), database choices (SQL for orders, NoSQL for tracking), auto-scaling strategy, CDN for static content, monitoring stack (Prometheus/Grafana), and capacity planning calculations.
- 7-8: Good architecture covering main components, scaling strategy, and most technology choices with reasoning
- 5-6: Basic architecture with some components, limited scaling considerations
- 3-4: Incomplete design missing key components or scaling strategy
- 1-2: Vague design without clear components
- 0: No answer or completely incorrect

Key points:
- API Gateway for traffic management
- Microservices: Order Service, Tracking Service, Notification Service
- Kafka for event streaming (order events)
- Redis for real-time tracking cache
- PostgreSQL for order data, MongoDB for tracking history
- WebSocket/SSE for real-time updates to clients
- Kubernetes with HPA for auto-scaling
- CDN for static assets
- Prometheus + Grafana for monitoring
- Capacity planning: QPS calculations, database sizing',
25, 7);

-- Short Answer 2: Production Debugging
INSERT INTO questions (id, assessment_id, type, content, rubric, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000008', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'short_answer',
'A critical production issue: Users report that order confirmations are delayed by 5-10 minutes during peak hours. The system uses Kafka for order events, Redis for caching, and PostgreSQL for persistence. Kubernetes pods show no OOM kills. Describe your systematic approach to diagnose and resolve this issue.',
'Scoring Rubric (0-10):
- 9-10: Systematic debugging approach: check Kafka consumer lag, Redis connection pool, DB query performance, pod resource utilization, network latency. Mentions specific tools (kubectl, kafka-consumer-groups, Redis SLOWLOG, pg_stat_statements). Proposes both immediate mitigation and long-term fixes.
- 7-8: Good debugging approach covering multiple potential causes, mentions relevant tools
- 5-6: Basic approach focusing on one or two potential causes
- 3-4: Limited debugging strategy, missing systematic approach
- 1-2: Vague suggestions without technical depth
- 0: No answer or completely incorrect

Key points:
- Check Kafka consumer lag (kafka-consumer-groups.sh)
- Verify consumer throughput and partition assignment
- Check Redis: SLOWLOG, connection pool exhaustion, memory usage
- PostgreSQL: slow queries (pg_stat_statements), connection pool, locks
- Kubernetes: pod CPU/memory (kubectl top), network policies
- Application logs: look for timeouts, retries, exceptions
- Distributed tracing (Jaeger/Zipkin) for latency breakdown
- Immediate: scale consumers, increase partitions
- Long-term: optimize queries, add caching, tune consumer config',
25, 8);

-- Coding Task: Implement Retry with Exponential Backoff
INSERT INTO questions (id, assessment_id, type, content, test_cases, starter_code, language, points, order_index) VALUES
('q3000001-0000-0000-0000-000000000009', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'coding',
'Implement a robust retry mechanism with exponential backoff and jitter for handling transient failures in distributed systems. This is crucial for resilient microservices communication.

Requirements:
1. Implement `retryWithBackoff(fn, options)` that retries a function on failure
2. Support configurable: maxRetries, initialDelay, maxDelay, backoffMultiplier
3. Add jitter (randomization) to prevent thundering herd
4. Support both sync and async functions
5. Return the result on success or throw after all retries exhausted
6. Log retry attempts (console.log is fine)

Options:
```javascript
{
  maxRetries: 3,
  initialDelay: 100,    // ms
  maxDelay: 5000,       // ms
  backoffMultiplier: 2,
  jitterFactor: 0.1     // 10% randomization
}
```',
'[
    {"input": "succeeds on first try", "expectedOutput": "returns result", "isHidden": false, "description": "Should return result immediately if function succeeds"},
    {"input": "succeeds after retry", "expectedOutput": "returns result after retries", "isHidden": false, "description": "Should retry and return result when function eventually succeeds"},
    {"input": "exponential backoff", "expectedOutput": "delays increase exponentially", "isHidden": true, "description": "Should increase delay exponentially between retries"},
    {"input": "max retries exceeded", "expectedOutput": "throws error", "isHidden": true, "description": "Should throw error after max retries exhausted"},
    {"input": "jitter applied", "expectedOutput": "delays have randomization", "isHidden": true, "description": "Should apply jitter to prevent thundering herd"}
]',
'async function retryWithBackoff(fn, options = {}) {
  const {
    maxRetries = 3,
    initialDelay = 100,
    maxDelay = 5000,
    backoffMultiplier = 2,
    jitterFactor = 0.1
  } = options;

  // Your implementation here
  // Should:
  // 1. Try executing fn
  // 2. On failure, wait with exponential backoff + jitter
  // 3. Retry up to maxRetries times
  // 4. Return result on success or throw on final failure
}

// Helper to add jitter
function addJitter(delay, jitterFactor) {
  // Your implementation here
}

// Test the implementation
let attemptCount = 0;

// Simulated flaky function that fails first 2 times
async function flakyOperation() {
  attemptCount++;
  console.log(`Attempt ${attemptCount}`);
  
  if (attemptCount < 3) {
    throw new Error("Transient failure");
  }
  return "Success!";
}

// Test
(async () => {
  try {
    const result = await retryWithBackoff(flakyOperation, {
      maxRetries: 5,
      initialDelay: 100,
      backoffMultiplier: 2
    });
    console.log("Final result:", result);
  } catch (error) {
    console.log("All retries failed:", error.message);
  }
})();',
'javascript', 30, 9);

-- ============================================
-- SAMPLE CANDIDATES FOR TESTING
-- ============================================

INSERT INTO candidates (id, assessment_id, name, email, access_token, status)
VALUES (
    'c1111111-1111-1111-1111-111111111111',
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Priya Sharma',
    'priya.sharma@example.com',
    'test-token-frontend-12345678',
    'not_started'
);

INSERT INTO candidates (id, assessment_id, name, email, access_token, status)
VALUES (
    'c2222222-2222-2222-2222-222222222222',
    'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    'Rahul Verma',
    'rahul.verma@example.com',
    'test-token-backend-sde2-87654321',
    'not_started'
);

INSERT INTO candidates (id, assessment_id, name, email, access_token, status)
VALUES (
    'c3333333-3333-3333-3333-333333333333',
    'c3d4e5f6-a7b8-9012-cdef-123456789012',
    'Amit Kumar',
    'amit.kumar@example.com',
    'test-token-backend-sde3-11223344',
    'not_started'
);
