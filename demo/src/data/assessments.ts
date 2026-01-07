// Assessment Data for ScreenFlow Demo
// Based on actual Reliance Retail Swadesh JDs

export interface Question {
  id: string;
  type: 'mcq' | 'short_answer' | 'coding';
  content: string;
  options?: Array<{ id: string; text: string; isCorrect: boolean }>;
  correctAnswer?: string;
  rubric?: string;
  starterCode?: string;
  language?: string;
  points: number;
  keyPoints?: string[];
}

export interface Assessment {
  id: string;
  title: string;
  role: string;
  track: 'frontend' | 'backend';
  seniority: 'mid' | 'senior';
  experience: string;
  timeMinutes: number;
  description: string;
  skills: string[];
  questions: Question[];
}

export const assessments: Record<string, Assessment> = {
  'fe-sde2': {
    id: 'fe-sde2',
    title: 'Frontend Developer Assessment',
    role: 'SDE-2 Frontend',
    track: 'frontend',
    seniority: 'mid',
    experience: '5-10 years',
    timeMinutes: 45,
    description: 'Assessment for Frontend Developer position focusing on React.js, Redux, JavaScript ES6+, and performance optimization.',
    skills: ['React.js', 'Redux', 'JavaScript ES6+', 'CSS3', 'Micro Frontend', 'Performance'],
    questions: [
      {
        id: 'fe-mcq-1',
        type: 'mcq',
        content: 'In Redux, which of the following correctly describes the data flow pattern?',
        options: [
          { id: 'a', text: 'View → Reducer → Action → Store → View', isCorrect: false },
          { id: 'b', text: 'View → Action → Reducer → Store → View', isCorrect: true },
          { id: 'c', text: 'Store → Action → Reducer → View → Store', isCorrect: false },
          { id: 'd', text: 'Action → View → Store → Reducer → Action', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe-mcq-2',
        type: 'mcq',
        content: 'Which React hook should you use to memoize an expensive calculation that depends on specific values?',
        options: [
          { id: 'a', text: 'useCallback', isCorrect: false },
          { id: 'b', text: 'useMemo', isCorrect: true },
          { id: 'c', text: 'useEffect', isCorrect: false },
          { id: 'd', text: 'useRef', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe-mcq-3',
        type: 'mcq',
        content: 'In CSS Grid, which property is used to define the gap between grid items?',
        options: [
          { id: 'a', text: 'grid-spacing', isCorrect: false },
          { id: 'b', text: 'grid-gap or gap', isCorrect: true },
          { id: 'c', text: 'grid-margin', isCorrect: false },
          { id: 'd', text: 'grid-padding', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe-mcq-4',
        type: 'mcq',
        content: 'Which of the following is a key benefit of Micro Frontend architecture?',
        options: [
          { id: 'a', text: 'Single codebase for easier debugging', isCorrect: false },
          { id: 'b', text: 'Independent deployment and team autonomy for different modules', isCorrect: true },
          { id: 'c', text: 'Reduced bundle size by combining all modules', isCorrect: false },
          { id: 'd', text: 'Elimination of cross-browser compatibility issues', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe-mcq-5',
        type: 'mcq',
        content: `What is the output of the following ES6 code?
\`\`\`javascript
const arr = [1, 2, 3];
const [a, ...rest] = arr;
console.log(rest);
\`\`\``,
        options: [
          { id: 'a', text: '[1]', isCorrect: false },
          { id: 'b', text: '[2, 3]', isCorrect: true },
          { id: 'c', text: '[1, 2, 3]', isCorrect: false },
          { id: 'd', text: 'undefined', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe-short-1',
        type: 'short_answer',
        content: 'Explain the difference between controlled and uncontrolled components in React. When would you use each approach? Provide examples.',
        rubric: 'Key points: Controlled components have React state managing form data (value prop + onChange). Uncontrolled components let DOM handle form data (uses refs). Use controlled for validation/dynamic forms, uncontrolled for simple forms/file inputs.',
        keyPoints: ['controlled', 'uncontrolled', 'state', 'ref', 'onChange', 'value', 'form', 'validation'],
        points: 20,
      },
      {
        id: 'fe-short-2',
        type: 'short_answer',
        content: 'A React application is experiencing slow performance with a product listing page that renders 1000+ items. Users report lag when scrolling and filtering. Describe your approach to diagnose and fix these performance issues.',
        rubric: 'Key points: Virtualization (react-window), React DevTools Profiler, useMemo/useCallback, pagination/infinite scroll, debouncing filters, code splitting, React.memo.',
        keyPoints: ['virtualization', 'react-window', 'useMemo', 'useCallback', 'memo', 'profiler', 'debounce', 'pagination', 'lazy'],
        points: 20,
      },
      {
        id: 'fe-code-1',
        type: 'coding',
        content: `Implement a custom React hook \`useDebounce(value, delay)\` that debounces a value. This is commonly used for search inputs to avoid making API calls on every keystroke.

Requirements:
1. Accept a value and delay in milliseconds
2. Return the debounced value that updates only after the specified delay
3. If the value changes before the delay expires, the timer should reset
4. Clean up the timeout when the component unmounts`,
        starterCode: `function useDebounce(value, delay) {
  // Your implementation here
  // Hint: Use useState and useEffect
  
}

// Test: This should log the value only after 500ms of no changes
// const debouncedValue = useDebounce(searchTerm, 500);`,
        language: 'javascript',
        keyPoints: ['useState', 'useEffect', 'setTimeout', 'clearTimeout', 'cleanup', 'return'],
        points: 30,
      },
    ],
  },

  'fe-sde3': {
    id: 'fe-sde3',
    title: 'Senior Frontend Developer Assessment',
    role: 'SDE-3 Frontend',
    track: 'frontend',
    seniority: 'senior',
    experience: '7+ years',
    timeMinutes: 60,
    description: 'Assessment for Senior Frontend Developer position focusing on architecture, performance optimization, and advanced React patterns.',
    skills: ['React Architecture', 'State Management', 'Performance', 'Micro Frontend', 'Testing', 'CI/CD'],
    questions: [
      {
        id: 'fe3-mcq-1',
        type: 'mcq',
        content: 'What is the primary purpose of React\'s Concurrent Mode?',
        options: [
          { id: 'a', text: 'To enable server-side rendering', isCorrect: false },
          { id: 'b', text: 'To allow React to interrupt rendering work and prioritize urgent updates', isCorrect: true },
          { id: 'c', text: 'To compile React code to native mobile apps', isCorrect: false },
          { id: 'd', text: 'To enable TypeScript support', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe3-mcq-2',
        type: 'mcq',
        content: 'In a Micro Frontend architecture, which approach provides the best runtime isolation between micro apps?',
        options: [
          { id: 'a', text: 'NPM packages', isCorrect: false },
          { id: 'b', text: 'iframes', isCorrect: true },
          { id: 'c', text: 'Web Components', isCorrect: false },
          { id: 'd', text: 'Module Federation', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe3-mcq-3',
        type: 'mcq',
        content: 'Which strategy is most effective for code splitting in a large React application?',
        options: [
          { id: 'a', text: 'Split by file size only', isCorrect: false },
          { id: 'b', text: 'Route-based splitting with React.lazy and Suspense', isCorrect: true },
          { id: 'c', text: 'Never split code to avoid network requests', isCorrect: false },
          { id: 'd', text: 'Split every component into separate bundles', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe3-mcq-4',
        type: 'mcq',
        content: 'What is the purpose of the useTransition hook in React 18?',
        options: [
          { id: 'a', text: 'To animate component transitions', isCorrect: false },
          { id: 'b', text: 'To mark state updates as non-urgent, keeping the UI responsive', isCorrect: true },
          { id: 'c', text: 'To handle page navigation', isCorrect: false },
          { id: 'd', text: 'To manage CSS transitions', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe3-mcq-5',
        type: 'mcq',
        content: 'Which testing approach provides the highest confidence for React components?',
        options: [
          { id: 'a', text: 'Unit tests only', isCorrect: false },
          { id: 'b', text: 'Integration tests with React Testing Library', isCorrect: true },
          { id: 'c', text: 'Snapshot tests only', isCorrect: false },
          { id: 'd', text: 'Manual testing', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'fe3-short-1',
        type: 'short_answer',
        content: 'Design the state management architecture for a large-scale e-commerce application. Compare Redux Toolkit, Zustand, and React Query. Explain when you would use each and how they can work together.',
        rubric: 'Key points: Redux for complex global state, Zustand for simpler cases, React Query for server state. Discuss separation of concerns, caching, optimistic updates, and performance.',
        keyPoints: ['redux', 'zustand', 'react-query', 'server state', 'client state', 'cache', 'optimistic', 'middleware', 'devtools'],
        points: 25,
      },
      {
        id: 'fe3-short-2',
        type: 'short_answer',
        content: 'You need to implement a Micro Frontend architecture for a platform with 5 teams working on different features. Describe your approach including: module federation setup, shared dependencies, routing, and communication between micro apps.',
        rubric: 'Key points: Webpack Module Federation, shared React/vendor bundles, shell app routing, event bus or custom events for communication, independent deployments, versioning strategy.',
        keyPoints: ['module federation', 'webpack', 'shell', 'routing', 'event', 'shared', 'deploy', 'version', 'communication'],
        points: 25,
      },
      {
        id: 'fe3-code-1',
        type: 'coding',
        content: `Implement a custom hook \`useInfiniteScroll\` that handles infinite scrolling for a list. The hook should:

1. Accept a callback function to load more data
2. Use Intersection Observer for efficient scroll detection
3. Handle loading states
4. Support a threshold for triggering early loads
5. Clean up observers on unmount`,
        starterCode: `function useInfiniteScroll(loadMore, options = {}) {
  // options: { threshold: 0.5, rootMargin: '100px' }
  // Your implementation here
  // Return: { ref, isLoading, hasMore }
  
}

// Usage:
// const { ref, isLoading } = useInfiniteScroll(fetchNextPage);
// <div ref={ref}>Loading trigger</div>`,
        language: 'javascript',
        keyPoints: ['IntersectionObserver', 'useRef', 'useCallback', 'useEffect', 'cleanup', 'threshold', 'loading'],
        points: 30,
      },
    ],
  },

  'be-sde2': {
    id: 'be-sde2',
    title: 'Backend Developer Assessment',
    role: 'SDE-2 Backend',
    track: 'backend',
    seniority: 'mid',
    experience: '3-6 years',
    timeMinutes: 45,
    description: 'Assessment for Backend Developer position focusing on Java/Node.js, databases, Kafka, Redis, and microservices.',
    skills: ['Java/Node.js', 'PostgreSQL', 'MongoDB', 'Kafka', 'Redis', 'Microservices'],
    questions: [
      {
        id: 'be-mcq-1',
        type: 'mcq',
        content: 'In Apache Kafka, what is the purpose of a Consumer Group?',
        options: [
          { id: 'a', text: 'To store messages persistently', isCorrect: false },
          { id: 'b', text: 'To allow multiple consumers to read from the same topic with load balancing and fault tolerance', isCorrect: true },
          { id: 'c', text: 'To encrypt messages in transit', isCorrect: false },
          { id: 'd', text: 'To compress messages for storage', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be-mcq-2',
        type: 'mcq',
        content: 'Which Redis eviction policy removes the least recently used keys when memory is full?',
        options: [
          { id: 'a', text: 'volatile-ttl', isCorrect: false },
          { id: 'b', text: 'allkeys-random', isCorrect: false },
          { id: 'c', text: 'allkeys-lru', isCorrect: true },
          { id: 'd', text: 'noeviction', isCorrect: false },
        ],
        correctAnswer: 'c',
        points: 10,
      },
      {
        id: 'be-mcq-3',
        type: 'mcq',
        content: 'Which design pattern is best suited for creating objects without specifying the exact class to instantiate?',
        options: [
          { id: 'a', text: 'Singleton Pattern', isCorrect: false },
          { id: 'b', text: 'Factory Pattern', isCorrect: true },
          { id: 'c', text: 'Observer Pattern', isCorrect: false },
          { id: 'd', text: 'Strategy Pattern', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be-mcq-4',
        type: 'mcq',
        content: 'In MongoDB, which index type is most efficient for queries that need to match on multiple fields?',
        options: [
          { id: 'a', text: 'Single field index', isCorrect: false },
          { id: 'b', text: 'Compound index', isCorrect: true },
          { id: 'c', text: 'Text index', isCorrect: false },
          { id: 'd', text: 'Hashed index', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be-mcq-5',
        type: 'mcq',
        content: 'Which pattern is used to handle failures gracefully in microservices by preventing cascading failures?',
        options: [
          { id: 'a', text: 'Saga Pattern', isCorrect: false },
          { id: 'b', text: 'Circuit Breaker Pattern', isCorrect: true },
          { id: 'c', text: 'CQRS Pattern', isCorrect: false },
          { id: 'd', text: 'Event Sourcing Pattern', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be-short-1',
        type: 'short_answer',
        content: 'Design an event-driven order processing system using Apache Kafka for an e-commerce platform. Explain how you would handle: (1) Order creation, (2) Payment processing, (3) Inventory updates, and (4) Notification delivery. Include error handling strategy.',
        rubric: 'Key points: Topic design, consumer groups, Dead Letter Queue (DLQ), idempotent consumers, saga pattern for distributed transactions, monitoring.',
        keyPoints: ['topic', 'consumer group', 'dlq', 'dead letter', 'idempotent', 'saga', 'partition', 'offset', 'retry'],
        points: 20,
      },
      {
        id: 'be-short-2',
        type: 'short_answer',
        content: 'You need to implement a caching layer using Redis for a high-traffic product catalog API. Describe your caching strategy including: cache invalidation approach, handling cache stampede, TTL strategy, and graceful degradation on cache failures.',
        rubric: 'Key points: Cache-aside pattern, TTL with jitter, cache stampede prevention (locking/probabilistic early expiration), graceful degradation, cache warming.',
        keyPoints: ['cache-aside', 'ttl', 'jitter', 'stampede', 'lock', 'invalidation', 'fallback', 'warming', 'hit ratio'],
        points: 20,
      },
      {
        id: 'be-code-1',
        type: 'coding',
        content: `Implement a Token Bucket rate limiter class that can be used to limit API requests.

Requirements:
1. Configurable bucket size (max tokens) and refill rate (tokens per second)
2. \`tryAcquire()\` method returns true if request is allowed, false if rate limited
3. Tokens should refill at a steady rate over time
4. Handle edge cases (empty bucket, time-based refill)`,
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
        keyPoints: ['tokens', 'bucket', 'refill', 'timestamp', 'Date.now', 'Math.min', 'rate'],
        points: 30,
      },
    ],
  },

  'be-sde3': {
    id: 'be-sde3',
    title: 'Senior Backend Developer Assessment',
    role: 'SDE-3 Backend',
    track: 'backend',
    seniority: 'senior',
    experience: '7+ years',
    timeMinutes: 60,
    description: 'Assessment for Senior Backend Developer position focusing on system design, distributed systems, Kubernetes, and architecture patterns.',
    skills: ['System Design', 'Kubernetes', 'Docker', 'Kafka', 'Redis', 'CQRS/Saga', 'HLD/LLD'],
    questions: [
      {
        id: 'be3-mcq-1',
        type: 'mcq',
        content: 'In Kubernetes, what is the difference between a Deployment and a StatefulSet?',
        options: [
          { id: 'a', text: 'Deployments are for stateless apps, StatefulSets provide stable network identities and persistent storage for stateful apps', isCorrect: true },
          { id: 'b', text: 'StatefulSets are deprecated in favor of Deployments', isCorrect: false },
          { id: 'c', text: 'Deployments support rolling updates, StatefulSets do not', isCorrect: false },
          { id: 'd', text: 'There is no functional difference', isCorrect: false },
        ],
        correctAnswer: 'a',
        points: 10,
      },
      {
        id: 'be3-mcq-2',
        type: 'mcq',
        content: 'What is the primary benefit of implementing the CQRS (Command Query Responsibility Segregation) pattern?',
        options: [
          { id: 'a', text: 'It reduces the number of database tables needed', isCorrect: false },
          { id: 'b', text: 'It allows independent scaling and optimization of read and write operations', isCorrect: true },
          { id: 'c', text: 'It eliminates the need for caching', isCorrect: false },
          { id: 'd', text: 'It simplifies the codebase by using a single model', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be3-mcq-3',
        type: 'mcq',
        content: 'In the Saga pattern for distributed transactions, what is a compensating transaction?',
        options: [
          { id: 'a', text: 'A transaction that runs in parallel to speed up processing', isCorrect: false },
          { id: 'b', text: 'A transaction that undoes the effects of a previous transaction when a later step fails', isCorrect: true },
          { id: 'c', text: 'A transaction that compensates for network latency', isCorrect: false },
          { id: 'd', text: 'A transaction that handles duplicate messages', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be3-mcq-4',
        type: 'mcq',
        content: 'What is the main advantage of using multi-stage Docker builds?',
        options: [
          { id: 'a', text: 'Faster build times by parallelizing stages', isCorrect: false },
          { id: 'b', text: 'Smaller final image size by excluding build-time dependencies', isCorrect: true },
          { id: 'c', text: 'Automatic security scanning of images', isCorrect: false },
          { id: 'd', text: 'Built-in load balancing between stages', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be3-mcq-5',
        type: 'mcq',
        content: 'How does Kafka achieve exactly-once semantics (EOS) for producers?',
        options: [
          { id: 'a', text: 'By using synchronous writes only', isCorrect: false },
          { id: 'b', text: 'Through idempotent producers and transactional writes', isCorrect: true },
          { id: 'c', text: 'By storing messages in memory only', isCorrect: false },
          { id: 'd', text: 'Through automatic message deduplication at the consumer', isCorrect: false },
        ],
        correctAnswer: 'b',
        points: 10,
      },
      {
        id: 'be3-short-1',
        type: 'short_answer',
        content: 'Design a High-Level Architecture (HLD) for a real-time order tracking system for a large e-commerce platform handling 100K orders per day. Include: system components, data flow, scaling strategy for 10x traffic spikes, and monitoring approach.',
        rubric: 'Key points: API Gateway, microservices separation, Kafka for events, Redis for real-time cache, PostgreSQL + MongoDB, WebSocket/SSE, Kubernetes HPA, Prometheus/Grafana.',
        keyPoints: ['api gateway', 'microservice', 'kafka', 'redis', 'websocket', 'kubernetes', 'hpa', 'prometheus', 'grafana', 'scaling'],
        points: 25,
      },
      {
        id: 'be3-short-2',
        type: 'short_answer',
        content: 'A critical production issue: Users report that order confirmations are delayed by 5-10 minutes during peak hours. The system uses Kafka, Redis, and PostgreSQL on Kubernetes. Describe your systematic debugging approach and potential solutions.',
        rubric: 'Key points: Check Kafka consumer lag, Redis SLOWLOG, PostgreSQL slow queries, pod resources, distributed tracing, immediate mitigation (scale consumers), long-term fixes.',
        keyPoints: ['consumer lag', 'slowlog', 'pg_stat', 'kubectl', 'tracing', 'jaeger', 'scale', 'partition', 'connection pool'],
        points: 25,
      },
      {
        id: 'be3-code-1',
        type: 'coding',
        content: `Implement a retry mechanism with exponential backoff and jitter for handling transient failures in distributed systems.

Requirements:
1. \`retryWithBackoff(fn, options)\` that retries a function on failure
2. Support: maxRetries, initialDelay, maxDelay, backoffMultiplier
3. Add jitter (randomization) to prevent thundering herd
4. Return result on success or throw after all retries exhausted
5. Log retry attempts`,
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
        keyPoints: ['retry', 'backoff', 'jitter', 'Math.random', 'Math.min', 'await', 'try', 'catch', 'delay'],
        points: 30,
      },
    ],
  },
};

export const roleOptions = [
  { value: 'fe-sde2', label: 'SDE-2 Frontend (5-10 years)', track: 'Frontend' },
  { value: 'fe-sde3', label: 'SDE-3 Frontend (7+ years)', track: 'Frontend' },
  { value: 'be-sde2', label: 'SDE-2 Backend (3-6 years)', track: 'Backend' },
  { value: 'be-sde3', label: 'SDE-3 Backend (7+ years)', track: 'Backend' },
];

