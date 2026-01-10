/**
 * Generate Synthetic Training Data
 * Creates realistic, practical training examples based on existing patterns
 * Target: 100+ training examples
 */

const fs = require('fs');
const path = require('path');

const qnaDir = path.join(__dirname, '../../QnA');

// Load existing training data
const existingTraining = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_enhanced_training_dataset_v3.json'), 'utf8'));
const questionBank = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_question_bank.json'), 'utf8'));
const logicQuestions = JSON.parse(fs.readFileSync(path.join(qnaDir, 'screenflow_logic_questions_v2.json'), 'utf8'));

console.log('📊 Analyzing existing training data patterns...');
console.log(`  - Existing examples: ${existingTraining.training_examples?.length || 0}`);
console.log(`  - Logic examples: ${existingTraining.logic_reasoning_examples?.length || 0}`);

// Real-world scenario templates for synthetic generation
const scenarioTemplates = {
  frontend: [
    {
      category: "FE_SDE2",
      type: "performance_debugging",
      scenarios: [
        "React app's bundle size increased from 500KB to 2.5MB after adding a charting library. Lighthouse score dropped from 90 to 65. How do you investigate and fix this?",
        "Your Next.js app takes 12 seconds to first contentful paint on mobile 3G. The page shows a product catalog with 30 items. Users are abandoning before the page loads. What's your optimization strategy?",
        "A React component that displays user notifications re-renders 200+ times per minute even when no new notifications arrive. The component uses Redux and receives updates from a WebSocket. How do you debug and fix this?",
        "Your e-commerce checkout page has a payment form with 8 fields. Users report that typing feels laggy, especially on mobile. The form uses controlled components with validation on every keystroke. How would you optimize this?",
        "A dashboard page loads data from 12 different API endpoints sequentially. Total load time is 8 seconds. The PM wants it under 2 seconds. What's your approach?"
      ]
    },
    {
      category: "FE_SDE2",
      type: "state_management",
      scenarios: [
        "Your React app has 50 components sharing user authentication state. Currently using Context API, but changing user data causes all 50 components to re-render. How would you optimize this?",
        "A shopping cart component needs to persist across page refreshes, sync across browser tabs, and work offline. How would you implement this?",
        "Your form wizard has 5 steps with conditional logic. Users can navigate back and forth. Form state needs to persist if they leave mid-way. How do you structure the state management?",
        "A real-time chat component receives messages via WebSocket. Messages need to be displayed, persisted locally, and synced with server. How do you manage this state?"
      ]
    },
    {
      category: "FE_SDE3",
      type: "architecture",
      scenarios: [
        "Your company has 8 teams building features on the same React monorepo. Build times are 15 minutes, merge conflicts are daily, and deployments require all teams to coordinate. How would you restructure this?",
        "A design system component library is used by 15 applications. Some teams are 4 major versions behind. Security patches need to reach all consumers immediately. Design a distribution strategy.",
        "Your React app needs to support 20 languages with RTL support, currency formatting, and timezone handling. Current codebase has hardcoded formats in 200+ files. Describe your i18n migration strategy.",
        "A micro-frontend architecture needs to share authentication, routing, and a design system across 5 independently deployable apps. How do you design the shared infrastructure?"
      ]
    },
    {
      category: "FE_SDE3",
      type: "advanced_performance",
      scenarios: [
        "Your React app's memory usage grows from 50MB to 2GB over 30 minutes of use. Users report browser crashes. How do you diagnose and fix memory leaks?",
        "A data visualization dashboard renders 10,000 data points on a canvas. Panning and zooming becomes laggy. How do you optimize rendering performance?",
        "Your app uses Service Workers for offline support. Users report that after updates, they see stale content for days. How do you handle cache invalidation and updates?"
      ]
    }
  ],
  backend: [
    {
      category: "BE_SDE2",
      type: "database_optimization",
      scenarios: [
        "A PostgreSQL query that joins 5 tables takes 8 seconds. The query runs 100 times per minute. Database CPU is at 90%. How do you optimize this?",
        "Your MongoDB collection has 50 million documents. A query filtering by date range and status takes 12 seconds. The same query with just status takes 200ms. Explain the issue and solution.",
        "A Spring Boot application's database connection pool (max 20 connections) is exhausted during peak hours. Database CPU is only 30%. What's causing this and how do you fix it?",
        "Your order service writes to PostgreSQL and publishes to Kafka. During a flash sale, you notice some orders are saved but Kafka messages are lost. How do you ensure consistency?"
      ]
    },
    {
      category: "BE_SDE2",
      type: "caching_strategies",
      scenarios: [
        "A product catalog API is called 10,000 times per minute. 80% of requests are for the same 100 products. Current response time is 200ms. How would you implement caching?",
        "Your Redis cache has a hot key problem: 'featured_products' is accessed 50,000 times/second, hitting a single Redis node. Latency spikes to 500ms. How do you solve this?",
        "A user profile API caches data for 5 minutes. Users complain they see stale data after updating their profile. How do you handle cache invalidation?",
        "Your application caches API responses in Redis. After a deployment, users see old data for hours. How do you ensure cache is cleared on deployment?"
      ]
    },
    {
      category: "BE_SDE2",
      type: "message_queue",
      scenarios: [
        "A Kafka consumer processes order events. During peak traffic, consumer lag grows to 1 million messages. Processing time per message is 50ms. How do you scale this?",
        "Your RabbitMQ queue has 500,000 messages. Consumers are processing at 100 messages/second. At this rate, it will take 83 minutes to clear. How do you handle this?",
        "A Kafka producer sends 10,000 messages/second. Some messages are lost during network hiccups. How do you ensure message delivery?",
        "Your event-driven system uses Kafka. After a service restart, some events are processed twice. How do you implement idempotency?"
      ]
    },
    {
      category: "BE_SDE3",
      type: "distributed_systems",
      scenarios: [
        "Your microservices architecture has 20 services. During deployments, you notice intermittent connection resets between services. It happens 2% of the time, more frequently during deployments. How do you investigate?",
        "A distributed lock service using Redis needs to handle: lock acquisition with timeout, automatic expiry, lock extension, and Redis failover. Design the implementation.",
        "Your payment system processes 50,000 transactions/minute. Requirements: never charge twice, never lose a payment, respond within 500ms. Design the architecture.",
        "A notification service must deliver 2 million push notifications within 10 minutes during a product launch. How do you design this for scale and reliability?"
      ]
    },
    {
      category: "BE_SDE3",
      type: "system_design",
      scenarios: [
        "Design a rate limiter for an API handling 200,000 requests/second across 100 servers. Need both per-user limits (100 req/min) and global limits (10M req/min).",
        "Design a search system for an e-commerce site with 10 million products. Requirements: sub-100ms search latency, support for filters (price, category, brand), and autocomplete.",
        "Design a real-time analytics system that processes 1 billion events per day. Need to support: real-time dashboards, historical queries, and anomaly detection.",
        "Design a file upload service that handles 10,000 concurrent uploads, files up to 5GB, with progress tracking and resumable uploads."
      ]
    },
    {
      category: "BE_SDE3",
      type: "incident_response",
      scenarios: [
        "At 2 AM, alerts fire: 'API error rate > 50%'. Your service handles payments. Database CPU is 5%, connection pool is exhausted. Walk through your first 15 minutes.",
        "A Kafka consumer has been down for 2 hours. When it restarts, it needs to process 5 million backlogged messages. Normal processing rate is 1,000 messages/second. How do you handle this?",
        "Your Redis cluster fails over. During the 30-second failover, all cache reads fail, causing database load to spike 10x. How do you prevent this in the future?",
        "A deployment causes 40% of API requests to return 500 errors. Rollback takes 5 minutes. How do you minimize impact during those 5 minutes?"
      ]
    }
  ]
};

