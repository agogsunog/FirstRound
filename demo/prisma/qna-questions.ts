// Auto-generated from QnA training data (Original + Expanded)
// Total: 45 questions
export const qnaQuestions = {
  "questionsByCategory": {
    "fe-sde2": [
      {
        "id": "FE_SDE2_003",
        "category": "FE_SDE2",
        "type": "mcq",
        "difficulty": "medium",
        "time_limit_seconds": 60,
        "points": 5,
        "question": "A React component re-renders 47 times when you type into a search input, causing lag. The component fetches search results on every keystroke. Which combination of techniques would MOST effectively fix this?",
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
        "shuffle_options": true,
        "explanation": "The core issue is API calls on every keystroke. Debouncing delays the call until typing pauses. useCallback prevents unnecessary re-creation of the handler. useMemo can optimize expensive transformations of results."
      },
      {
        "id": "FE_SDE2_007",
        "category": "FE_SDE2",
        "type": "mcq",
        "difficulty": "medium",
        "time_limit_seconds": 60,
        "points": 5,
        "question": "Your React app shows a user's shopping cart. When products are added from different components, you notice the cart badge count sometimes shows stale data. The cart state is in Redux. What is the MOST likely cause?",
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
        "shuffle_options": true,
        "explanation": "Redux uses reference equality to detect changes. Mutating state directly (array.push, object.property =) keeps the same reference, so Redux doesn't detect a change and connected components don't re-render. Always return new objects/arrays in reducers."
      },
      {
        "id": "FE_SDE2_010",
        "category": "FE_SDE2",
        "type": "mcq",
        "difficulty": "medium",
        "time_limit_seconds": 60,
        "points": 5,
        "question": "You're implementing infinite scroll. Which approach is MOST performant for a list that could grow to 10,000+ items?",
        "options": [
          {
            "id": "A",
            "text": "Render all items and use CSS overflow for scrolling",
            "is_correct": false,
            "feedback": "Rendering 10,000+ DOM nodes will cause severe performance issues"
          },
          {
            "id": "B",
            "text": "Use Intersection Observer with windowing (react-window) to render only visible items",
            "is_correct": true,
            "feedback": "Correct - Virtualization renders only visible items, maintaining performance at scale"
          },
          {
            "id": "C",
            "text": "Use pagination with 50 items per page",
            "is_correct": false,
            "feedback": "Pagination works but doesn't provide infinite scroll experience"
          },
          {
            "id": "D",
            "text": "Lazy load images but render all list items",
            "is_correct": false,
            "feedback": "Image lazy loading helps but doesn't solve DOM node count problem"
          }
        ],
        "shuffle_options": true,
        "explanation": "Virtualization (windowing) is essential for large lists. It renders only visible items plus a small buffer, keeping DOM node count low regardless of total items."
      },
      {
        "id": "FE_SDE2_001",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your React e-commerce app's product listing page takes 8 seconds to become interactive. The page shows 50 products with images, prices, and 'Add to Cart' buttons. Users are complaining they click 'Add to Cart' but nothing happens for several seconds. Describe your debugging approach and potential fixes, prioritizing by impact.",
        "anti_gaming_notes": [
          "Requires understanding of real React performance patterns",
          "Asks for prioritization which reveals practical experience",
          "Multiple valid approaches exist - depth of reasoning matters"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Identifies TTI (Time to Interactive) vs render time distinction",
              "Mentions React DevTools Profiler or Performance tab",
              "Understands hydration issues in SSR context",
              "Identifies likely causes: large bundle, blocking JS, unoptimized images"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Covers debugging methodology (measure first)",
              "Mentions code splitting / lazy loading",
              "Discusses image optimization (lazy load, srcset)",
              "Considers virtualization for 50+ items"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Prioritizes fixes by impact and effort",
              "Explains why each fix helps",
              "Structured response with clear steps"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides specific code patterns or tool names",
              "References real-world similar issues solved"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Only mentions theoretical concepts without practical steps",
          "Doesn't mention measurement/profiling first",
          "Suggests rewriting in another framework as first solution"
        ]
      },
      {
        "id": "FE_SDE2_002",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "You're building a checkout form with 12 fields across 3 steps. The PM wants real-time validation and the ability to save progress if the user leaves mid-checkout. How would you structure the state management? Explain your choice between local state, Context, Redux, or another solution.",
        "anti_gaming_notes": [
          "No single correct answer - reveals architectural thinking",
          "Requires understanding of state management trade-offs",
          "Persistence requirement adds complexity"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands when Redux is overkill vs necessary",
              "Considers form library options (React Hook Form, Formik)",
              "Addresses persistence mechanism (localStorage, API)",
              "Handles validation timing correctly (onChange vs onBlur)"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Covers state shape design",
              "Addresses step navigation logic",
              "Considers error state handling",
              "Mentions debouncing for real-time validation"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Justifies technology choice clearly",
              "Explains trade-offs considered",
              "Describes data flow"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides state shape example",
              "References specific library features"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Immediately jumps to Redux without justification",
          "Ignores persistence requirement",
          "Doesn't mention validation library options"
        ]
      },
      {
        "id": "FE_SDE2_006",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "You're implementing infinite scroll for a product listing with 50,000 products. The UX team wants smooth scrolling, instant feedback when products load, and the ability to share URLs that deep-link to specific scroll positions. Describe your implementation approach and the challenges you anticipate.",
        "anti_gaming_notes": [
          "Tests practical infinite scroll implementation knowledge",
          "URL deep-linking is a non-obvious challenge",
          "Performance considerations required"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands virtualization necessity",
              "Knows Intersection Observer API",
              "Handles scroll position restoration",
              "URL state management awareness"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Covers loading indicators/skeleton screens",
              "Addresses cursor/offset-based pagination",
              "Mentions virtualization library",
              "URL sync strategy"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear challenge identification",
              "Structured implementation plan"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Library recommendations",
              "API design for pagination"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "No mention of virtualization for 50K items",
          "Ignores URL deep-link requirement",
          "Suggests loading all items"
        ]
      },
      {
        "id": "FE_SDE2_008",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "A colleague's React component has this issue: clicking a button rapidly 5 times shows '5' in the console but the counter on screen shows '1'. The code uses useState. Explain what's happening and how to fix it.",
        "anti_gaming_notes": [
          "Tests understanding of React state batching",
          "Common junior mistake",
          "Requires understanding of closure behavior"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Identifies stale closure issue",
              "Understands state batching",
              "Knows functional update pattern",
              "Explains why console shows 5"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Provides correct fix: setCount(prev => prev + 1)",
              "Explains the closure captures old value",
              "Mentions React 18 automatic batching"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear explanation of the problem",
              "Easy to understand fix"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Shows before/after code",
              "References documentation"
            ]
          }
        },
        "expected_answer_keywords": [
          "stale closure",
          "functional update",
          "prev =>",
          "batching",
          "prevState",
          "callback form",
          "closure captures"
        ],
        "red_flags": [
          "Suggests using useRef instead of understanding the real issue",
          "Doesn't identify closure problem",
          "Suggests disabling batching"
        ]
      },
      {
        "id": "FE_SDE2_009",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your React app uses Context API for theme management. You notice that changing the theme causes ALL components to re-render, even those that don't use the theme. The app has 200+ components. How would you optimize this? Explain your approach and trade-offs.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands Context re-render behavior",
              "Knows about Context splitting strategies",
              "Aware of useMemo/useCallback for context values",
              "Understands when to use Context vs props"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Proposes splitting theme context",
              "Mentions memoization of context value",
              "Considers component composition patterns",
              "Addresses performance vs simplicity trade-off"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear explanation of the problem",
              "Justifies chosen solution",
              "Explains trade-offs"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides code pattern example",
              "References React patterns"
            ]
          }
        },
        "expected_answer_keywords": [
          "Context splitting",
          "useMemo",
          "context value memoization",
          "React.memo",
          "component composition",
          "prop drilling",
          "multiple contexts",
          "theme provider optimization"
        ],
        "red_flags": [
          "Suggests removing Context entirely without justification",
          "Doesn't understand why re-renders happen",
          "No mention of memoization"
        ]
      },
      {
        "id": "SCENARIO_FE_001",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your React Native app works perfectly in development but crashes immediately on production builds. The crash happens before any UI renders. Debug logs show nothing. What's your debugging approach for this 'silent crash' scenario?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows production builds strip debug info",
              "Understands Metro bundler differences",
              "Knows about ProGuard/R8 issues on Android",
              "Aware of code signing issues on iOS"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks native crash logs (adb logcat, Xcode)",
              "Verifies environment variables",
              "Checks for missing native modules",
              "Reviews Hermes vs JSC differences"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Systematic debugging approach",
              "Prioritizes likely causes"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific commands/tools",
              "Common silent crash causes"
            ]
          }
        },
        "expected_answer_keywords": [
          "logcat",
          "Xcode console",
          "Hermes",
          "ProGuard",
          "native module",
          "environment variables",
          "release build",
          "sourcemaps"
        ]
      },
      {
        "id": "SCENARIO_FE_003",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Users report that your React app 'feels slow' but your Lighthouse performance score is 95. The app fetches data from 6 different APIs on page load. What metrics should you investigate beyond Lighthouse, and what improvements would you consider?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows Lighthouse limitations (synthetic vs real)",
              "Understands perceived performance vs metrics",
              "Aware of waterfall requests impact",
              "Knows RUM vs synthetic testing"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Suggests RUM metrics (CWV in field)",
              "Mentions request parallelization",
              "Considers skeleton screens",
              "Addresses API call optimization"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear investigation approach",
              "Prioritized improvements"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific tools",
              "Metric names"
            ]
          }
        },
        "expected_answer_keywords": [
          "RUM",
          "Core Web Vitals",
          "field data",
          "CrUX",
          "parallel requests",
          "waterfall",
          "skeleton",
          "optimistic updates",
          "SWR",
          "React Query"
        ]
      },
      {
        "id": "FE_SDE2_004",
        "category": "FE_SDE2",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 360,
        "points": 12,
        "question": "Your team's micro-frontend architecture has 4 independently deployed React apps on one page. Users report that when App A updates user preferences, App B and App C don't reflect the change until page refresh. The apps use different Redux stores. How would you solve cross-app state synchronization without coupling the deployments?",
        "anti_gaming_notes": [
          "Tests real micro-frontend experience",
          "Requires understanding of cross-app communication patterns",
          "Multiple valid solutions with different trade-offs"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands micro-frontend isolation principles",
              "Knows cross-app communication patterns (Custom Events, pub/sub)",
              "Considers shared state store options",
              "Addresses deployment independence constraint"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Covers event-based communication",
              "Addresses eventual consistency",
              "Considers error scenarios",
              "Mentions contract/interface agreements"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Explains why chosen approach maintains independence",
              "Describes the data flow clearly"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides code pattern or architecture diagram description",
              "References real implementations"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests tightly coupling the Redux stores",
          "Ignores deployment independence requirement",
          "Only suggests page refresh solutions"
        ]
      },
      {
        "id": "FE_SDE2_005",
        "category": "FE_SDE2",
        "type": "coding",
        "difficulty": "medium",
        "time_limit_seconds": 600,
        "points": 15,
        "question": "Implement a custom React hook `useDebounce(value, delay)` that returns a debounced version of the value. Then show how you would use this hook to optimize a search input that calls an API.",
        "starter_code": "// Implement useDebounce hook\nfunction useDebounce(value, delay) {\n  // Your implementation\n}\n\n// Show usage in a SearchComponent\nfunction SearchComponent() {\n  // Your implementation using useDebounce\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "useDebounce correctly uses useState and useEffect",
              "Cleanup function clears timeout on value change",
              "Delay is properly applied",
              "Hook returns debounced value"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean, readable code",
              "Proper variable naming",
              "No unnecessary complexity"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Handles cleanup properly",
              "Considers dependency array correctness",
              "Follows React hooks rules"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "No memory leaks",
              "Efficient re-render handling"
            ]
          }
        },
        "expected_solution_pattern": "function useDebounce(value, delay) {\n  const [debouncedValue, setDebouncedValue] = useState(value);\n  \n  useEffect(() => {\n    const timer = setTimeout(() => setDebouncedValue(value), delay);\n    return () => clearTimeout(timer);\n  }, [value, delay]);\n  \n  return debouncedValue;\n}",
        "test_cases": [
          {
            "description": "Debounces rapid value changes",
            "input": "Multiple rapid setValue calls",
            "expected": "Only final value after delay"
          },
          {
            "description": "Cleans up on unmount",
            "input": "Component unmount during delay",
            "expected": "No state update on unmounted component"
          }
        ]
      },
      {
        "id": "FE_SDE2_011",
        "category": "FE_SDE2",
        "type": "coding",
        "difficulty": "medium",
        "time_limit_seconds": 600,
        "points": 15,
        "question": "Implement a custom hook `useLocalStorage(key, initialValue)` that:\n1. Syncs with localStorage\n2. Handles JSON serialization/deserialization\n3. Provides error handling for quota exceeded\n4. Supports SSR (returns initialValue on server)\n5. Updates all components using the same key when value changes",
        "starter_code": "function useLocalStorage(key, initialValue) {\n  // Your implementation\n  // Return: [value, setValue]\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "Correct localStorage getItem/setItem usage",
              "Proper JSON serialization",
              "SSR safety (typeof window check)",
              "Cross-tab synchronization"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean hook structure",
              "Proper error handling",
              "Type safety considerations"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Handles storage events for sync",
              "Quota exceeded error handling",
              "Cleanup on unmount"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "Minimal re-renders",
              "Efficient serialization"
            ]
          }
        },
        "expected_answer_keywords": [
          "useState",
          "useEffect",
          "localStorage",
          "JSON.parse",
          "JSON.stringify",
          "storage event",
          "addEventListener",
          "QuotaExceededError",
          "typeof window",
          "SSR"
        ]
      }
    ],
    "fe-sde3": [
      {
        "id": "FE_SDE3_003",
        "category": "FE_SDE3",
        "type": "mcq",
        "difficulty": "hard",
        "time_limit_seconds": 90,
        "points": 5,
        "question": "Your React app bundle is 4.2MB. Users on 3G connections wait 45 seconds for first paint. You have time to implement ONE optimization before launch. Which gives the MOST significant improvement for this specific problem?",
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
        "shuffle_options": true,
        "explanation": "The 4.2MB bundle indicates application code bloat. Code splitting ensures users only download code for the initial route, potentially reducing first load by 70-80%. Other optimizations have merit but don't address the core issue as directly."
      },
      {
        "id": "FE_SDE3_001",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "You're architecting the frontend for a real-time stock trading dashboard. Requirements: 500+ stock prices updating every 100ms via WebSocket, complex charts, order book with 1000+ rows, and must work on mid-range laptops. Describe your architecture decisions covering: rendering strategy, state management, WebSocket handling, and performance optimizations. What would you specifically NOT do?",
        "anti_gaming_notes": [
          "Requires deep performance optimization knowledge",
          "'What NOT to do' reveals practical experience",
          "Real-time constraint adds complexity",
          "Scale requirements eliminate naive solutions"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands React reconciliation limitations at scale",
              "Knows virtualization is mandatory for 1000+ rows",
              "Considers Web Workers for heavy computation",
              "Understands requestAnimationFrame for updates"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Addresses WebSocket message batching/throttling",
              "Covers state normalization for fast updates",
              "Mentions Canvas/WebGL for charts at scale",
              "Discusses memory management"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear explanation of why each decision",
              "Identifies anti-patterns correctly",
              "Structured response covering all areas"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Names specific libraries/tools",
              "References similar implementations"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests Redux for 100ms updates without batching",
          "Doesn't mention virtualization",
          "No mention of avoiding unnecessary re-renders",
          "Suggests DOM-heavy charting libraries like Chart.js for this scale"
        ]
      },
      {
        "id": "FE_SDE3_002",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 360,
        "points": 12,
        "question": "During a production incident, your React app's memory usage grows from 200MB to 2GB over 30 minutes, eventually crashing the browser tab. Users report it happens only when navigating between certain pages repeatedly. Walk through your investigation process and list 5 specific things you would check for.",
        "anti_gaming_notes": [
          "Requires real debugging experience",
          "Must know browser DevTools deeply",
          "Pattern recognition from real incidents"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows Chrome Memory profiler / Heap snapshots",
              "Understands common React memory leak patterns",
              "Can identify event listener accumulation",
              "Knows about closure-based leaks"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks: useEffect cleanup missing",
              "Checks: Event listeners not removed",
              "Checks: Timer/interval not cleared",
              "Checks: WebSocket/subscription leaks",
              "Checks: Closure capturing large objects"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Describes systematic investigation approach",
              "Explains how to use heap snapshots comparison"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides specific code patterns that cause leaks",
              "References DevTools workflow"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Only mentions 'check for memory leaks' without specifics",
          "Doesn't mention DevTools",
          "Suggests restarting as solution"
        ]
      },
      {
        "id": "FE_SDE3_004",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "Your company is migrating from a monolithic React app to micro-frontends. Currently 8 teams work on the same codebase with frequent merge conflicts and 45-minute build times. Describe your migration strategy, technology choices, and how you'd handle shared dependencies like authentication and design system components.",
        "anti_gaming_notes": [
          "Requires architectural decision-making experience",
          "No single right answer - trade-offs matter",
          "Real organizational challenges"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows micro-frontend approaches (Module Federation, Single-SPA)",
              "Understands shared dependency management",
              "Considers organizational alignment",
              "Knows deployment independence requirements"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Migration strategy (strangler fig, etc.)",
              "Shared shell/container approach",
              "Authentication sharing strategy",
              "Design system as package"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear phased migration plan",
              "Team boundary considerations"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific technology choices",
              "References real implementations"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests big bang rewrite",
          "No strategy for shared state/auth",
          "Ignores versioning challenges"
        ]
      },
      {
        "id": "FE_SDE3_006",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "You're tasked with implementing client-side error tracking for a React application with 1 million daily active users. Requirements: capture JS errors, React component errors, API failures, and performance metrics (LCP, FID, CLS). Data should be batched and not impact user experience. Describe your implementation architecture.",
        "anti_gaming_notes": [
          "Tests monitoring/observability knowledge",
          "Scale considerations required",
          "Must balance thoroughness with performance"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows Error Boundary for React errors",
              "Understands window.onerror and unhandledrejection",
              "Knows Web Vitals API",
              "Understands request batching"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Error boundary implementation",
              "Global error handlers",
              "API interceptor pattern",
              "Batching with sendBeacon or queue"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear architecture description",
              "Explains data flow"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific API/library references",
              "Queue implementation approach"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests sending every error immediately",
          "No mention of sampling at scale",
          "Ignores performance impact"
        ]
      },
      {
        "id": "FE_SDE3_007",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "Your team's design system has 80+ components. Each component has 3-5 variants, and you need to support 4 themes (light, dark, high-contrast, custom). The current implementation uses CSS-in-JS with 200KB of runtime. Design a scalable theming architecture that: reduces bundle size, supports runtime theme switching, and maintains type safety. What would you NOT do?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands CSS-in-JS bundle size impact",
              "Knows CSS variables (custom properties) for theming",
              "Aware of build-time vs runtime trade-offs",
              "Considers CSS modules or Tailwind approach"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Proposes CSS variables architecture",
              "Addresses type safety (TypeScript)",
              "Runtime theme switching mechanism",
              "Build-time optimization strategy"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear architecture explanation",
              "Explains what NOT to do and why",
              "Trade-off analysis"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific tool/library recommendations",
              "Implementation patterns"
            ]
          }
        },
        "expected_answer_keywords": [
          "CSS variables",
          "custom properties",
          "CSS modules",
          "build-time",
          "runtime",
          "bundle size",
          "theme tokens",
          "design tokens",
          "PostCSS",
          "type safety",
          "CSS-in-JS alternatives"
        ],
        "red_flags": [
          "Suggests keeping 200KB CSS-in-JS runtime",
          "No consideration for bundle size",
          "Ignores type safety requirement"
        ]
      },
      {
        "id": "SCENARIO_FE_002",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "Your team's shared component library (50+ components) is used by 12 applications. Every component change requires all 12 apps to update. Some teams are 3 major versions behind. Design a versioning and distribution strategy that allows independent updates while ensuring critical security patches reach all consumers.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands semantic versioning deeply",
              "Knows monorepo vs multi-repo trade-offs",
              "Aware of peer dependency strategies",
              "Considers breaking change impact"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Version range strategy",
              "Security patch distribution",
              "Deprecation process",
              "Migration guides requirement"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear versioning policy",
              "Explains enforcement mechanism"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Real library examples",
              "Tooling suggestions"
            ]
          }
        },
        "expected_answer_keywords": [
          "semantic versioning",
          "breaking changes",
          "peer dependencies",
          "changelog",
          "deprecation warnings",
          "codemods",
          "LTS",
          "security advisory"
        ]
      },
      {
        "id": "SCENARIO_FE_004",
        "category": "FE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "Your company is launching in 3 new countries. The React app must support: RTL languages (Arabic, Hebrew), currency formatting (different separators, symbol positions), date formats, and time zones. Current codebase has hardcoded formats everywhere. Describe your internationalization (i18n) strategy and technical approach.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows i18n library options (react-intl, i18next)",
              "Understands RTL CSS challenges",
              "Aware of Intl API for formatting",
              "Knows locale data loading strategies"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "String extraction approach",
              "RTL layout handling",
              "Number/date/currency via Intl",
              "Locale switching mechanism"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear migration strategy",
              "Prioritized implementation"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Library recommendations",
              "CSS RTL patterns"
            ]
          }
        },
        "expected_answer_keywords": [
          "react-intl",
          "i18next",
          "RTL",
          "dir attribute",
          "Intl.NumberFormat",
          "Intl.DateTimeFormat",
          "locale",
          "translation keys",
          "dynamic import"
        ]
      },
      {
        "id": "FE_SDE3_005",
        "category": "FE_SDE3",
        "type": "coding",
        "difficulty": "hard",
        "time_limit_seconds": 900,
        "points": 20,
        "question": "Implement a React component that displays a virtualized list of 100,000 items. Each item shows an ID and name. Only render items visible in the viewport (assume viewport height of 600px and item height of 50px). Implement your own virtualization without using libraries like react-window.",
        "starter_code": "function VirtualizedList({ items }) {\n  // items = [{ id: 1, name: 'Item 1' }, ...]\n  // Viewport height: 600px\n  // Item height: 50px\n  \n  // Your implementation\n  \n  return (\n    <div>\n      {/* Render virtualized list */}\n    </div>\n  );\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "Calculates visible range correctly",
              "Uses scroll event handling",
              "Proper container height for scrollbar",
              "Item positioning correct"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean, readable implementation",
              "Proper state management",
              "Well-structured JSX"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Throttled/debounced scroll handler",
              "Buffer items for smooth scrolling",
              "Uses CSS transform for positioning"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "Only renders visible items",
              "Efficient re-render handling"
            ]
          }
        },
        "expected_solution_pattern": "Track scroll position, calculate start/end indices, render only visible items with absolute positioning or transform. Use spacer div for total height.",
        "test_cases": [
          {
            "description": "Initial render shows first ~12 items",
            "input": "100000 items, no scroll",
            "expected": "Items 0-11 rendered"
          },
          {
            "description": "Scroll to middle",
            "input": "Scroll position at 50% (2.5M px)",
            "expected": "Only ~12 items around index 50000 rendered"
          }
        ]
      }
    ],
    "be-sde2": [
      {
        "id": "BE_SDE2_003",
        "category": "BE_SDE2",
        "type": "mcq",
        "difficulty": "medium",
        "time_limit_seconds": 60,
        "points": 5,
        "question": "A Kafka consumer processing payment events is restarted after a crash. Some payments were processed but offsets weren't committed. What happens and how should you handle this?",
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
        "shuffle_options": true,
        "explanation": "Kafka's default is at-least-once delivery. After crash recovery, uncommitted offsets mean consumers restart from last committed position, reprocessing some events. Idempotent consumers using unique identifiers (payment ID) ensure duplicate processing has no adverse effect."
      },
      {
        "id": "BE_SDE2_007",
        "category": "BE_SDE2",
        "type": "mcq",
        "difficulty": "medium",
        "time_limit_seconds": 60,
        "points": 5,
        "question": "Your Spring Boot application uses HikariCP with max pool size of 10. Under load, you see 'Connection is not available, request timed out after 30000ms' errors. Database CPU is at 20%. What should you investigate FIRST?",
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
        "shuffle_options": true,
        "explanation": "When DB CPU is low but connection pool is exhausted, connections are being held but not doing work. Common causes: missing @Transactional rollback, uncommitted transactions, connection leaks from missing try-with-resources, or slow external calls within transactions."
      },
      {
        "id": "BE_SDE2_001",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your Spring Boot order service processes 200 orders/second. Each order triggers: inventory check, payment processing, notification sending, and analytics logging. The current synchronous flow takes 3 seconds per order. Users complain about slow checkout. How would you redesign this using Kafka? Which operations should remain synchronous and why?",
        "anti_gaming_notes": [
          "Requires understanding of async vs sync trade-offs",
          "Tests practical Kafka usage patterns",
          "Must identify critical path vs deferrable operations"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Correctly identifies critical path (inventory, payment)",
              "Understands async is suitable for notifications, analytics",
              "Knows Kafka producer/consumer patterns",
              "Considers data consistency requirements"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Describes topic design",
              "Mentions consumer groups",
              "Addresses failure handling",
              "Considers ordering guarantees"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear justification for sync vs async decisions",
              "Explains the redesigned flow"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Provides topic naming examples",
              "References partition strategies"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Makes everything async including payment",
          "Doesn't consider failure scenarios",
          "No mention of ordering or consistency"
        ]
      },
      {
        "id": "BE_SDE2_002",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your product catalog API backed by PostgreSQL responds in 50ms with 10K products. After growing to 500K products, response time is now 2.5 seconds. The query involves JOINs across products, categories, and pricing tables. Redis is available. Describe your approach to get response time under 200ms. What are the trade-offs of your solution?",
        "anti_gaming_notes": [
          "Requires database + caching knowledge",
          "Must consider cache invalidation",
          "Trade-off discussion reveals depth"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Proposes query optimization first (indexes, EXPLAIN)",
              "Understands Redis caching patterns",
              "Knows cache invalidation strategies",
              "Considers data freshness requirements"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks query execution plan",
              "Proposes appropriate indexes",
              "Designs cache key strategy",
              "Addresses cache warm-up"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear trade-off analysis",
              "Explains consistency vs performance balance"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific index suggestions",
              "Cache TTL reasoning"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Jumps to caching without analyzing query",
          "No invalidation strategy",
          "Ignores consistency trade-offs"
        ]
      },
      {
        "id": "BE_SDE2_006",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your MongoDB collection has 10 million documents. A query filtering on 'status' (5 distinct values) and 'createdAt' (date range) takes 8 seconds. The same query with just 'status' takes 200ms. Explain why adding the date range makes it so much slower and how you would fix it.",
        "anti_gaming_notes": [
          "Tests real database optimization knowledge",
          "Requires understanding of compound indexes",
          "Common performance issue"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands index scan vs collection scan",
              "Knows compound index order matters",
              "Can use explain() to diagnose",
              "Understands index selectivity"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Suggests compound index with correct order",
              "Explains why order matters (equality before range)",
              "Mentions covered queries",
              "Considers index size impact"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear explanation of the issue",
              "Index design reasoning"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Index creation syntax",
              "explain() usage"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests separate indexes on each field",
          "Doesn't understand compound index ordering",
          "No mention of explain()"
        ]
      },
      {
        "id": "BE_SDE2_006",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "Your Spring Boot application's startup time increased from 5 seconds to 45 seconds after adding 20 new dependencies. The application uses auto-configuration extensively. Describe your approach to diagnose and fix this performance regression.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows Spring Boot startup phases",
              "Understands auto-configuration overhead",
              "Aware of conditional configuration",
              "Knows profiling tools (JProfiler, async-profiler)"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks auto-configuration report",
              "Identifies slow bean initialization",
              "Proposes lazy initialization",
              "Considers dependency scanning optimization"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Systematic diagnosis approach",
              "Prioritized fixes"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific Spring Boot features",
              "Tool names and commands"
            ]
          }
        },
        "expected_answer_keywords": [
          "auto-configuration",
          "conditional on",
          "lazy initialization",
          "spring.main.lazy-initialization",
          "component scan",
          "JProfiler",
          "async-profiler",
          "startup actuator",
          "bean initialization",
          "application context"
        ],
        "red_flags": [
          "Suggests removing auto-configuration entirely",
          "No mention of profiling tools",
          "Doesn't understand Spring Boot startup process"
        ]
      },
      {
        "id": "SCENARIO_BE_001",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "medium",
        "time_limit_seconds": 300,
        "points": 10,
        "question": "At 3 AM, PagerDuty alerts: 'Order Service Error Rate > 50%'. You're the on-call engineer. The service uses Spring Boot, PostgreSQL, and Redis. Walk through your first 10 minutes of incident response. What do you check and in what order?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Prioritizes correctly (metrics → logs → traces)",
              "Knows key dashboards to check",
              "Understands dependency impact",
              "Knows common failure patterns"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks service health endpoint",
              "Reviews error logs",
              "Checks downstream dependencies",
              "Verifies recent deployments"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear priority order",
              "Systematic approach"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific commands/tools",
              "Metric names"
            ]
          }
        },
        "expected_answer_keywords": [
          "Grafana",
          "error logs",
          "health check",
          "recent deployment",
          "downstream",
          "Redis connectivity",
          "DB connection pool",
          "rollback"
        ]
      },
      {
        "id": "BE_SDE2_004",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 360,
        "points": 12,
        "question": "Your application has a hot Redis key problem: a 'featured_products' key is accessed 50,000 times/second, hitting a single Redis node. You're seeing latency spikes. How would you solve this without changing the application's caching logic significantly?",
        "anti_gaming_notes": [
          "Requires deep Redis knowledge",
          "Multiple valid solutions",
          "Must understand Redis clustering limitations"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands hot key problem in Redis Cluster",
              "Knows local caching options (Caffeine, Guava)",
              "Aware of key replication strategies",
              "Considers read replicas"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Proposes application-level local cache",
              "Considers key distribution (key:{random})",
              "Mentions Redis read replicas",
              "Addresses cache coherence"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Explains why each solution works",
              "Discusses trade-offs"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Names specific libraries",
              "Provides configuration examples"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Only suggests adding more Redis nodes without understanding slot distribution",
          "No mention of local caching",
          "Suggests unlimited scaling of single key"
        ]
      },
      {
        "id": "BE_SDE2_008",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 360,
        "points": 12,
        "question": "Your Java service receives order events from Kafka. Processing involves: 1) Save to PostgreSQL, 2) Call payment service API (takes 2 seconds), 3) Update order status. Under load, you see 'Consumer poll timeout' errors and rebalancing. The consumer max.poll.interval.ms is 300000 (5 min). Explain what's happening and propose a solution.",
        "anti_gaming_notes": [
          "Requires understanding of Kafka consumer lifecycle",
          "Real production issue pattern",
          "Tests async processing knowledge"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands max.poll.interval.ms purpose",
              "Knows long processing blocks poll loop",
              "Identifies 2-second API call as bottleneck",
              "Understands rebalancing triggers"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Suggests async processing or separate threads",
              "Mentions pause/resume pattern",
              "Considers reducing batch size",
              "Addresses exactly-once considerations"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear explanation of consumer behavior",
              "Well-structured solution"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Configuration suggestions",
              "Code pattern examples"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests just increasing timeout to 1 hour",
          "Doesn't identify the 2-second API as the issue",
          "No mention of async processing"
        ]
      },
      {
        "id": "SCENARIO_BE_003",
        "category": "BE_SDE2",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 360,
        "points": 12,
        "question": "Your inventory service uses eventual consistency. During a flash sale, you notice: Order A reserves last item at 10:00:00.001, Order B reserves same item at 10:00:00.002, but both succeed because consistency propagation took 50ms. How would you prevent this overselling while keeping the system eventually consistent?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands optimistic vs pessimistic locking",
              "Knows distributed locking options",
              "Aware of reservation pattern",
              "Understands consistency trade-offs"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Proposes reservation with TTL",
              "Mentions distributed lock (Redis)",
              "Considers compensating transactions",
              "Addresses lock contention"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear solution architecture",
              "Explains trade-offs"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific implementation patterns",
              "Technology choices"
            ]
          }
        },
        "expected_answer_keywords": [
          "distributed lock",
          "Redis SETNX",
          "reservation",
          "TTL",
          "optimistic locking",
          "version",
          "compensating transaction",
          "saga"
        ]
      },
      {
        "id": "BE_SDE2_005",
        "category": "BE_SDE2",
        "type": "coding",
        "difficulty": "medium",
        "time_limit_seconds": 720,
        "points": 15,
        "question": "Implement a simple rate limiter in Java using Redis. The rate limiter should allow 100 requests per minute per user. Return true if request is allowed, false if rate limited. Handle the case where Redis is temporarily unavailable.",
        "starter_code": "public class RedisRateLimiter {\n    private final RedisTemplate<String, String> redisTemplate;\n    private final int maxRequests = 100;\n    private final int windowSeconds = 60;\n    \n    public RedisRateLimiter(RedisTemplate<String, String> redisTemplate) {\n        this.redisTemplate = redisTemplate;\n    }\n    \n    public boolean isAllowed(String userId) {\n        // Your implementation\n    }\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "Correct sliding window or fixed window implementation",
              "Proper atomic operations (INCR + EXPIRE)",
              "Correct key design with user ID",
              "Proper return values"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean, readable code",
              "Proper exception handling",
              "Good variable naming"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Handles Redis unavailability gracefully",
              "Uses atomic operations",
              "Considers race conditions"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "Minimal Redis round trips",
              "Proper TTL usage"
            ]
          }
        },
        "expected_solution_pattern": "Use INCR with EXPIRE, or Lua script for atomicity. On Redis failure, either fail-open (allow) or fail-closed (deny) based on requirements.",
        "test_cases": [
          {
            "description": "First request allowed",
            "input": "userId: 'user1', first request",
            "expected": "true"
          },
          {
            "description": "101st request in same window denied",
            "input": "userId: 'user1', 101st request",
            "expected": "false"
          },
          {
            "description": "Redis unavailable",
            "input": "Redis connection timeout",
            "expected": "Graceful handling (fail-open or fail-closed with logging)"
          }
        ]
      },
      {
        "id": "BE_SDE2_007",
        "category": "BE_SDE2",
        "type": "coding",
        "difficulty": "hard",
        "time_limit_seconds": 720,
        "points": 15,
        "question": "Implement a circuit breaker pattern in Java/Spring Boot. Requirements: 1) Open circuit after 5 failures in 60 seconds, 2) Half-open state after 30 seconds, 3) Close circuit after 3 successful calls in half-open, 4) Thread-safe, 5) Provide metrics (failure count, state).",
        "starter_code": "public class CircuitBreaker {\n    private enum State { CLOSED, OPEN, HALF_OPEN }\n    \n    public boolean allowRequest() {\n        // Your implementation\n    }\n    \n    public void recordSuccess() {\n        // Your implementation\n    }\n    \n    public void recordFailure() {\n        // Your implementation\n    }\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "Correct state machine implementation",
              "Proper failure counting with time window",
              "Half-open logic correctly implemented",
              "Thread safety (synchronized or atomic)"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean state management",
              "Proper encapsulation",
              "Good variable naming"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Uses AtomicReference or synchronized",
              "Time-based window implementation",
              "Proper state transitions"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "Efficient failure tracking",
              "Minimal overhead on allowRequest"
            ]
          }
        },
        "expected_answer_keywords": [
          "AtomicReference",
          "synchronized",
          "state machine",
          "time window",
          "sliding window",
          "failure threshold",
          "half-open",
          "circuit breaker",
          "thread-safe"
        ]
      }
    ],
    "be-sde3": [
      {
        "id": "BE_SDE3_004",
        "category": "BE_SDE3",
        "type": "mcq",
        "difficulty": "hard",
        "time_limit_seconds": 90,
        "points": 5,
        "question": "Your microservices architecture uses the Saga pattern for distributed transactions. Order service, payment service, and inventory service participate. During a saga, payment succeeds but inventory update fails. What is the CORRECT compensation approach?",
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
        "shuffle_options": true,
        "explanation": "Saga pattern handles failures through compensating transactions. When a step fails, all previously successful steps must be compensated (undone) in reverse order. The payment refund is the compensation for the successful payment step."
      },
      {
        "id": "BE_SDE3_007",
        "category": "BE_SDE3",
        "type": "mcq",
        "difficulty": "hard",
        "time_limit_seconds": 90,
        "points": 5,
        "question": "You're deploying a new version of a Kubernetes service that processes financial transactions. The deployment strategy must ensure zero data loss and allow instant rollback if issues are detected. Which strategy and verification approach is BEST?",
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
        "shuffle_options": true,
        "explanation": "Blue-green deployment maintains two identical production environments. New version deploys to green, gets fully tested, then traffic switches. If issues occur, instant rollback by routing back to blue. This ensures zero downtime and zero data loss for critical financial systems."
      },
      {
        "id": "BE_SDE3_001",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "Design the high-level architecture for an order processing system handling 10,000 orders/minute during flash sales. Requirements: inventory must never go negative, payments must be processed exactly once, users should get order confirmation within 2 seconds, and the system should handle 3x traffic spikes. Describe your HLD including: component diagram, data flow, database choices, and how you handle the 'exactly-once payment' requirement.",
        "anti_gaming_notes": [
          "Requires senior-level system design skills",
          "Multiple constraints must be balanced",
          "Exactly-once is notoriously difficult",
          "Flash sale pattern tests scalability thinking"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands distributed transactions challenges",
              "Knows saga or 2PC patterns",
              "Proper queue-based architecture",
              "Correct database choices for use case"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Complete component diagram",
              "Inventory reservation strategy",
              "Payment idempotency design",
              "Scaling strategy for spikes"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear data flow explanation",
              "Well-structured HLD presentation",
              "Explains trade-offs made"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Names specific technologies",
              "References real-world patterns"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests synchronous processing for 10K/min",
          "No idempotency strategy for payments",
          "Single database without scaling strategy",
          "Ignores inventory negative constraint"
        ]
      },
      {
        "id": "BE_SDE3_002",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "You discover that a microservice's Kafka consumer has a lag of 2 million messages and growing. The consumer processes inventory updates and the lag is causing stock discrepancies. Describe your immediate actions, root cause investigation process, and long-term fixes. What metrics would you monitor going forward?",
        "anti_gaming_notes": [
          "Requires production incident experience",
          "Tests operational knowledge",
          "Must balance immediate fix vs root cause"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows immediate scaling options (more consumers)",
              "Understands consumer group partition assignment",
              "Can diagnose slow processing causes",
              "Knows Kafka monitoring tools"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Immediate action plan",
              "Root cause investigation steps",
              "Long-term architectural fixes",
              "Monitoring strategy"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Prioritized action plan",
              "Clear investigation methodology"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific metrics to monitor",
              "Tool names for investigation"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests restarting as first action",
          "No immediate mitigation before investigation",
          "Doesn't mention partition scaling"
        ]
      },
      {
        "id": "BE_SDE3_003",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 420,
        "points": 15,
        "question": "Your Kubernetes deployment has 10 pods processing API requests. During load testing, you notice: CPU usage is 30%, memory is 40%, but p99 latency is 5 seconds (target: 500ms). Pods aren't scaling up despite HPA being configured. Walk through your diagnosis process and potential fixes.",
        "anti_gaming_notes": [
          "Requires K8s operational knowledge",
          "Tests understanding of what HPA actually measures",
          "Multiple non-obvious root causes"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands HPA metrics and thresholds",
              "Knows latency != resource utilization",
              "Can identify connection pool issues",
              "Understands pod resource requests vs limits"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks HPA configuration",
              "Investigates downstream dependencies",
              "Considers connection pool exhaustion",
              "Checks thread pool sizing"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Systematic diagnosis approach",
              "Clear explanation of metrics mismatch"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "kubectl commands for diagnosis",
              "Specific configuration checks"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Suggests just increasing pod count manually",
          "Doesn't investigate downstream dependencies",
          "Assumes CPU/memory are the only scaling factors"
        ]
      },
      {
        "id": "BE_SDE3_006",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "You're designing a notification system that must deliver 1 million push notifications within 5 minutes during a flash sale announcement. The system should handle delivery failures with retries, respect per-user quiet hours, and provide real-time delivery analytics. Describe your LLD including: service design, database schema for tracking, queue design, and failure handling.",
        "anti_gaming_notes": [
          "Tests senior-level system design",
          "Multiple non-functional requirements",
          "Must handle scale calculations"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Correct throughput calculation (~3.3K/sec)",
              "Knows push notification service patterns",
              "Understands queue-based delivery",
              "Proper retry strategy design"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Worker pool design",
              "Database schema for delivery tracking",
              "Quiet hours filtering logic",
              "Analytics aggregation strategy"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear component interactions",
              "Well-structured schema design"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Technology choices",
              "Specific schema fields"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Synchronous processing approach",
          "No retry strategy",
          "Ignores quiet hours requirement"
        ]
      },
      {
        "id": "BE_SDE3_008",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "Design a circuit breaker pattern implementation for your microservices. Requirements: configurable failure threshold, half-open state with probe requests, integration with existing Spring Boot services, and metrics exposure for monitoring. Describe your design including state machine, configuration approach, and how you'd handle different failure types (timeout vs connection refused vs 5xx).",
        "anti_gaming_notes": [
          "Tests resilience pattern knowledge",
          "Requires understanding of failure modes",
          "Design depth required"
        ],
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Correct state machine (Closed, Open, Half-Open)",
              "Understands failure counting strategies",
              "Knows different failure types need different handling",
              "Aware of existing libraries (Resilience4j)"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "State transition logic",
              "Configuration parameters",
              "Failure type classification",
              "Metrics/monitoring approach"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear state diagram explanation",
              "Well-structured design"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Library references (Resilience4j, Hystrix)",
              "Configuration examples"
            ]
          }
        },
        "expected_answer_keywords": [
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
        "red_flags": [
          "Only knows two states (open/closed)",
          "No failure type differentiation",
          "Suggests building from scratch without mentioning existing libraries"
        ]
      },
      {
        "id": "BE_SDE3_006",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "Design a distributed tracing system for 50 microservices. Requirements: trace requests across services, correlate logs, handle 1M traces/day, and provide sub-second query performance for trace lookup. Describe your architecture including: data collection, storage, query layer, and how you'd handle the scale.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands OpenTelemetry or similar standards",
              "Knows trace storage options (Jaeger, Zipkin, Tempo)",
              "Aware of sampling strategies",
              "Understands trace correlation (trace ID, span ID)"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Data collection architecture",
              "Storage strategy (hot vs cold)",
              "Query/indexing approach",
              "Sampling strategy for scale"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear architecture diagram description",
              "Explains scale handling",
              "Trade-off analysis"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific tool names",
              "Implementation patterns"
            ]
          }
        },
        "expected_answer_keywords": [
          "OpenTelemetry",
          "Jaeger",
          "Zipkin",
          "Tempo",
          "trace ID",
          "span ID",
          "sampling",
          "hot storage",
          "cold storage",
          "Elasticsearch",
          "Cassandra",
          "query performance",
          "indexing"
        ],
        "red_flags": [
          "No consideration for scale (1M traces/day)",
          "Doesn't mention sampling",
          "Single storage solution without tiering"
        ]
      },
      {
        "id": "SCENARIO_BE_002",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "Your payment processing system must comply with PCI-DSS. Currently, card numbers pass through your order service before reaching the payment gateway. The security team says this makes the order service in-scope for PCI compliance, increasing audit costs by $200K/year. Redesign the architecture to minimize PCI scope while maintaining functionality.",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Understands PCI scope reduction strategies",
              "Knows tokenization concept",
              "Aware of iframes/hosted fields pattern",
              "Understands data flow implications"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Frontend direct submission to gateway",
              "Token-based backend reference",
              "Audit trail without card data",
              "Error handling without exposure"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Clear architecture change",
              "Explains scope impact"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Payment gateway features",
              "Implementation patterns"
            ]
          }
        },
        "expected_answer_keywords": [
          "tokenization",
          "PCI scope",
          "hosted fields",
          "iframe",
          "payment token",
          "SAQ A",
          "direct post",
          "vault"
        ]
      },
      {
        "id": "SCENARIO_BE_004",
        "category": "BE_SDE3",
        "type": "short_answer",
        "difficulty": "hard",
        "time_limit_seconds": 480,
        "points": 15,
        "question": "Your microservices deployment on Kubernetes experiences intermittent 'connection reset' errors between services. It happens ~2% of the time, only between specific service pairs, and more frequently during deployments. Health checks pass. What's your investigation approach?",
        "evaluation_rubric": {
          "accuracy": {
            "weight": 40,
            "criteria": [
              "Knows K8s networking fundamentals",
              "Understands connection draining",
              "Aware of pod termination lifecycle",
              "Knows about keep-alive issues"
            ]
          },
          "completeness": {
            "weight": 30,
            "criteria": [
              "Checks preStop hooks",
              "Reviews termination grace period",
              "Investigates service mesh/ingress",
              "Considers DNS caching"
            ]
          },
          "clarity": {
            "weight": 20,
            "criteria": [
              "Systematic investigation",
              "Clear hypothesis formation"
            ]
          },
          "examples": {
            "weight": 10,
            "criteria": [
              "Specific K8s config checks",
              "Tool recommendations"
            ]
          }
        },
        "expected_answer_keywords": [
          "preStop",
          "terminationGracePeriodSeconds",
          "connection draining",
          "readiness probe",
          "keep-alive",
          "iptables",
          "kube-proxy",
          "service mesh"
        ]
      },
      {
        "id": "BE_SDE3_005",
        "category": "BE_SDE3",
        "type": "coding",
        "difficulty": "hard",
        "time_limit_seconds": 900,
        "points": 20,
        "question": "Design and implement the LLD (Low-Level Design) for a distributed lock service using Redis. Requirements: lock acquisition with timeout, automatic lock release on expiry, lock extension capability, and handling of Redis failover. Show the class structure and core methods.",
        "starter_code": "public interface DistributedLock {\n    boolean acquire(String lockKey, String ownerId, long ttlMs);\n    boolean release(String lockKey, String ownerId);\n    boolean extend(String lockKey, String ownerId, long additionalTtlMs);\n}\n\npublic class RedisDistributedLock implements DistributedLock {\n    // Your implementation\n}",
        "evaluation_rubric": {
          "correctness": {
            "weight": 40,
            "criteria": [
              "Uses SET NX EX pattern or Lua script",
              "Owner ID validation on release",
              "Proper TTL handling",
              "Atomic operations for safety"
            ]
          },
          "code_quality": {
            "weight": 25,
            "criteria": [
              "Clean class design",
              "Proper encapsulation",
              "Clear method signatures"
            ]
          },
          "best_practices": {
            "weight": 20,
            "criteria": [
              "Lua script for atomic release",
              "Fencing token consideration",
              "Proper exception handling"
            ]
          },
          "efficiency": {
            "weight": 15,
            "criteria": [
              "Minimal Redis round trips",
              "Efficient retry strategy"
            ]
          }
        },
        "expected_solution_pattern": "Use SET key value NX PX ttl for acquire. Lua script for release/extend to ensure atomic owner validation. Consider Redlock for multi-master scenarios.",
        "test_cases": [
          {
            "description": "Acquire lock successfully",
            "input": "lockKey: 'order-123', ownerId: 'worker-1'",
            "expected": "true"
          },
          {
            "description": "Acquire fails when locked by another",
            "input": "lockKey: 'order-123', ownerId: 'worker-2' (lock held by worker-1)",
            "expected": "false"
          },
          {
            "description": "Release fails with wrong owner",
            "input": "release('order-123', 'worker-2') when lock held by worker-1",
            "expected": "false (lock not released)"
          },
          {
            "description": "Lock auto-expires",
            "input": "After TTL expires",
            "expected": "Lock automatically released"
          }
        ]
      }
    ]
  },
  "metadata": {
    "totalQuestions": 45,
    "originalQuestions": 30,
    "expandedQuestions": 7,
    "scenarioQuestions": 8,
    "trainingExamples": 2,
    "enhancedTrainingExamples": 22,
    "logicReasoningExamples": 9,
    "importedAt": "2026-01-09T17:28:13.349Z",
    "source": "QnA/screenflow_question_bank.json + screenflow_expanded_questions.json + screenflow_evaluation_config.json + screenflow_enhanced_training_dataset_v3.json"
  }
} as const;
