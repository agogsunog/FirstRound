import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database with practical questions from QnA...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.admin.upsert({
    where: { email: 'admin@screenflow.com' },
    update: {},
    create: {
      email: 'admin@screenflow.com',
      passwordHash: adminPassword,
      name: 'Admin User',
    },
  });
  console.log('✓ Admin user created');

  // Seed assessments
  const assessments = [
  {
    "id": "fe-sde2",
    "title": "Frontend Developer Assessment - SDE-2",
    "role": "fe-sde2",
    "track": "frontend",
    "seniority": "mid",
    "experience": "5-10 years",
    "timeMinutes": 45,
    "description": "Practical assessment focusing on React.js, performance optimization, state management, and real-world problem-solving.",
    "skills": [
      "React.js",
      "Redux",
      "JavaScript ES6+",
      "CSS3",
      "Performance",
      "Debugging"
    ],
    "questions": [
      {
        "type": "short_answer",
        "content": "Your React e-commerce app's product listing page takes 8 seconds to become interactive. The page shows 50 products with images, prices, and 'Add to Cart' buttons. Users are complaining they click 'Add to Cart' but nothing happens for several seconds. Describe your debugging approach and potential fixes, prioritizing by impact.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Identifies TTI (Time to Interactive) vs render time distinction\",\"Mentions React DevTools Profiler or Performance tab\",\"Understands hydration issues in SSR context\",\"Identifies likely causes: large bundle, blocking JS, unoptimized images\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Covers debugging methodology (measure first)\",\"Mentions code splitting / lazy loading\",\"Discusses image optimization (lazy load, srcset)\",\"Considers virtualization for 50+ items\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Prioritizes fixes by impact and effort\",\"Explains why each fix helps\",\"Structured response with clear steps\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Provides specific code patterns or tool names\",\"References real-world similar issues solved\"]}}",
        "keyPoints": [
          "React.lazy",
          "Suspense",
          "code splitting",
          "bundle analyzer",
          "Intersection Observer",
          "lazy loading",
          "virtualization",
          "react-window",
          "react-virtualized",
          "TTI",
          "hydration",
          "useCallback",
          "useMemo",
          "React.memo",
          "Lighthouse"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 1
      },
      {
        "type": "short_answer",
        "content": "You're building a checkout form with 12 fields across 3 steps. The PM wants real-time validation and the ability to save progress if the user leaves mid-checkout. How would you structure the state management? Explain your choice between local state, Context, Redux, or another solution.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands when Redux is overkill vs necessary\",\"Considers form library options (React Hook Form, Formik)\",\"Addresses persistence mechanism (localStorage, API)\",\"Handles validation timing correctly (onChange vs onBlur)\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Covers state shape design\",\"Addresses step navigation logic\",\"Considers error state handling\",\"Mentions debouncing for real-time validation\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Justifies technology choice clearly\",\"Explains trade-offs considered\",\"Describes data flow\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Provides state shape example\",\"References specific library features\"]}}",
        "keyPoints": [
          "React Hook Form",
          "Formik",
          "useReducer",
          "Context",
          "localStorage",
          "debounce",
          "touched",
          "dirty",
          "validation schema",
          "Yup",
          "Zod",
          "controlled components"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 2
      },
      {
        "type": "mcq",
        "content": "A React component re-renders 47 times when you type into a search input, causing lag. The component fetches search results on every keystroke. Which combination of techniques would MOST effectively fix this?",
        "options": [
          {
            "id": "A",
            "text": "Wrap the component in React.memo() and add useCallback to all functions",
            "is_correct": false,
            "feedback": "React.memo helps with props comparison but doesn't address the API call frequency issue"
          },
          {
            "id": "B",
            "text": "Debounce the API call, use useCallback for the handler, and consider useMemo for expensive computations in the results display",
            "is_correct": true,
            "feedback": "Correct - debouncing reduces API calls, useCallback prevents handler recreation, useMemo optimizes render"
          },
          {
            "id": "C",
            "text": "Move all state to Redux to centralize re-renders",
            "is_correct": false,
            "feedback": "Redux doesn't inherently reduce re-renders and adds unnecessary complexity for this use case"
          },
          {
            "id": "D",
            "text": "Use useRef instead of useState for the input value",
            "is_correct": false,
            "feedback": "useRef won't trigger re-renders at all, breaking the search functionality"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 3
      },
      {
        "type": "short_answer",
        "content": "Your team's micro-frontend architecture has 4 independently deployed React apps on one page. Users report that when App A updates user preferences, App B and App C don't reflect the change until page refresh. The apps use different Redux stores. How would you solve cross-app state synchronization without coupling the deployments?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands micro-frontend isolation principles\",\"Knows cross-app communication patterns (Custom Events, pub/sub)\",\"Considers shared state store options\",\"Addresses deployment independence constraint\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Covers event-based communication\",\"Addresses eventual consistency\",\"Considers error scenarios\",\"Mentions contract/interface agreements\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Explains why chosen approach maintains independence\",\"Describes the data flow clearly\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Provides code pattern or architecture diagram description\",\"References real implementations\"]}}",
        "keyPoints": [
          "Custom Events",
          "BroadcastChannel",
          "pub/sub",
          "event bus",
          "shared state",
          "Module Federation",
          "window object",
          "localStorage events",
          "postMessage",
          "RxJS Subject"
        ],
        "starterCode": null,
        "language": null,
        "points": 12,
        "orderIndex": 4
      },
      {
        "type": "coding",
        "content": "Implement a custom React hook `useDebounce(value, delay)` that returns a debounced version of the value. Then show how you would use this hook to optimize a search input that calls an API.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"correctness\":{\"weight\":40,\"criteria\":[\"useDebounce correctly uses useState and useEffect\",\"Cleanup function clears timeout on value change\",\"Delay is properly applied\",\"Hook returns debounced value\"]},\"code_quality\":{\"weight\":25,\"criteria\":[\"Clean, readable code\",\"Proper variable naming\",\"No unnecessary complexity\"]},\"best_practices\":{\"weight\":20,\"criteria\":[\"Handles cleanup properly\",\"Considers dependency array correctness\",\"Follows React hooks rules\"]},\"efficiency\":{\"weight\":15,\"criteria\":[\"No memory leaks\",\"Efficient re-render handling\"]}}",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 5
      },
      {
        "type": "short_answer",
        "content": "You're implementing infinite scroll for a product listing with 50,000 products. The UX team wants smooth scrolling, instant feedback when products load, and the ability to share URLs that deep-link to specific scroll positions. Describe your implementation approach and the challenges you anticipate.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands virtualization necessity\",\"Knows Intersection Observer API\",\"Handles scroll position restoration\",\"URL state management awareness\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Covers loading indicators/skeleton screens\",\"Addresses cursor/offset-based pagination\",\"Mentions virtualization library\",\"URL sync strategy\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear challenge identification\",\"Structured implementation plan\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Library recommendations\",\"API design for pagination\"]}}",
        "keyPoints": [
          "Intersection Observer",
          "virtualization",
          "react-window",
          "cursor pagination",
          "skeleton",
          "scroll restoration",
          "URL params",
          "debounce scroll",
          "bidirectional scroll"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 6
      },
      {
        "type": "mcq",
        "content": "Your React app shows a user's shopping cart. When products are added from different components, you notice the cart badge count sometimes shows stale data. The cart state is in Redux. What is the MOST likely cause?",
        "options": [
          {
            "id": "A",
            "text": "Components are not properly connected to Redux store using useSelector",
            "is_correct": false,
            "feedback": "If useSelector wasn't used, components wouldn't receive any updates, not stale ones"
          },
          {
            "id": "B",
            "text": "Redux state is being mutated directly instead of returning new state object in reducer",
            "is_correct": true,
            "feedback": "Correct - Direct mutation doesn't trigger re-renders because Redux relies on reference equality"
          },
          {
            "id": "C",
            "text": "The Redux DevTools extension is interfering with state updates",
            "is_correct": false,
            "feedback": "DevTools observe state but don't modify it in ways that cause staleness"
          },
          {
            "id": "D",
            "text": "Too many components are subscribed to the cart state",
            "is_correct": false,
            "feedback": "Number of subscribers doesn't cause stale data, though it may affect performance"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 7
      },
      {
        "type": "short_answer",
        "content": "A colleague's React component has this issue: clicking a button rapidly 5 times shows '5' in the console but the counter on screen shows '1'. The code uses useState. Explain what's happening and how to fix it.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Identifies stale closure issue\",\"Understands state batching\",\"Knows functional update pattern\",\"Explains why console shows 5\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Provides correct fix: setCount(prev => prev + 1)\",\"Explains the closure captures old value\",\"Mentions React 18 automatic batching\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear explanation of the problem\",\"Easy to understand fix\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Shows before/after code\",\"References documentation\"]}}",
        "keyPoints": [
          "stale closure",
          "functional update",
          "prev =>",
          "batching",
          "prevState",
          "callback form",
          "closure captures"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 8
      }
    ]
  },
  {
    "id": "be-sde2",
    "title": "Backend Developer Assessment - SDE-2",
    "role": "be-sde2",
    "track": "backend",
    "seniority": "mid",
    "experience": "3-6 years",
    "timeMinutes": 45,
    "description": "Practical assessment focusing on system design, databases, Kafka, Redis, and real-world problem-solving.",
    "skills": [
      "Java/Node.js",
      "PostgreSQL",
      "MongoDB",
      "Kafka",
      "Redis",
      "Microservices"
    ],
    "questions": [
      {
        "type": "short_answer",
        "content": "Your Spring Boot order service processes 200 orders/second. Each order triggers: inventory check, payment processing, notification sending, and analytics logging. The current synchronous flow takes 3 seconds per order. Users complain about slow checkout. How would you redesign this using Kafka? Which operations should remain synchronous and why?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Correctly identifies critical path (inventory, payment)\",\"Understands async is suitable for notifications, analytics\",\"Knows Kafka producer/consumer patterns\",\"Considers data consistency requirements\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Describes topic design\",\"Mentions consumer groups\",\"Addresses failure handling\",\"Considers ordering guarantees\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear justification for sync vs async decisions\",\"Explains the redesigned flow\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Provides topic naming examples\",\"References partition strategies\"]}}",
        "keyPoints": [
          "producer",
          "consumer",
          "topic",
          "partition",
          "consumer group",
          "async",
          "synchronous",
          "critical path",
          "eventual consistency",
          "at-least-once",
          "idempotency",
          "dead letter queue"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 1
      },
      {
        "type": "short_answer",
        "content": "Your product catalog API backed by PostgreSQL responds in 50ms with 10K products. After growing to 500K products, response time is now 2.5 seconds. The query involves JOINs across products, categories, and pricing tables. Redis is available. Describe your approach to get response time under 200ms. What are the trade-offs of your solution?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Proposes query optimization first (indexes, EXPLAIN)\",\"Understands Redis caching patterns\",\"Knows cache invalidation strategies\",\"Considers data freshness requirements\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Checks query execution plan\",\"Proposes appropriate indexes\",\"Designs cache key strategy\",\"Addresses cache warm-up\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear trade-off analysis\",\"Explains consistency vs performance balance\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Specific index suggestions\",\"Cache TTL reasoning\"]}}",
        "keyPoints": [
          "EXPLAIN ANALYZE",
          "index",
          "composite index",
          "covering index",
          "Redis",
          "cache-aside",
          "TTL",
          "cache invalidation",
          "write-through",
          "read-through",
          "stale data",
          "warm-up"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 2
      },
      {
        "type": "mcq",
        "content": "A Kafka consumer processing payment events is restarted after a crash. Some payments were processed but offsets weren't committed. What happens and how should you handle this?",
        "options": [
          {
            "id": "A",
            "text": "Events are lost permanently; implement a backup database to store raw events",
            "is_correct": false,
            "feedback": "Kafka retains events based on retention policy; events aren't lost, they'll be reprocessed"
          },
          {
            "id": "B",
            "text": "Events will be reprocessed causing duplicate payments; implement idempotency using payment ID as deduplication key",
            "is_correct": true,
            "feedback": "Correct - at-least-once delivery means reprocessing occurs. Idempotency ensures safe duplicate handling"
          },
          {
            "id": "C",
            "text": "Kafka automatically prevents duplicates using exactly-once semantics by default",
            "is_correct": false,
            "feedback": "Exactly-once requires explicit configuration and isn't default. Consumer-side idempotency is still recommended"
          },
          {
            "id": "D",
            "text": "Set auto.offset.reset=latest to skip the problematic events and continue",
            "is_correct": false,
            "feedback": "This would skip unprocessed events, potentially losing payments entirely"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 3
      },
      {
        "type": "short_answer",
        "content": "Your application has a hot Redis key problem: a 'featured_products' key is accessed 50,000 times/second, hitting a single Redis node. You're seeing latency spikes. How would you solve this without changing the application's caching logic significantly?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands hot key problem in Redis Cluster\",\"Knows local caching options (Caffeine, Guava)\",\"Aware of key replication strategies\",\"Considers read replicas\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Proposes application-level local cache\",\"Considers key distribution (key:{random})\",\"Mentions Redis read replicas\",\"Addresses cache coherence\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Explains why each solution works\",\"Discusses trade-offs\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Names specific libraries\",\"Provides configuration examples\"]}}",
        "keyPoints": [
          "hot key",
          "local cache",
          "Caffeine",
          "Guava cache",
          "key distribution",
          "read replica",
          "slot",
          "application cache",
          "two-tier cache",
          "TTL"
        ],
        "starterCode": null,
        "language": null,
        "points": 12,
        "orderIndex": 4
      },
      {
        "type": "coding",
        "content": "Implement a simple rate limiter in Java using Redis. The rate limiter should allow 100 requests per minute per user. Return true if request is allowed, false if rate limited. Handle the case where Redis is temporarily unavailable.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"correctness\":{\"weight\":40,\"criteria\":[\"Correct sliding window or fixed window implementation\",\"Proper atomic operations (INCR + EXPIRE)\",\"Correct key design with user ID\",\"Proper return values\"]},\"code_quality\":{\"weight\":25,\"criteria\":[\"Clean, readable code\",\"Proper exception handling\",\"Good variable naming\"]},\"best_practices\":{\"weight\":20,\"criteria\":[\"Handles Redis unavailability gracefully\",\"Uses atomic operations\",\"Considers race conditions\"]},\"efficiency\":{\"weight\":15,\"criteria\":[\"Minimal Redis round trips\",\"Proper TTL usage\"]}}",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 5
      },
      {
        "type": "short_answer",
        "content": "Your MongoDB collection has 10 million documents. A query filtering on 'status' (5 distinct values) and 'createdAt' (date range) takes 8 seconds. The same query with just 'status' takes 200ms. Explain why adding the date range makes it so much slower and how you would fix it.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands index scan vs collection scan\",\"Knows compound index order matters\",\"Can use explain() to diagnose\",\"Understands index selectivity\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Suggests compound index with correct order\",\"Explains why order matters (equality before range)\",\"Mentions covered queries\",\"Considers index size impact\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear explanation of the issue\",\"Index design reasoning\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Index creation syntax\",\"explain() usage\"]}}",
        "keyPoints": [
          "compound index",
          "index order",
          "equality before range",
          "explain()",
          "executionStats",
          "index scan",
          "COLLSCAN",
          "IXSCAN",
          "selectivity",
          "ESR rule"
        ],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 6
      },
      {
        "type": "mcq",
        "content": "Your Spring Boot application uses HikariCP with max pool size of 10. Under load, you see 'Connection is not available, request timed out after 30000ms' errors. Database CPU is at 20%. What should you investigate FIRST?",
        "options": [
          {
            "id": "A",
            "text": "Increase the database server's max connections limit",
            "is_correct": false,
            "feedback": "DB CPU is low, suggesting connections aren't being used heavily - the issue is connection holding time"
          },
          {
            "id": "B",
            "text": "Check for long-running transactions or queries holding connections without releasing",
            "is_correct": true,
            "feedback": "Correct - Low DB CPU with pool exhaustion indicates connections are being held, not used efficiently"
          },
          {
            "id": "C",
            "text": "Simply increase HikariCP max pool size to 50",
            "is_correct": false,
            "feedback": "Blindly increasing pool size masks the real issue and may cause other problems"
          },
          {
            "id": "D",
            "text": "Switch from HikariCP to C3P0 connection pool",
            "is_correct": false,
            "feedback": "The connection pool library isn't the issue; HikariCP is actually more efficient than C3P0"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 7
      },
      {
        "type": "short_answer",
        "content": "Your Java service receives order events from Kafka. Processing involves: 1) Save to PostgreSQL, 2) Call payment service API (takes 2 seconds), 3) Update order status. Under load, you see 'Consumer poll timeout' errors and rebalancing. The consumer max.poll.interval.ms is 300000 (5 min). Explain what's happening and propose a solution.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands max.poll.interval.ms purpose\",\"Knows long processing blocks poll loop\",\"Identifies 2-second API call as bottleneck\",\"Understands rebalancing triggers\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Suggests async processing or separate threads\",\"Mentions pause/resume pattern\",\"Considers reducing batch size\",\"Addresses exactly-once considerations\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear explanation of consumer behavior\",\"Well-structured solution\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Configuration suggestions\",\"Code pattern examples\"]}}",
        "keyPoints": [
          "max.poll.interval.ms",
          "max.poll.records",
          "poll loop",
          "async",
          "thread pool",
          "pause",
          "resume",
          "heartbeat",
          "session timeout",
          "CompletableFuture"
        ],
        "starterCode": null,
        "language": null,
        "points": 12,
        "orderIndex": 8
      }
    ]
  },
  {
    "id": "fe-sde3",
    "title": "Senior Frontend Developer Assessment - SDE-3",
    "role": "fe-sde3",
    "track": "frontend",
    "seniority": "senior",
    "experience": "7+ years",
    "timeMinutes": 60,
    "description": "Advanced assessment focusing on architecture, performance optimization, micro frontends, and system design.",
    "skills": [
      "React Architecture",
      "State Management",
      "Performance",
      "Micro Frontend",
      "Testing",
      "CI/CD"
    ],
    "questions": [
      {
        "type": "short_answer",
        "content": "You're architecting the frontend for a real-time stock trading dashboard. Requirements: 500+ stock prices updating every 100ms via WebSocket, complex charts, order book with 1000+ rows, and must work on mid-range laptops. Describe your architecture decisions covering: rendering strategy, state management, WebSocket handling, and performance optimizations. What would you specifically NOT do?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands React reconciliation limitations at scale\",\"Knows virtualization is mandatory for 1000+ rows\",\"Considers Web Workers for heavy computation\",\"Understands requestAnimationFrame for updates\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Addresses WebSocket message batching/throttling\",\"Covers state normalization for fast updates\",\"Mentions Canvas/WebGL for charts at scale\",\"Discusses memory management\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear explanation of why each decision\",\"Identifies anti-patterns correctly\",\"Structured response covering all areas\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Names specific libraries/tools\",\"References similar implementations\"]}}",
        "keyPoints": [
          "virtualization",
          "react-window",
          "Web Workers",
          "requestAnimationFrame",
          "Canvas",
          "WebGL",
          "message batching",
          "throttle",
          "normalization",
          "immutable updates",
          "shallow comparison",
          "useMemo",
          "memo"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 1
      },
      {
        "type": "short_answer",
        "content": "During a production incident, your React app's memory usage grows from 200MB to 2GB over 30 minutes, eventually crashing the browser tab. Users report it happens only when navigating between certain pages repeatedly. Walk through your investigation process and list 5 specific things you would check for.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Knows Chrome Memory profiler / Heap snapshots\",\"Understands common React memory leak patterns\",\"Can identify event listener accumulation\",\"Knows about closure-based leaks\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Checks: useEffect cleanup missing\",\"Checks: Event listeners not removed\",\"Checks: Timer/interval not cleared\",\"Checks: WebSocket/subscription leaks\",\"Checks: Closure capturing large objects\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Describes systematic investigation approach\",\"Explains how to use heap snapshots comparison\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Provides specific code patterns that cause leaks\",\"References DevTools workflow\"]}}",
        "keyPoints": [
          "heap snapshot",
          "Memory tab",
          "detached DOM",
          "event listeners",
          "useEffect cleanup",
          "clearInterval",
          "clearTimeout",
          "removeEventListener",
          "AbortController",
          "unsubscribe",
          "closure",
          "retained size",
          "shallow size"
        ],
        "starterCode": null,
        "language": null,
        "points": 12,
        "orderIndex": 2
      },
      {
        "type": "mcq",
        "content": "Your React app bundle is 4.2MB. Users on 3G connections wait 45 seconds for first paint. You have time to implement ONE optimization before launch. Which gives the MOST significant improvement for this specific problem?",
        "options": [
          {
            "id": "A",
            "text": "Implement React.lazy() and Suspense for route-based code splitting",
            "is_correct": true,
            "feedback": "Correct - Code splitting reduces initial bundle size dramatically, directly addressing the 4.2MB problem"
          },
          {
            "id": "B",
            "text": "Add service worker for offline caching",
            "is_correct": false,
            "feedback": "Service workers help subsequent visits but don't help first-time users on slow connections"
          },
          {
            "id": "C",
            "text": "Implement server-side rendering (SSR)",
            "is_correct": false,
            "feedback": "SSR helps with perceived performance but still requires downloading the full bundle for interactivity"
          },
          {
            "id": "D",
            "text": "Switch to Preact for smaller runtime",
            "is_correct": false,
            "feedback": "Preact saves ~30KB, but the 4.2MB suggests application code is the issue, not React itself"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 3
      },
      {
        "type": "short_answer",
        "content": "Your company is migrating from a monolithic React app to micro-frontends. Currently 8 teams work on the same codebase with frequent merge conflicts and 45-minute build times. Describe your migration strategy, technology choices, and how you'd handle shared dependencies like authentication and design system components.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Knows micro-frontend approaches (Module Federation, Single-SPA)\",\"Understands shared dependency management\",\"Considers organizational alignment\",\"Knows deployment independence requirements\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Migration strategy (strangler fig, etc.)\",\"Shared shell/container approach\",\"Authentication sharing strategy\",\"Design system as package\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear phased migration plan\",\"Team boundary considerations\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Specific technology choices\",\"References real implementations\"]}}",
        "keyPoints": [
          "Module Federation",
          "Single-SPA",
          "strangler fig",
          "shared dependencies",
          "container app",
          "design system package",
          "npm package",
          "CDN",
          "versioning",
          "deployment pipeline"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 4
      },
      {
        "type": "coding",
        "content": "Implement a React component that displays a virtualized list of 100,000 items. Each item shows an ID and name. Only render items visible in the viewport (assume viewport height of 600px and item height of 50px). Implement your own virtualization without using libraries like react-window.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"correctness\":{\"weight\":40,\"criteria\":[\"Calculates visible range correctly\",\"Uses scroll event handling\",\"Proper container height for scrollbar\",\"Item positioning correct\"]},\"code_quality\":{\"weight\":25,\"criteria\":[\"Clean, readable implementation\",\"Proper state management\",\"Well-structured JSX\"]},\"best_practices\":{\"weight\":20,\"criteria\":[\"Throttled/debounced scroll handler\",\"Buffer items for smooth scrolling\",\"Uses CSS transform for positioning\"]},\"efficiency\":{\"weight\":15,\"criteria\":[\"Only renders visible items\",\"Efficient re-render handling\"]}}",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 20,
        "orderIndex": 5
      },
      {
        "type": "short_answer",
        "content": "You're tasked with implementing client-side error tracking for a React application with 1 million daily active users. Requirements: capture JS errors, React component errors, API failures, and performance metrics (LCP, FID, CLS). Data should be batched and not impact user experience. Describe your implementation architecture.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Knows Error Boundary for React errors\",\"Understands window.onerror and unhandledrejection\",\"Knows Web Vitals API\",\"Understands request batching\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Error boundary implementation\",\"Global error handlers\",\"API interceptor pattern\",\"Batching with sendBeacon or queue\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear architecture description\",\"Explains data flow\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Specific API/library references\",\"Queue implementation approach\"]}}",
        "keyPoints": [
          "Error Boundary",
          "componentDidCatch",
          "window.onerror",
          "unhandledrejection",
          "web-vitals",
          "LCP",
          "FID",
          "CLS",
          "sendBeacon",
          "requestIdleCallback",
          "sampling",
          "batch"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 6
      },
      {
        "type": "short_answer",
        "content": "You're building a real-time collaborative document editor (like Google Docs). Multiple users can edit the same document simultaneously. How would you handle conflict resolution and ensure all users see consistent state?",
        "options": null,
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 7
      },
      {
        "type": "short_answer",
        "content": "Your payment form collects card numbers. Security team says this makes your frontend 'in-scope' for PCI compliance audits costing $100K/year. How would you redesign to minimize PCI scope while keeping the same user experience?",
        "options": null,
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 10,
        "orderIndex": 8
      }
    ]
  },
  {
    "id": "be-sde3",
    "title": "Senior Backend Developer Assessment - SDE-3",
    "role": "be-sde3",
    "track": "backend",
    "seniority": "senior",
    "experience": "7+ years",
    "timeMinutes": 60,
    "description": "Advanced assessment focusing on system design, distributed systems, Kubernetes, and architecture patterns.",
    "skills": [
      "System Design",
      "Kubernetes",
      "Docker",
      "Kafka",
      "Redis",
      "CQRS/Saga",
      "HLD/LLD"
    ],
    "questions": [
      {
        "type": "short_answer",
        "content": "Design the high-level architecture for an order processing system handling 10,000 orders/minute during flash sales. Requirements: inventory must never go negative, payments must be processed exactly once, users should get order confirmation within 2 seconds, and the system should handle 3x traffic spikes. Describe your HLD including: component diagram, data flow, database choices, and how you handle the 'exactly-once payment' requirement.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands distributed transactions challenges\",\"Knows saga or 2PC patterns\",\"Proper queue-based architecture\",\"Correct database choices for use case\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Complete component diagram\",\"Inventory reservation strategy\",\"Payment idempotency design\",\"Scaling strategy for spikes\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear data flow explanation\",\"Well-structured HLD presentation\",\"Explains trade-offs made\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Names specific technologies\",\"References real-world patterns\"]}}",
        "keyPoints": [
          "saga pattern",
          "idempotency key",
          "distributed lock",
          "Redis lock",
          "inventory reservation",
          "TTL reservation",
          "Kafka",
          "event sourcing",
          "CQRS",
          "read replica",
          "circuit breaker",
          "bulkhead",
          "auto-scaling"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 1
      },
      {
        "type": "short_answer",
        "content": "You discover that a microservice's Kafka consumer has a lag of 2 million messages and growing. The consumer processes inventory updates and the lag is causing stock discrepancies. Describe your immediate actions, root cause investigation process, and long-term fixes. What metrics would you monitor going forward?",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Knows immediate scaling options (more consumers)\",\"Understands consumer group partition assignment\",\"Can diagnose slow processing causes\",\"Knows Kafka monitoring tools\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Immediate action plan\",\"Root cause investigation steps\",\"Long-term architectural fixes\",\"Monitoring strategy\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Prioritized action plan\",\"Clear investigation methodology\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Specific metrics to monitor\",\"Tool names for investigation\"]}}",
        "keyPoints": [
          "consumer lag",
          "partition",
          "consumer group",
          "scale out",
          "processing time",
          "batch size",
          "poll interval",
          "Burrow",
          "Kafka Manager",
          "consumer offset",
          "records-lag-max",
          "fetch-rate",
          "poll-rate"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 2
      },
      {
        "type": "short_answer",
        "content": "Your Kubernetes deployment has 10 pods processing API requests. During load testing, you notice: CPU usage is 30%, memory is 40%, but p99 latency is 5 seconds (target: 500ms). Pods aren't scaling up despite HPA being configured. Walk through your diagnosis process and potential fixes.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Understands HPA metrics and thresholds\",\"Knows latency != resource utilization\",\"Can identify connection pool issues\",\"Understands pod resource requests vs limits\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Checks HPA configuration\",\"Investigates downstream dependencies\",\"Considers connection pool exhaustion\",\"Checks thread pool sizing\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Systematic diagnosis approach\",\"Clear explanation of metrics mismatch\"]},\"examples\":{\"weight\":10,\"criteria\":[\"kubectl commands for diagnosis\",\"Specific configuration checks\"]}}",
        "keyPoints": [
          "HPA",
          "custom metrics",
          "connection pool",
          "thread pool",
          "downstream service",
          "database connection",
          "network latency",
          "resource requests",
          "kubectl top",
          "prometheus",
          "external-dependency",
          "I/O wait"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 3
      },
      {
        "type": "mcq",
        "content": "Your microservices architecture uses the Saga pattern for distributed transactions. Order service, payment service, and inventory service participate. During a saga, payment succeeds but inventory update fails. What is the CORRECT compensation approach?",
        "options": [
          {
            "id": "A",
            "text": "Retry inventory update indefinitely until it succeeds, keeping the payment",
            "is_correct": false,
            "feedback": "Indefinite retries can leave saga in limbo state; compensation should have bounded retries"
          },
          {
            "id": "B",
            "text": "Execute compensation transaction to refund payment, then mark order as failed with full audit trail",
            "is_correct": true,
            "feedback": "Correct - Saga pattern requires compensating actions to undo previous steps, maintaining consistency"
          },
          {
            "id": "C",
            "text": "Use two-phase commit to rollback both payment and order atomically",
            "is_correct": false,
            "feedback": "Saga pattern specifically avoids 2PC; mixing patterns defeats the purpose of saga"
          },
          {
            "id": "D",
            "text": "Manually trigger inventory update from the admin panel to complete the order",
            "is_correct": false,
            "feedback": "Manual intervention doesn't scale and introduces human error risk"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 4
      },
      {
        "type": "coding",
        "content": "Design and implement the LLD (Low-Level Design) for a distributed lock service using Redis. Requirements: lock acquisition with timeout, automatic lock release on expiry, lock extension capability, and handling of Redis failover. Show the class structure and core methods.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"correctness\":{\"weight\":40,\"criteria\":[\"Uses SET NX EX pattern or Lua script\",\"Owner ID validation on release\",\"Proper TTL handling\",\"Atomic operations for safety\"]},\"code_quality\":{\"weight\":25,\"criteria\":[\"Clean class design\",\"Proper encapsulation\",\"Clear method signatures\"]},\"best_practices\":{\"weight\":20,\"criteria\":[\"Lua script for atomic release\",\"Fencing token consideration\",\"Proper exception handling\"]},\"efficiency\":{\"weight\":15,\"criteria\":[\"Minimal Redis round trips\",\"Efficient retry strategy\"]}}",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 20,
        "orderIndex": 5
      },
      {
        "type": "short_answer",
        "content": "You're designing a notification system that must deliver 1 million push notifications within 5 minutes during a flash sale announcement. The system should handle delivery failures with retries, respect per-user quiet hours, and provide real-time delivery analytics. Describe your LLD including: service design, database schema for tracking, queue design, and failure handling.",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Correct throughput calculation (~3.3K/sec)\",\"Knows push notification service patterns\",\"Understands queue-based delivery\",\"Proper retry strategy design\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"Worker pool design\",\"Database schema for delivery tracking\",\"Quiet hours filtering logic\",\"Analytics aggregation strategy\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear component interactions\",\"Well-structured schema design\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Technology choices\",\"Specific schema fields\"]}}",
        "keyPoints": [
          "worker pool",
          "partition",
          "batch processing",
          "exponential backoff",
          "dead letter queue",
          "FCM",
          "APNS",
          "delivery status",
          "retry count",
          "scheduled_at",
          "time series",
          "aggregation"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 6
      },
      {
        "type": "mcq",
        "content": "You're deploying a new version of a Kubernetes service that processes financial transactions. The deployment strategy must ensure zero data loss and allow instant rollback if issues are detected. Which strategy and verification approach is BEST?",
        "options": [
          {
            "id": "A",
            "text": "Rolling update with readiness probes and 50% maxUnavailable",
            "is_correct": false,
            "feedback": "50% maxUnavailable risks too many pods being unavailable; doesn't provide instant rollback"
          },
          {
            "id": "B",
            "text": "Blue-green deployment with traffic shift after smoke tests, keeping blue environment ready for instant rollback",
            "is_correct": true,
            "feedback": "Correct - Blue-green allows full testing before traffic shift and instant rollback by routing back to blue"
          },
          {
            "id": "C",
            "text": "Canary deployment releasing to 1% of users, promoting to 100% after 24 hours",
            "is_correct": false,
            "feedback": "Canary is good for gradual rollout but 24 hours is too slow for financial systems; doesn't provide instant full rollback"
          },
          {
            "id": "D",
            "text": "Recreate strategy with pre-deployment database migration",
            "is_correct": false,
            "feedback": "Recreate causes downtime as all pods are terminated before new ones start - unacceptable for financial transactions"
          }
        ],
        "correctAnswer": null,
        "rubric": "",
        "keyPoints": [],
        "starterCode": null,
        "language": null,
        "points": 5,
        "orderIndex": 7
      },
      {
        "type": "short_answer",
        "content": "Design a circuit breaker pattern implementation for your microservices. Requirements: configurable failure threshold, half-open state with probe requests, integration with existing Spring Boot services, and metrics exposure for monitoring. Describe your design including state machine, configuration approach, and how you'd handle different failure types (timeout vs connection refused vs 5xx).",
        "options": null,
        "correctAnswer": null,
        "rubric": "{\"accuracy\":{\"weight\":40,\"criteria\":[\"Correct state machine (Closed, Open, Half-Open)\",\"Understands failure counting strategies\",\"Knows different failure types need different handling\",\"Aware of existing libraries (Resilience4j)\"]},\"completeness\":{\"weight\":30,\"criteria\":[\"State transition logic\",\"Configuration parameters\",\"Failure type classification\",\"Metrics/monitoring approach\"]},\"clarity\":{\"weight\":20,\"criteria\":[\"Clear state diagram explanation\",\"Well-structured design\"]},\"examples\":{\"weight\":10,\"criteria\":[\"Library references (Resilience4j, Hystrix)\",\"Configuration examples\"]}}",
        "keyPoints": [
          "Closed",
          "Open",
          "Half-Open",
          "failure threshold",
          "success threshold",
          "wait duration",
          "sliding window",
          "Resilience4j",
          "fallback",
          "bulkhead",
          "timeout",
          "retry"
        ],
        "starterCode": null,
        "language": null,
        "points": 15,
        "orderIndex": 8
      }
    ]
  }
];

  for (const assessmentData of assessments) {
    const { questions, ...assessment } = assessmentData;

    // Create or update assessment
    const createdAssessment = await prisma.assessment.upsert({
      where: { id: assessment.id },
      update: assessment,
      create: assessment,
    });

    // Delete existing questions and recreate
    await prisma.question.deleteMany({
      where: { assessmentId: createdAssessment.id },
    });

    // Create questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await prisma.question.create({
        data: {
          assessmentId: createdAssessment.id,
          type: q.type,
          content: q.content,
          options: q.options ? (q.options as any) : undefined,
          correctAnswer: q.correctAnswer || null,
          rubric: q.rubric || null,
          keyPoints: q.keyPoints || [],
          starterCode: q.starterCode || null,
          language: q.language || null,
          points: q.points,
          orderIndex: q.orderIndex,
        },
      });
    }

    console.log(`✓ Assessment seeded: ${assessment.title}`);
  }

  console.log('✅ Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