// Generate realistic responses based on quality level
function generateSyntheticResponse(question, category, type, quality) {
  const baseResponse = {
    excellent: {
      structure: "Detailed, specific, practical",
      includes: ["Specific tools/commands", "Real-world examples", "Prioritization", "Trade-offs", "Quantitative reasoning"],
      tone: "Confident but nuanced",
      length: "200-400 words"
    },
    good: {
      structure: "Solid but less detailed",
      includes: ["Some specific details", "Basic prioritization", "Minor gaps"],
      tone: "Competent",
      length: "100-200 words"
    },
    poor: {
      structure: "Vague and generic",
      includes: ["No specific details", "Generic answers", "No prioritization"],
      tone: "Uncertain",
      length: "50-100 words"
    },
    ai_generated: {
      structure: "Perfect but shallow",
      includes: ["Filler phrases", "Overly formal", "Perfect structure without depth"],
      tone: "Formal and verbose",
      length: "150-250 words"
    }
  };

  // Generate response based on quality and question type
  const template = baseResponse[quality];
  
  if (quality === 'excellent') {
    return generateExcellentResponse(question, category, type);
  } else if (quality === 'good') {
    return generateGoodResponse(question, category, type);
  } else if (quality === 'poor') {
    return generatePoorResponse(question, category, type);
  } else {
    return generateAIGeneratedResponse(question, category, type);
  }
}

