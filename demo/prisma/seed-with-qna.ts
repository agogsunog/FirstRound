import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import * as qnaQuestions from './qna-questions.json';

const prisma = new PrismaClient();

// Convert QnA question format to Prisma format
function convertQnAQuestion(qnaQuestion: any, orderIndex: number) {
  const base = {
    type: qnaQuestion.type,
    content: qnaQuestion.question,
    points: qnaQuestion.points || 10,
    orderIndex: orderIndex,
  };

  // MCQ
  if (qnaQuestion.type === 'mcq' && qnaQuestion.options) {
    const options = qnaQuestion.options.map((opt: any) => ({
      id: opt.id.toLowerCase(),
      text: opt.text,
      isCorrect: opt.is_correct || false,
    }));
    
    const correctAnswer = qnaQuestion.options.find((opt: any) => opt.is_correct)?.id?.toLowerCase();
    
    return {
      ...base,
      options: options,
      correctAnswer: correctAnswer,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  // Short Answer
  if (qnaQuestion.type === 'short_answer') {
    const rubric = qnaQuestion.evaluation_rubric 
      ? formatRubric(qnaQuestion.evaluation_rubric)
      : null;
    
    return {
      ...base,
      rubric: rubric,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  // Coding
  if (qnaQuestion.type === 'coding') {
    return {
      ...base,
      starterCode: qnaQuestion.starter_code || null,
      language: qnaQuestion.language || 'javascript',
      rubric: qnaQuestion.evaluation_rubric 
        ? formatRubric(qnaQuestion.evaluation_rubric)
        : null,
      keyPoints: qnaQuestion.expected_answer_keywords || [],
    };
  }

  return base;
}

function formatRubric(rubric: any): string {
  if (!rubric) return '';
  
  const parts: string[] = [];
  
  if (rubric.accuracy) {
    parts.push(`Accuracy (${rubric.accuracy.weight}%): ${rubric.accuracy.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.completeness) {
    parts.push(`Completeness (${rubric.completeness.weight}%): ${rubric.completeness.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.clarity) {
    parts.push(`Clarity (${rubric.clarity.weight}%): ${rubric.clarity.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.examples) {
    parts.push(`Examples (${rubric.examples.weight}%): ${rubric.examples.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.correctness) {
    parts.push(`Correctness (${rubric.correctness.weight}%): ${rubric.correctness.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.code_quality) {
    parts.push(`Code Quality (${rubric.code_quality.weight}%): ${rubric.code_quality.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.best_practices) {
    parts.push(`Best Practices (${rubric.best_practices.weight}%): ${rubric.best_practices.criteria?.join(', ') || 'N/A'}`);
  }
  if (rubric.efficiency) {
    parts.push(`Efficiency (${rubric.efficiency.weight}%): ${rubric.efficiency.criteria?.join(', ') || 'N/A'}`);
  }
  
  return parts.join('\n\n');
}

async function main() {
  console.log('🌱 Seeding database with QnA training questions...');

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

  // Assessment definitions
  const assessmentDefs = {
    'fe-sde2': {
      id: 'fe-sde2',
      title: 'Frontend Developer Assessment',
      role: 'fe-sde2',
      track: 'frontend',
      seniority: 'mid',
      experience: '5-10 years',
      timeMinutes: 45,
      description: 'Assessment for Frontend Developer position focusing on React.js, Redux, JavaScript ES6+, and performance optimization.',
      skills: ['React.js', 'Redux', 'JavaScript ES6+', 'CSS3', 'Micro Frontend', 'Performance'],
    },
    'fe-sde3': {
      id: 'fe-sde3',
      title: 'Senior Frontend Developer Assessment',
      role: 'fe-sde3',
      track: 'frontend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Assessment for Senior Frontend Developer position focusing on architecture, performance optimization, and advanced React patterns.',
      skills: ['React Architecture', 'State Management', 'Performance', 'Micro Frontend', 'Testing', 'CI/CD'],
    },
    'be-sde2': {
      id: 'be-sde2',
      title: 'Backend Developer Assessment',
      role: 'be-sde2',
      track: 'backend',
      seniority: 'mid',
      experience: '3-6 years',
      timeMinutes: 45,
      description: 'Assessment for Backend Developer position focusing on Java/Node.js, databases, Kafka, Redis, and microservices.',
      skills: ['Java/Node.js', 'PostgreSQL', 'MongoDB', 'Kafka', 'Redis', 'Microservices'],
    },
    'be-sde3': {
      id: 'be-sde3',
      title: 'Senior Backend Developer Assessment',
      role: 'be-sde3',
      track: 'backend',
      seniority: 'senior',
      experience: '7+ years',
      timeMinutes: 60,
      description: 'Assessment for Senior Backend Developer position focusing on system design, distributed systems, Kubernetes, and architecture patterns.',
      skills: ['System Design', 'Kubernetes', 'Docker', 'Kafka', 'Redis', 'CQRS/Saga', 'HLD/LLD'],
    },
  };

  // Seed assessments with QnA questions
  const questionsByCategory = (qnaQuestions as any).questionsByCategory;

  for (const [assessmentId, assessmentData] of Object.entries(assessmentDefs)) {
    const qnaQuestionsList = questionsByCategory[assessmentId] || [];
    
    if (qnaQuestionsList.length === 0) {
      console.warn(`⚠️  No QnA questions found for ${assessmentId}`);
      continue;
    }

    // Create or update assessment
    const createdAssessment = await prisma.assessment.upsert({
      where: { id: assessmentId },
      update: assessmentData,
      create: assessmentData,
    });

    // Delete existing questions and recreate
    await prisma.question.deleteMany({
      where: { assessmentId: createdAssessment.id },
    });

      // Filter out MCQ questions - focus on descriptive/scenario-based only
      const descriptiveQuestions = qnaQuestionsList.filter((q: any) => 
        q.type === 'short_answer' || q.type === 'coding'
      );

      // Limit to 10 questions total
      const limitedQuestions = descriptiveQuestions.slice(0, 10);

      // Convert and create questions from QnA (descriptive only, max 10)
      for (let i = 0; i < limitedQuestions.length; i++) {
        const qnaQ = limitedQuestions[i];
        const prismaQ = convertQnAQuestion(qnaQ, i + 1);
        
        await prisma.question.create({
          data: {
            assessmentId: createdAssessment.id,
            type: prismaQ.type,
            content: prismaQ.content,
            options: ('options' in prismaQ && prismaQ.options) ? (prismaQ.options as any) : undefined,
            correctAnswer: ('correctAnswer' in prismaQ && prismaQ.correctAnswer) ? prismaQ.correctAnswer : null,
            rubric: ('rubric' in prismaQ && prismaQ.rubric) ? prismaQ.rubric : null,
            keyPoints: ('keyPoints' in prismaQ && prismaQ.keyPoints) ? prismaQ.keyPoints : [],
            starterCode: ('starterCode' in prismaQ && prismaQ.starterCode) ? prismaQ.starterCode : null,
            language: ('language' in prismaQ && prismaQ.language) ? prismaQ.language : null,
            points: prismaQ.points,
            orderIndex: prismaQ.orderIndex,
          },
        });
      }

        console.log(`✓ Assessment seeded: ${assessmentData.title} (${limitedQuestions.length} descriptive/scenario questions from QnA, MCQ excluded)`);
  }

  console.log('✅ Database seeding completed with QnA training questions!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
