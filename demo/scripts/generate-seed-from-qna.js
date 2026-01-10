/**
 * Generate seed.ts from parsed QnA questions
 */

const fs = require('fs');
const path = require('path');

const PARSED_FILE = path.join(__dirname, '../prisma/parsed-questions.json');
const OUTPUT_FILE = path.join(__dirname, '../prisma/seed-enhanced.ts');

function generateSeed() {
  const parsed = JSON.parse(fs.readFileSync(PARSED_FILE, 'utf8'));
  
  const assessments = [
    {
      id: 'fe-sde2',
      title: 'Frontend Developer Assessment - SDE-2',
      role: 'fe-sde2',
      track: 'frontend',
      seniority: 'mid',
      experience: '5-10 years',
      timeMinutes: 45,
      description: 'Practical assessment focusing on React.js, performance optimization, state management, and real-world problem-solving.',
      skills: ['React.js', 'Redux', 'JavaScript ES6+', 'CSS3', 'Performance', 'Debugging'],
      questions: parsed.FE_SDE2.slice(0, 8).map((q, idx) => ({
        type: q.type,
        content: q.content,
        options: q.options,
        correctAnswer: q.correctAnswer,
        rubric: typeof q.rubric === 'object' ? JSON.stringify(q.rubric) : q.rubric,
        keyPoints: q.keyPoints || [],
        starterCode: q.starterCode,
        language: q.language,
        points: q.points || 10,
        orderIndex: idx + 1
      }))
    },
    {
      id: 'be-sde2',
      title: 'Backend Developer Assessment - SDE-2',
      role: 'be-sde2',
      track: 'backend',
      seniority: 'mid',
      experience: '3-6 years',
      timeMinutes: 45,
      description: 'Practical assessment focusing on system design, databases, Kafka, Redis, and real-world problem-solving.',
      skills: ['Java/Node.js', 'PostgreSQL', 'MongoDB', 'Kafka', 'Redis', 'Microservices'],
      questions: parsed.BE_SDE2.slice(0, 8).map((q, idx) => ({
        type: q.type,
        content: q.content,
        options: q.options,
        correctAnswer: q.correctAnswer,
        rubric: typeof q.rubric === 'object' ? JSON.stringify(q.rubric) : q.rubric,
        keyPoints: q.keyPoints || [],
        starterCode: q.starterCode,
        language: q.language,
        points: q.points || 10,
        orderIndex: idx + 1
      }))
    },
    {
      id: 'fe-sde3',
      title: 'Senior Frontend Developer Assessment - SDE-3',
      role: 'fe-sde3',
      track: 'frontend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Advanced assessment focusing on architecture, performance optimization, micro frontends, and system design.',
      skills: ['React Architecture', 'State Management', 'Performance', 'Micro Frontend', 'Testing', 'CI/CD'],
      questions: parsed.FE_SDE3.slice(0, 8).map((q, idx) => ({
        type: q.type,
        content: q.content,
        options: q.options,
        correctAnswer: q.correctAnswer,
        rubric: typeof q.rubric === 'object' ? JSON.stringify(q.rubric) : q.rubric,
        keyPoints: q.keyPoints || [],
        starterCode: q.starterCode,
        language: q.language,
        points: q.points || 10,
        orderIndex: idx + 1
      }))
    },
    {
      id: 'be-sde3',
      title: 'Senior Backend Developer Assessment - SDE-3',
      role: 'be-sde3',
      track: 'backend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Advanced assessment focusing on system design, distributed systems, Kubernetes, and architecture patterns.',
      skills: ['System Design', 'Kubernetes', 'Docker', 'Kafka', 'Redis', 'CQRS/Saga', 'HLD/LLD'],
      questions: parsed.BE_SDE3.slice(0, 8).map((q, idx) => ({
        type: q.type,
        content: q.content,
        options: q.options,
        correctAnswer: q.correctAnswer,
        rubric: typeof q.rubric === 'object' ? JSON.stringify(q.rubric) : q.rubric,
        keyPoints: q.keyPoints || [],
        starterCode: q.starterCode,
        language: q.language,
        points: q.points || 10,
        orderIndex: idx + 1
      }))
    }
  ];

  // Generate TypeScript seed file
  const seedContent = `import { PrismaClient } from '@prisma/client';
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
  const assessments = ${JSON.stringify(assessments, null, 2)};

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

    console.log(\`✓ Assessment seeded: \${assessment.title}\`);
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
`;

  fs.writeFileSync(OUTPUT_FILE, seedContent);
  console.log(`✅ Generated enhanced seed file: ${OUTPUT_FILE}`);
  console.log(`\nSummary:`);
  assessments.forEach(a => {
    console.log(`  ${a.id}: ${a.questions.length} questions`);
  });
}

if (require.main === module) {
  generateSeed();
}

module.exports = { generateSeed };