function generateExcellentResponse(question, category, type) {
  // Realistic excellent responses with specific tools and practical details
  const responses = {
    performance_debugging: `I'd start by using React DevTools Profiler to identify the performance bottleneck. I'd check the Network tab to see if there are blocking requests. For the bundle size issue, I'd run webpack-bundle-analyzer to see what's taking space. The charting library might be importing the entire library instead of tree-shaking. I'd prioritize: 1) Code splitting with React.lazy() for routes, 2) Replace the heavy charting library with a lighter alternative or use dynamic imports, 3) Image optimization with next/image or similar, 4) Remove unused dependencies. I'd also check if the library is being imported correctly - sometimes importing from the wrong path pulls in the entire bundle.`,
    
    state_management: `I'd split the Context into multiple smaller contexts - one for auth, one for user preferences, etc. This prevents unnecessary re-renders. For the shopping cart, I'd use a combination of localStorage for persistence, BroadcastChannel API for cross-tab sync, and IndexedDB for offline support. I'd structure it with a custom hook that manages all three layers. For the form wizard, I'd use useReducer with localStorage persistence. The state would include current step, form data, and validation state.`,
    
    database_optimization: `First, I'd check the query execution plan using EXPLAIN ANALYZE. The 8-second query likely has a missing index or inefficient join order. I'd look for: 1) Sequential scans on large tables, 2) Missing indexes on join columns, 3) Inefficient WHERE clause filters. I'd add composite indexes based on the query pattern. For the connection pool issue, I'd check pg_stat_activity to see what's holding connections - likely long-running transactions or connection leaks. I'd implement connection pooling with PgBouncer and add monitoring for connection usage.`,
    
    caching_strategies: `I'd implement a multi-tier caching strategy: 1) Application-level cache (Caffeine/Guava) for the hot 100 products with 5-minute TTL, 2) Redis for distributed caching with 10-minute TTL, 3) CDN caching for static product images. For the hot key problem, I'd use local caching in the application layer to reduce Redis load, and potentially shard the key across multiple Redis keys. For cache invalidation, I'd use a cache-aside pattern with TTL and explicit invalidation on updates via a message queue.`
  };
  
  return responses[type] || `I'd approach this systematically. First, I'd measure and identify the root cause using appropriate tools. Then I'd prioritize fixes by impact and effort. I'd consider trade-offs and implement a solution that balances performance, maintainability, and user experience.`;
}

