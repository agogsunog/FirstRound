import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Fisher-Yates shuffle algorithm
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// GET /api/assessments/[id] - Get assessment with questions
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const assessment = await prisma.assessment.findUnique({
      where: { id: params.id },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            type: true,
            content: true,
            options: true,
            starterCode: true,
            language: true,
            points: true,
            orderIndex: true,
            // Don't expose correctAnswer, rubric, keyPoints to candidates
          },
        },
      },
    });

    if (!assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // Filter out MCQ questions - focus on descriptive/scenario-based questions only
    const descriptiveQuestions = assessment.questions.filter(q => 
      q.type === 'short_answer' || q.type === 'coding'
    );

    // Limit to 10 questions total
    const limitedQuestions = descriptiveQuestions.slice(0, 10);

    // Shuffle descriptive questions
    const shuffledQuestions = shuffleArray(limitedQuestions);

    // No MCQ questions, so no need to sanitize options
    const sanitizedQuestions = shuffledQuestions;

    return NextResponse.json({
      assessment: {
        ...assessment,
        questions: sanitizedQuestions,
      },
    });
  } catch (error) {
    console.error('Error fetching assessment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch assessment' },
      { status: 500 }
    );
  }
}

