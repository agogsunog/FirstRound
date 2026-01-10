const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// Generate deterministic UUID from a string seed
function deterministicUUID(seed) {
  const hash = crypto.createHash('sha256').update(seed).digest('hex');
  return [
    hash.substring(0, 8),
    hash.substring(8, 12),
    '4' + hash.substring(13, 16), // Version 4
    ((parseInt(hash.substring(16, 18), 16) & 0x3f) | 0x80).toString(16) + hash.substring(18, 20), // Variant 10
    hash.substring(20, 32)
  ].join('-');
}

// Escape SQL strings
function escapeSQL(str) {
  if (!str) return 'NULL';
  return "'" + str.replace(/'/g, "''").replace(/\n/g, '\\n') + "'";
}

// Convert array to PostgreSQL array format
function arrayToSQL(arr) {
  if (!arr || arr.length === 0) return "'{}'";
  return "'{" + arr.map(a => escapeSQL(a.toString()).replace(/'/g, '')).join(',') + "}'";
}

// Convert JSON to string
function jsonToSQL(obj) {
  if (!obj) return 'NULL';
  return escapeSQL(JSON.stringify(obj));
}

async function generateSQL() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminId = uuidv4();
  
  let sql = `-- ScreenFlow Database Seed Data for Cloud SQL
-- Generated for Firebase Data Connect
-- Import this file into Cloud SQL to seed the database

-- ============================================
-- Admin User
-- ============================================
INSERT INTO "Admin" (id, email, "passwordHash", name, "createdAt") 
VALUES ('${adminId}', 'admin@screenflow.com', '${adminPassword}', 'Admin User', NOW())
ON CONFLICT (email) DO NOTHING;

`;

  // Assessment data
  const assessments = [
    {
      id: 'fe-sde2',
      title: 'Frontend Developer Assessment',
      role: 'fe-sde2',
      track: 'frontend',
      seniority: 'mid',
      experience: '5-10 years',
      timeMinutes: 45,
      description: 'Assessment for Frontend Developer position focusing on React.js, Redux, JavaScript ES6+, and performance optimization.',
      skills: ['React.js', 'Redux', 'JavaScript ES6+', 'CSS3', 'Micro Frontend', 'Performance'],
      questions: [
        {
          type: 'mcq',
          content: 'In Redux, which of the following correctly describes the data flow pattern?',
          options: [
            { id: 'a', text: 'View → Reducer → Action → Store → View', isCorrect: false },
            { id: 'b', text: 'View → Action → Reducer → Store → View', isCorrect: true },
            { id: 'c', text: 'Store → Action → Reducer → View → Store', isCorrect: false },
            { id: 'd', text: 'Action → View → Store → Reducer → Action', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['view', 'action', 'reducer', 'store', 'unidirectional'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which React hook should you use to memoize an expensive calculation that depends on specific values?',
          options: [
            { id: 'a', text: 'useCallback', isCorrect: false },
            { id: 'b', text: 'useMemo', isCorrect: true },
            { id: 'c', text: 'useEffect', isCorrect: false },
            { id: 'd', text: 'useRef', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['useMemo', 'memoize', 'expensive', 'calculation', 'dependencies'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'In CSS Grid, which property is used to define the gap between grid items?',
          options: [
            { id: 'a', text: 'grid-spacing', isCorrect: false },
            { id: 'b', text: 'grid-gap or gap', isCorrect: true },
            { id: 'c', text: 'grid-margin', isCorrect: false },
            { id: 'd', text: 'grid-padding', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['gap', 'grid-gap', 'spacing', 'grid'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which of the following is a key benefit of Micro Frontend architecture?',
          options: [
            { id: 'a', text: 'Single codebase for easier debugging', isCorrect: false },
            { id: 'b', text: 'Independent deployment and team autonomy for different modules', isCorrect: true },
            { id: 'c', text: 'Reduced bundle size by combining all modules', isCorrect: false },
            { id: 'd', text: 'Elimination of cross-browser compatibility issues', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['independent', 'deployment', 'autonomy', 'modules', 'teams'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'What is the output of the following ES6 code?\n```javascript\nconst arr = [1, 2, 3];\nconst [a, ...rest] = arr;\nconsole.log(rest);\n```',
          options: [
            { id: 'a', text: '[1]', isCorrect: false },
            { id: 'b', text: '[2, 3]', isCorrect: true },
            { id: 'c', text: '[1, 2, 3]', isCorrect: false },
            { id: 'd', text: 'undefined', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['destructuring', 'rest', 'spread', 'array'],
          points: 10,
        },
        {
          type: 'short_answer',
          content: 'Explain the difference between controlled and uncontrolled components in React. When would you use each approach? Provide examples.',
          rubric: 'Evaluate for: 1) Clear definition of controlled (React state manages value) vs uncontrolled (DOM manages value), 2) Mention of value prop and onChange for controlled, 3) Mention of refs for uncontrolled, 4) Use cases: controlled for validation/dynamic forms, uncontrolled for simple forms/file inputs, 5) Code examples or clear descriptions.',
          keyPoints: ['controlled', 'uncontrolled', 'state', 'ref', 'onChange', 'value', 'form', 'validation', 'DOM'],
          points: 20,
        },
        {
          type: 'short_answer',
          content: 'A React application is experiencing slow performance with a product listing page that renders 1000+ items. Users report lag when scrolling and filtering. Describe your approach to diagnose and fix these performance issues.',
          rubric: 'Evaluate for: 1) Virtualization (react-window/react-virtualized), 2) React DevTools Profiler usage, 3) Memoization (useMemo, useCallback, React.memo), 4) Debouncing/throttling for filters, 5) Pagination or infinite scroll alternatives, 6) Code splitting and lazy loading.',
          keyPoints: ['virtualization', 'react-window', 'useMemo', 'useCallback', 'memo', 'profiler', 'debounce', 'pagination', 'lazy', 'performance'],
          points: 20,
        },
        {
          type: 'coding',
          content: 'Implement a custom React hook `useDebounce(value, delay)` that debounces a value. This is commonly used for search inputs to avoid making API calls on every keystroke.\n\nRequirements:\n1. Accept a value and delay in milliseconds\n2. Return the debounced value that updates only after the specified delay\n3. If the value changes before the delay expires, the timer should reset\n4. Clean up the timeout when the component unmounts',
          starterCode: `function useDebounce(value, delay) {
  // Your implementation here
  // Hint: Use useState and useEffect
  
}

// Test: This should log the value only after 500ms of no changes
// const debouncedValue = useDebounce(searchTerm, 500);`,
          language: 'javascript',
          rubric: 'Evaluate for: 1) Correct use of useState to store debounced value, 2) useEffect with proper dependency array, 3) setTimeout for delay, 4) clearTimeout for cleanup and reset, 5) Return statement for debounced value, 6) Clean code structure.',
          keyPoints: ['useState', 'useEffect', 'setTimeout', 'clearTimeout', 'cleanup', 'return', 'debounce', 'delay'],
          points: 30,
        },
      ],
    },
    {
      id: 'be-sde2',
      title: 'Backend Developer Assessment',
      role: 'be-sde2',
      track: 'backend',
      seniority: 'mid',
      experience: '3-6 years',
      timeMinutes: 45,
      description: 'Assessment for Backend Developer position focusing on Java/Node.js, databases, Kafka, Redis, and microservices.',
      skills: ['Java/Node.js', 'PostgreSQL', 'MongoDB', 'Kafka', 'Redis', 'Microservices'],
      questions: [
        {
          type: 'mcq',
          content: 'In Apache Kafka, what is the purpose of a Consumer Group?',
          options: [
            { id: 'a', text: 'To store messages persistently', isCorrect: false },
            { id: 'b', text: 'To allow multiple consumers to read from the same topic with load balancing and fault tolerance', isCorrect: true },
            { id: 'c', text: 'To encrypt messages in transit', isCorrect: false },
            { id: 'd', text: 'To compress messages for storage', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['consumer group', 'load balancing', 'fault tolerance', 'partition', 'offset'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which Redis eviction policy removes the least recently used keys when memory is full?',
          options: [
            { id: 'a', text: 'volatile-ttl', isCorrect: false },
            { id: 'b', text: 'allkeys-random', isCorrect: false },
            { id: 'c', text: 'allkeys-lru', isCorrect: true },
            { id: 'd', text: 'noeviction', isCorrect: false },
          ],
          correctAnswer: 'c',
          keyPoints: ['lru', 'eviction', 'memory', 'allkeys', 'cache'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which design pattern is best suited for creating objects without specifying the exact class to instantiate?',
          options: [
            { id: 'a', text: 'Singleton Pattern', isCorrect: false },
            { id: 'b', text: 'Factory Pattern', isCorrect: true },
            { id: 'c', text: 'Observer Pattern', isCorrect: false },
            { id: 'd', text: 'Strategy Pattern', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['factory', 'creational', 'instantiate', 'object creation', 'abstraction'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'In MongoDB, which index type is most efficient for queries that need to match on multiple fields?',
          options: [
            { id: 'a', text: 'Single field index', isCorrect: false },
            { id: 'b', text: 'Compound index', isCorrect: true },
            { id: 'c', text: 'Text index', isCorrect: false },
            { id: 'd', text: 'Hashed index', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['compound', 'index', 'multiple fields', 'query optimization'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which pattern is used to handle failures gracefully in microservices by preventing cascading failures?',
          options: [
            { id: 'a', text: 'Saga Pattern', isCorrect: false },
            { id: 'b', text: 'Circuit Breaker Pattern', isCorrect: true },
            { id: 'c', text: 'CQRS Pattern', isCorrect: false },
            { id: 'd', text: 'Event Sourcing Pattern', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['circuit breaker', 'fault tolerance', 'cascading', 'resilience', 'fallback'],
          points: 10,
        },
        {
          type: 'short_answer',
          content: 'Design an event-driven order processing system using Apache Kafka for an e-commerce platform. Explain how you would handle: (1) Order creation, (2) Payment processing, (3) Inventory updates, and (4) Notification delivery. Include error handling strategy.',
          rubric: 'Evaluate for: 1) Clear topic design for each service, 2) Consumer groups for scaling, 3) Dead Letter Queue (DLQ) for failed messages, 4) Idempotent consumers for retry handling, 5) Saga or eventual consistency pattern, 6) Monitoring and alerting considerations.',
          keyPoints: ['topic', 'consumer group', 'dlq', 'dead letter', 'idempotent', 'saga', 'partition', 'offset', 'retry', 'event'],
          points: 20,
        },
        {
          type: 'short_answer',
          content: 'You need to implement a caching layer using Redis for a high-traffic product catalog API. Describe your caching strategy including: cache invalidation approach, handling cache stampede, TTL strategy, and graceful degradation on cache failures.',
          rubric: 'Evaluate for: 1) Cache-aside pattern explanation, 2) TTL with jitter to prevent thundering herd, 3) Cache stampede prevention (locking or probabilistic early expiration), 4) Graceful degradation to database on failure, 5) Cache warming strategy, 6) Hit ratio monitoring.',
          keyPoints: ['cache-aside', 'ttl', 'jitter', 'stampede', 'lock', 'invalidation', 'fallback', 'warming', 'hit ratio', 'redis'],
          points: 20,
        },
        {
          type: 'coding',
          content: 'Implement a Token Bucket rate limiter class that can be used to limit API requests.\n\nRequirements:\n1. Configurable bucket size (max tokens) and refill rate (tokens per second)\n2. `tryAcquire()` method returns true if request is allowed, false if rate limited\n3. Tokens should refill at a steady rate over time\n4. Handle edge cases (empty bucket, time-based refill)',
          starterCode: `class RateLimiter {
  constructor({ bucketSize, refillRate }) {
    // bucketSize: maximum tokens
    // refillRate: tokens added per second
    // Your implementation here
  }

  tryAcquire() {
    // Returns true if token acquired, false if rate limited
    // Your implementation here
  }
}

// Test:
// const limiter = new RateLimiter({ bucketSize: 5, refillRate: 1 });
// limiter.tryAcquire(); // true
// ... 5 more calls
// limiter.tryAcquire(); // false (bucket empty)`,
          language: 'javascript',
          rubric: 'Evaluate for: 1) Proper token tracking with bucketSize, 2) Time-based refill calculation, 3) Correct tryAcquire logic, 4) Use of Date.now() or similar for timing, 5) Math.min to cap at bucket size, 6) Clean implementation.',
          keyPoints: ['tokens', 'bucket', 'refill', 'timestamp', 'Date.now', 'Math.min', 'rate', 'limit'],
          points: 30,
        },
      ],
    },
    {
      id: 'fe-sde3',
      title: 'Senior Frontend Developer Assessment',
      role: 'fe-sde3',
      track: 'frontend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Assessment for Senior Frontend Developer position focusing on architecture, performance optimization, and advanced React patterns.',
      skills: ['React Architecture', 'State Management', 'Performance', 'Micro Frontend', 'Testing', 'CI/CD'],
      questions: [
        {
          type: 'mcq',
          content: "What is the primary purpose of React's Concurrent Mode?",
          options: [
            { id: 'a', text: 'To enable server-side rendering', isCorrect: false },
            { id: 'b', text: 'To allow React to interrupt rendering work and prioritize urgent updates', isCorrect: true },
            { id: 'c', text: 'To compile React code to native mobile apps', isCorrect: false },
            { id: 'd', text: 'To enable TypeScript support', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['concurrent', 'interrupt', 'prioritize', 'urgent', 'rendering'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'In a Micro Frontend architecture, which approach provides the best runtime isolation between micro apps?',
          options: [
            { id: 'a', text: 'NPM packages', isCorrect: false },
            { id: 'b', text: 'iframes', isCorrect: true },
            { id: 'c', text: 'Web Components', isCorrect: false },
            { id: 'd', text: 'Module Federation', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['iframe', 'isolation', 'sandbox', 'runtime', 'security'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which strategy is most effective for code splitting in a large React application?',
          options: [
            { id: 'a', text: 'Split by file size only', isCorrect: false },
            { id: 'b', text: 'Route-based splitting with React.lazy and Suspense', isCorrect: true },
            { id: 'c', text: 'Never split code to avoid network requests', isCorrect: false },
            { id: 'd', text: 'Split every component into separate bundles', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['lazy', 'suspense', 'route', 'code splitting', 'dynamic import'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'What is the purpose of the useTransition hook in React 18?',
          options: [
            { id: 'a', text: 'To animate component transitions', isCorrect: false },
            { id: 'b', text: 'To mark state updates as non-urgent, keeping the UI responsive', isCorrect: true },
            { id: 'c', text: 'To handle page navigation', isCorrect: false },
            { id: 'd', text: 'To manage CSS transitions', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['useTransition', 'non-urgent', 'responsive', 'concurrent', 'priority'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'Which testing approach provides the highest confidence for React components?',
          options: [
            { id: 'a', text: 'Unit tests only', isCorrect: false },
            { id: 'b', text: 'Integration tests with React Testing Library', isCorrect: true },
            { id: 'c', text: 'Snapshot tests only', isCorrect: false },
            { id: 'd', text: 'Manual testing', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['integration', 'testing library', 'user behavior', 'confidence', 'RTL'],
          points: 10,
        },
        {
          type: 'short_answer',
          content: 'Design the state management architecture for a large-scale e-commerce application. Compare Redux Toolkit, Zustand, and React Query. Explain when you would use each and how they can work together.',
          rubric: 'Evaluate for: 1) Clear understanding of each library purpose, 2) Redux for complex global state with middleware needs, 3) Zustand for simpler global state, 4) React Query for server state/caching, 5) How they complement each other, 6) Performance considerations.',
          keyPoints: ['redux', 'zustand', 'react-query', 'server state', 'client state', 'cache', 'middleware', 'devtools', 'global'],
          points: 25,
        },
        {
          type: 'short_answer',
          content: 'You need to implement a Micro Frontend architecture for a platform with 5 teams working on different features. Describe your approach including: module federation setup, shared dependencies, routing, and communication between micro apps.',
          rubric: 'Evaluate for: 1) Webpack Module Federation explanation, 2) Shared React/vendor bundles strategy, 3) Shell app routing approach, 4) Event bus or custom events for communication, 5) Independent deployment strategy, 6) Versioning and compatibility.',
          keyPoints: ['module federation', 'webpack', 'shell', 'routing', 'event', 'shared', 'deploy', 'version', 'communication', 'host'],
          points: 25,
        },
        {
          type: 'coding',
          content: 'Implement a custom hook `useInfiniteScroll` that handles infinite scrolling for a list. The hook should:\n\n1. Accept a callback function to load more data\n2. Use Intersection Observer for efficient scroll detection\n3. Handle loading states\n4. Support a threshold for triggering early loads\n5. Clean up observers on unmount',
          starterCode: `function useInfiniteScroll(loadMore, options = {}) {
  // options: { threshold: 0.5, rootMargin: '100px' }
  // Your implementation here
  // Return: { ref, isLoading, hasMore }
  
}

// Usage:
// const { ref, isLoading } = useInfiniteScroll(fetchNextPage);
// <div ref={ref}>Loading trigger</div>`,
          language: 'javascript',
          rubric: 'Evaluate for: 1) IntersectionObserver usage, 2) useRef for element reference, 3) useCallback for stable callback, 4) useEffect with proper cleanup, 5) Loading state management, 6) Threshold and rootMargin options.',
          keyPoints: ['IntersectionObserver', 'useRef', 'useCallback', 'useEffect', 'cleanup', 'threshold', 'loading', 'observe', 'disconnect'],
          points: 30,
        },
      ],
    },
    {
      id: 'be-sde3',
      title: 'Senior Backend Developer Assessment',
      role: 'be-sde3',
      track: 'backend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Assessment for Senior Backend Developer position focusing on system design, distributed systems, Kubernetes, and architecture patterns.',
      skills: ['System Design', 'Kubernetes', 'Docker', 'Kafka', 'Redis', 'CQRS/Saga', 'HLD/LLD'],
      questions: [
        {
          type: 'mcq',
          content: 'In Kubernetes, what is the difference between a Deployment and a StatefulSet?',
          options: [
            { id: 'a', text: 'Deployments are for stateless apps, StatefulSets provide stable network identities and persistent storage for stateful apps', isCorrect: true },
            { id: 'b', text: 'StatefulSets are deprecated in favor of Deployments', isCorrect: false },
            { id: 'c', text: 'Deployments support rolling updates, StatefulSets do not', isCorrect: false },
            { id: 'd', text: 'There is no functional difference', isCorrect: false },
          ],
          correctAnswer: 'a',
          keyPoints: ['stateless', 'stateful', 'persistent', 'identity', 'storage', 'pod'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'What is the primary benefit of implementing the CQRS (Command Query Responsibility Segregation) pattern?',
          options: [
            { id: 'a', text: 'It reduces the number of database tables needed', isCorrect: false },
            { id: 'b', text: 'It allows independent scaling and optimization of read and write operations', isCorrect: true },
            { id: 'c', text: 'It eliminates the need for caching', isCorrect: false },
            { id: 'd', text: 'It simplifies the codebase by using a single model', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['cqrs', 'read', 'write', 'scaling', 'optimization', 'separate'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'In the Saga pattern for distributed transactions, what is a compensating transaction?',
          options: [
            { id: 'a', text: 'A transaction that runs in parallel to speed up processing', isCorrect: false },
            { id: 'b', text: 'A transaction that undoes the effects of a previous transaction when a later step fails', isCorrect: true },
            { id: 'c', text: 'A transaction that compensates for network latency', isCorrect: false },
            { id: 'd', text: 'A transaction that handles duplicate messages', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['compensating', 'undo', 'rollback', 'saga', 'failure', 'distributed'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'What is the main advantage of using multi-stage Docker builds?',
          options: [
            { id: 'a', text: 'Faster build times by parallelizing stages', isCorrect: false },
            { id: 'b', text: 'Smaller final image size by excluding build-time dependencies', isCorrect: true },
            { id: 'c', text: 'Automatic security scanning of images', isCorrect: false },
            { id: 'd', text: 'Built-in load balancing between stages', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['multi-stage', 'image size', 'build dependencies', 'production', 'optimize'],
          points: 10,
        },
        {
          type: 'mcq',
          content: 'How does Kafka achieve exactly-once semantics (EOS) for producers?',
          options: [
            { id: 'a', text: 'By using synchronous writes only', isCorrect: false },
            { id: 'b', text: 'Through idempotent producers and transactional writes', isCorrect: true },
            { id: 'c', text: 'By storing messages in memory only', isCorrect: false },
            { id: 'd', text: 'Through automatic message deduplication at the consumer', isCorrect: false },
          ],
          correctAnswer: 'b',
          keyPoints: ['exactly-once', 'idempotent', 'transactional', 'eos', 'producer'],
          points: 10,
        },
        {
          type: 'short_answer',
          content: 'Design a High-Level Architecture (HLD) for a real-time order tracking system for a large e-commerce platform handling 100K orders per day. Include: system components, data flow, scaling strategy for 10x traffic spikes, and monitoring approach.',
          rubric: 'Evaluate for: 1) Clear component separation (API Gateway, services), 2) Kafka for event streaming, 3) Redis for real-time cache, 4) Database choices (SQL + NoSQL), 5) WebSocket/SSE for real-time updates, 6) Kubernetes HPA for scaling, 7) Prometheus/Grafana for monitoring, 8) Capacity planning awareness.',
          keyPoints: ['api gateway', 'microservice', 'kafka', 'redis', 'websocket', 'kubernetes', 'hpa', 'prometheus', 'grafana', 'scaling', 'event'],
          points: 25,
        },
        {
          type: 'short_answer',
          content: 'A critical production issue: Users report that order confirmations are delayed by 5-10 minutes during peak hours. The system uses Kafka, Redis, and PostgreSQL on Kubernetes. Describe your systematic debugging approach and potential solutions.',
          rubric: 'Evaluate for: 1) Check Kafka consumer lag first, 2) Redis SLOWLOG and connection pool, 3) PostgreSQL slow queries (pg_stat_statements), 4) Kubernetes pod resources (kubectl top), 5) Distributed tracing (Jaeger/Zipkin), 6) Immediate mitigation (scale consumers), 7) Long-term fixes (optimize, add partitions).',
          keyPoints: ['consumer lag', 'slowlog', 'pg_stat', 'kubectl', 'tracing', 'jaeger', 'scale', 'partition', 'connection pool', 'debug'],
          points: 25,
        },
        {
          type: 'coding',
          content: 'Implement a retry mechanism with exponential backoff and jitter for handling transient failures in distributed systems.\n\nRequirements:\n1. `retryWithBackoff(fn, options)` that retries a function on failure\n2. Support: maxRetries, initialDelay, maxDelay, backoffMultiplier\n3. Add jitter (randomization) to prevent thundering herd\n4. Return result on success or throw after all retries exhausted\n5. Log retry attempts',
          starterCode: `async function retryWithBackoff(fn, options = {}) {
  const {
    maxRetries = 3,
    initialDelay = 100,
    maxDelay = 5000,
    backoffMultiplier = 2,
    jitterFactor = 0.1
  } = options;

  // Your implementation here
}

// Test:
// let attempts = 0;
// const flakyFn = async () => {
//   attempts++;
//   if (attempts < 3) throw new Error('Fail');
//   return 'Success';
// };
// await retryWithBackoff(flakyFn); // Should succeed on 3rd attempt`,
          language: 'javascript',
          rubric: 'Evaluate for: 1) Proper retry loop with maxRetries, 2) Exponential backoff calculation, 3) Jitter implementation with Math.random, 4) Math.min for maxDelay cap, 5) Proper async/await and try/catch, 6) Logging of attempts, 7) Final error throw after exhaustion.',
          keyPoints: ['retry', 'backoff', 'jitter', 'Math.random', 'Math.min', 'await', 'try', 'catch', 'delay', 'exponential'],
          points: 30,
        },
      ],
    },
  ];

  // Generate SQL for assessments
  sql += '-- ============================================\n';
  sql += '-- Assessments\n';
  sql += '-- ============================================\n\n';

  for (const assessment of assessments) {
    const { questions, ...assessData } = assessment;
    
    sql += `-- Assessment: ${assessData.title}\n`;
    sql += `INSERT INTO "Assessment" (id, title, role, track, seniority, experience, "timeMinutes", description, skills, status, "passThreshold", "createdAt", "updatedAt") VALUES (\n`;
    sql += `  '${assessData.id}',\n`;
    sql += `  ${escapeSQL(assessData.title)},\n`;
    sql += `  ${escapeSQL(assessData.role)},\n`;
    sql += `  ${escapeSQL(assessData.track)},\n`;
    sql += `  ${escapeSQL(assessData.seniority)},\n`;
    sql += `  ${escapeSQL(assessData.experience)},\n`;
    sql += `  ${assessData.timeMinutes},\n`;
    sql += `  ${escapeSQL(assessData.description)},\n`;
    sql += `  ${arrayToSQL(assessData.skills)},\n`;
    sql += `  'published',\n`;
    sql += `  60.0,\n`;
    sql += `  NOW(),\n`;
    sql += `  NOW()\n`;
    sql += `) ON CONFLICT (id) DO UPDATE SET\n`;
    sql += `  title = EXCLUDED.title,\n`;
    sql += `  description = EXCLUDED.description,\n`;
    sql += `  skills = EXCLUDED.skills,\n`;
    sql += `  "updatedAt" = NOW();\n\n`;

    // Generate SQL for questions
    sql += `-- Questions for ${assessData.title}\n`;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      // Generate deterministic UUID based on assessment ID and question index
      const questionId = deterministicUUID(`${assessData.id}-q${i + 1}`);
      
      sql += `INSERT INTO "Question" (id, "assessmentId", type, content, options, "correctAnswer", rubric, "keyPoints", "starterCode", language, points, "orderIndex", "createdAt") VALUES (\n`;
      sql += `  '${questionId}',\n`;
      sql += `  '${assessData.id}',\n`;
      sql += `  ${escapeSQL(q.type)},\n`;
      sql += `  ${escapeSQL(q.content)},\n`;
      sql += `  ${jsonToSQL(q.options)},\n`;
      sql += `  ${q.correctAnswer ? escapeSQL(q.correctAnswer) : 'NULL'},\n`;
      sql += `  ${q.rubric ? escapeSQL(q.rubric) : 'NULL'},\n`;
      sql += `  ${arrayToSQL(q.keyPoints)},\n`;
      sql += `  ${q.starterCode ? escapeSQL(q.starterCode) : 'NULL'},\n`;
      sql += `  ${q.language ? escapeSQL(q.language) : 'NULL'},\n`;
      sql += `  ${q.points},\n`;
      sql += `  ${i + 1},\n`;
      sql += `  NOW()\n`;
      sql += `) ON CONFLICT (id) DO NOTHING;\n\n`;
    }
  }

  sql += '-- ============================================\n';
  sql += '-- Seed Data Complete\n';
  sql += '-- ============================================\n';

  return sql;
}

generateSQL().then(sql => {
  console.log(sql);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