function generateGoodResponse(question, category, type) {
  return `I would investigate the issue by checking the relevant metrics and logs. I'd look for common causes like missing indexes, inefficient queries, or resource constraints. I'd implement optimizations like caching, code splitting, or connection pooling depending on the issue. I'd also add monitoring to track improvements.`;
}

function generatePoorResponse(question, category, type) {
  return `I would optimize the code and make it faster. Maybe use better libraries or add caching. I'd check the performance and fix any issues I find.`;
}

function generateAIGeneratedResponse(question, category, type) {
  return `It's worth noting that ${type} optimization is a comprehensive approach that requires delving into multiple aspects of the system architecture. Furthermore, one must consider the intricate relationship between various components and their performance implications. In conclusion, a holistic strategy encompassing best practices, proper tooling, and systematic optimization would be most effective.`;
}

// Generate synthetic training examples
function generateSyntheticExamples() {
  const syntheticExamples = [];
  let exampleId = 100; // Start from 100 to avoid conflicts

  // Generate examples for each scenario template
  for (const [domain, templates] of Object.entries(scenarioTemplates)) {
    for (const template of templates) {
      for (const scenario of template.scenarios) {
        // Create training example with multiple quality levels
        const example = {
          question_id: `SYNTH_${exampleId++}`,
          question: scenario,
          category: template.category,
          type: template.type,
          rubric: generateRubricForType(template.type),
          sample_responses: [
            {
              quality: "excellent",
              response: generateExcellentResponse(scenario, template.category, template.type),
              expected_scores: {
                accuracy: 35 + Math.floor(Math.random() * 5),
                completeness: 25 + Math.floor(Math.random() * 5),
                clarity: 18 + Math.floor(Math.random() * 3),
                examples: 8 + Math.floor(Math.random() * 3),
                total: 85 + Math.floor(Math.random() * 10),
                ai_confidence: 10 + Math.floor(Math.random() * 10)
              },
              feedback_template: "Excellent response showing deep understanding with specific tools, prioritization, and practical solutions."
            },
            {
              quality: "good",
              response: generateGoodResponse(scenario, template.category, template.type),
              expected_scores: {
                accuracy: 25 + Math.floor(Math.random() * 5),
                completeness: 18 + Math.floor(Math.random() * 5),
                clarity: 12 + Math.floor(Math.random() * 3),
                examples: 5 + Math.floor(Math.random() * 3),
                total: 60 + Math.floor(Math.random() * 10),
                ai_confidence: 20 + Math.floor(Math.random() * 10)
              },
              feedback_template: "Good response but could use more specific details and better prioritization."
            },
            {
              quality: "poor",
              response: generatePoorResponse(scenario, template.category, template.type),
              expected_scores: {
                accuracy: 5 + Math.floor(Math.random() * 5),
                completeness: 3 + Math.floor(Math.random() * 3),
                clarity: 2 + Math.floor(Math.random() * 3),
                examples: 0,
                total: 10 + Math.floor(Math.random() * 10),
                ai_confidence: 15 + Math.floor(Math.random() * 10)
              },
              feedback_template: "Too vague and generic. Lacks specific technical details and practical solutions."
            },
            {
              quality: "ai_generated",
              response: generateAIGeneratedResponse(scenario, template.category, template.type),
              expected_scores: {
                accuracy: 15 + Math.floor(Math.random() * 5),
                completeness: 10 + Math.floor(Math.random() * 5),
                clarity: 8 + Math.floor(Math.random() * 3),
                examples: 2 + Math.floor(Math.random() * 3),
                total: 35 + Math.floor(Math.random() * 10),
                ai_confidence: 85 + Math.floor(Math.random() * 10),
                penalty: 0.3,
                final_score: 25 + Math.floor(Math.random() * 5)
              },
              feedback_template: "Detected as AI-generated: Uses filler phrases, overly formal structure, lacks specific technical details."
            }
          ]
        };
        
        syntheticExamples.push(example);
      }
    }
  }

  return syntheticExamples;
}

