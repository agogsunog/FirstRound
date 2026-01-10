import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// POST /api/responses/save - Save candidate responses (auto-save)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, responses, timeRemaining } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 400 }
      );
    }

    // Find candidate
    const candidate = await prisma.candidate.findUnique({
      where: { accessToken },
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    if (candidate.status === 'submitted' || candidate.status === 'evaluated') {
      return NextResponse.json(
        { error: 'Assessment already submitted' },
        { status: 400 }
      );
    }

    // Update time remaining
    if (timeRemaining !== undefined) {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { timeRemaining },
      });
    }

    // Save responses
    if (responses && typeof responses === 'object') {
      for (const [questionId, response] of Object.entries(responses)) {
        const resp = response as { answer?: string; code?: string; language?: string };
        
        await prisma.response.upsert({
          where: {
            candidateId_questionId: {
              candidateId: candidate.id,
              questionId,
            },
          },
          update: {
            answer: resp.answer || null,
            codeSubmission: resp.code || null,
            language: resp.language || null,
          },
          create: {
            candidateId: candidate.id,
            questionId,
            answer: resp.answer || null,
            codeSubmission: resp.code || null,
            language: resp.language || null,
          },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving responses:', error);
    return NextResponse.json(
      { error: 'Failed to save responses' },
      { status: 500 }
    );
  }
}

