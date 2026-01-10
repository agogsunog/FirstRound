import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/assessments - List all assessments
export async function GET(request: NextRequest) {
  try {
    const assessments = await prisma.assessment.findMany({
      where: { status: 'published' },
      select: {
        id: true,
        title: true,
        role: true,
        track: true,
        seniority: true,
        experience: true,
        timeMinutes: true,
        description: true,
        skills: true,
        _count: {
          select: { questions: true, candidates: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ assessments });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch assessments' },
      { status: 500 }
    );
  }
}