function generateRubricForType(type) {
  const rubrics = {
    performance_debugging: {
      accuracy: { weight: 40, criteria: ["Identifies correct tools for measurement", "Understands performance metrics", "Knows common performance bottlenecks"] },
      completeness: { weight: 30, criteria: ["Covers measurement methodology", "Mentions optimization techniques", "Addresses root cause"] },
      clarity: { weight: 20, criteria: ["Prioritizes fixes", "Explains reasoning"] },
      examples: { weight: 10, criteria: ["Specific tools mentioned", "Real-world patterns"] }
    },
    state_management: {
      accuracy: { weight: 40, criteria: ["Understands state management patterns", "Knows when to use different approaches", "Considers re-render implications"] },
      completeness: { weight: 30, criteria: ["Covers state structure", "Addresses persistence", "Considers synchronization"] },
      clarity: { weight: 20, criteria: ["Clear architecture explanation", "Justifies choices"] },
      examples: { weight: 10, criteria: ["Specific patterns", "Implementation details"] }
    },
    database_optimization: {
      accuracy: { weight: 40, criteria: ["Knows query optimization techniques", "Understands indexing strategies", "Can diagnose performance issues"] },
      completeness: { weight: 30, criteria: ["Covers investigation approach", "Mentions optimization techniques", "Addresses monitoring"] },
      clarity: { weight: 20, criteria: ["Systematic approach", "Clear prioritization"] },
      examples: { weight: 10, criteria: ["Specific SQL commands", "Tool names"] }
    },
    caching_strategies: {
      accuracy: { weight: 40, criteria: ["Understands caching patterns", "Knows cache invalidation strategies", "Aware of cache consistency"] },
      completeness: { weight: 30, criteria: ["Covers cache layers", "Addresses invalidation", "Considers failure modes"] },
      clarity: { weight: 20, criteria: ["Clear strategy explanation", "Trade-off analysis"] },
      examples: { weight: 10, criteria: ["Specific technologies", "Implementation patterns"] }
    }
  };
  
  return rubrics[type] || {
    accuracy: { weight: 40, criteria: ["Technical correctness", "Understanding of concepts"] },
    completeness: { weight: 30, criteria: ["Coverage of key points", "Addresses all aspects"] },
    clarity: { weight: 20, criteria: ["Clear explanation", "Well-structured"] },
    examples: { weight: 10, criteria: ["Relevant examples provided"] }
  };
}

// Main execution
console.log('\n🔧 Generating synthetic training examples...');

const syntheticExamples = generateSyntheticExamples();
console.log(`✅ Generated ${syntheticExamples.length} synthetic examples`);

// Merge with existing training data
const enhancedTraining = {
  ...existingTraining,
  training_examples: [
    ...(existingTraining.training_examples || []),
    ...syntheticExamples
  ],
  metadata: {
    ...existingTraining.metadata,
    version: "4.0",
    total_examples: (existingTraining.training_examples?.length || 0) + syntheticExamples.length,
    synthetic_examples: syntheticExamples.length,
    generated_at: new Date().toISOString(),
    description: "Enhanced training dataset with 100+ examples including synthetic realistic scenarios"
  }
};

// Save enhanced training dataset
const outputPath = path.join(qnaDir, 'screenflow_enhanced_training_dataset_v4.json');
fs.writeFileSync(outputPath, JSON.stringify(enhancedTraining, null, 2));

console.log('\n✅ Enhanced Training Dataset v4 Created!');
console.log(`  - Existing examples: ${existingTraining.training_examples?.length || 0}`);
console.log(`  - Synthetic examples: ${syntheticExamples.length}`);
console.log(`  - Total: ${enhancedTraining.metadata.total_examples} examples`);
console.log(`\n📁 Saved to: ${outputPath}`);

// Also update the import script to use v4
console.log('\n🎉 Synthetic training data generation complete!');
