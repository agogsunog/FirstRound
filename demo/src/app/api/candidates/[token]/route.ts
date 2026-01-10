import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/candidates/[token] - Get candidate session
export async function GET(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const candidate = await prisma.candidate.findUnique({
      where: { accessToken: params.token },
      include: {
        assessment: true,
        responses: {
          select: {
            questionId: true,
            answer: true,
            codeSubmission: true,
            language: true,
          },
        },
        report: true,
      },
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Format responses as a map
    const responsesMap: Record<string, any> = {};
    candidate.responses.forEach((r) => {
      responsesMap[r.questionId] = {
        questionId: r.questionId,
        answer: r.answer || r.codeSubmission,
        code: r.codeSubmission,
        language: r.language,
      };
    });

    return NextResponse.json({
      candidateId: candidate.id,
      name: candidate.name,
      email: candidate.email,
      status: candidate.status,
      timeRemaining: candidate.timeRemaining,
      startedAt: candidate.startedAt,
      submittedAt: candidate.submittedAt,
      assessment: {
        id: candidate.assessment.id,
        title: candidate.assessment.title,
        role: candidate.assessment.role,
        timeMinutes: candidate.assessment.timeMinutes,
      },
      responses: responsesMap,
      report: candidate.report,
    });
  } catch (error) {
    console.error('Error fetching candidate:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

