import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * POST /api/cheating/report - Report cheating events in real-time
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      type, 
      severity, 
      description, 
      details, 
      timestamp, 
      questionId,
      accessToken 
    } = body;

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

    // Find response if questionId provided
    let responseId: string | undefined;
    if (questionId) {
      const response = await prisma.response.findUnique({
        where: {
          candidateId_questionId: {
            candidateId: candidate.id,
            questionId,
          },
        },
      });
      responseId = response?.id;
    }

    // Create cheating log
    const cheatingLog = await prisma.cheatingLog.create({
      data: {
        candidateId: candidate.id,
        type,
        severity,
        description,
        details: details || {},
        questionId: questionId || null,
        responseId: responseId || null,
        detectedAt: timestamp ? new Date(timestamp) : new Date(),
      },
    });

    // Update response with copy-paste count if applicable
    if (type === 'copy_paste' && questionId && responseId) {
      await prisma.response.update({
        where: { id: responseId },
        data: {
          copyPasteCount: {
            increment: 1,
          },
          cheatingFlags: {
            push: 'copy_paste',
          },
        },
      });
    }

    // Update response with external tool detection
    if (type === 'extension_detected' && questionId && responseId && details?.tools) {
      await prisma.response.update({
        where: { id: responseId },
        data: {
          externalToolDetected: true,
          cheatingFlags: {
            push: 'external_tool_detected',
          },
        },
      });
    }

    // Update candidate cheating flags and score
    const existingFlags = candidate.cheatingFlags || [];
    if (!existingFlags.includes(type)) {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: {
          cheatingFlags: [...existingFlags, type],
        },
      });
    }

    // Calculate cheating score based on all logs
    const allLogs = await prisma.cheatingLog.findMany({
      where: { candidateId: candidate.id },
    });

    let cheatingScore = 0;
    for (const log of allLogs) {
      switch (log.severity) {
        case 'critical':
          cheatingScore += 20;
          break;
        case 'high':
          cheatingScore += 10;
          break;
        case 'medium':
          cheatingScore += 5;
          break;
        case 'low':
          cheatingScore += 2;
          break;
      }
    }

    // Mark as cheater if score > 30
    const isCheater = cheatingScore >= 30;

    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        cheatingScore: Math.min(cheatingScore, 100),
        isCheater,
      },
    });

    return NextResponse.json({
      success: true,
      cheatingLogId: cheatingLog.id,
      cheatingScore: Math.min(cheatingScore, 100),
      isCheater,
    });
  } catch (error) {
    console.error('Error reporting cheating event:', error);
    return NextResponse.json(
      { error: 'Failed to report cheating event' },
      { status: 500 }
    );
  }
}
