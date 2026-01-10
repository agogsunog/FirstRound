import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * POST /api/admin/feedback - Save manual evaluator feedback for reinforcement learning
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      responseId, 
      questionId,
      isAIGenerated, 
      isHumanGenerated,
      isFalsePositive, 
      confidence, 
      notes 
    } = body;

    if (!responseId) {
      return NextResponse.json(
        { error: 'Response ID required' },
        { status: 400 }
      );
    }

    // Find response
    const response = await prisma.response.findUnique({
      where: { id: responseId },
      include: {
        candidate: true,
      },
    });

    if (!response) {
      return NextResponse.json(
        { error: 'Response not found' },
        { status: 404 }
      );
    }

    // Find or create cheating log if AI detected
    let cheatingLogId: string | undefined;
    if (isAIGenerated && questionId) {
      const existingLog = await prisma.cheatingLog.findFirst({
        where: {
          candidateId: response.candidateId,
          questionId,
          type: 'ai_detected',
        },
      });

      if (existingLog) {
        cheatingLogId = existingLog.id;
      } else {
        // Create new cheating log for manual confirmation
        const newLog = await prisma.cheatingLog.create({
          data: {
            candidateId: response.candidateId,
            type: 'ai_detected',
            severity: confidence >= 85 ? 'critical' : confidence >= 70 ? 'high' : 'medium',
            description: `Manual evaluator confirmed AI-generated content (${confidence}% confidence)`,
            details: {
              questionId,
              manualConfirmation: true,
              evaluatorConfidence: confidence,
              notes,
            },
            questionId,
            responseId,
          },
        });
        cheatingLogId = newLog.id;
      }
    }

    // Upsert manual feedback
    const feedback = await prisma.manualFeedback.upsert({
      where: { responseId },
      update: {
        isAIGenerated: isAIGenerated || false,
        isHumanGenerated: isHumanGenerated || false,
        isFalsePositive: isFalsePositive || false,
        confidence: confidence || null,
        notes: notes || null,
        cheatingLogId: cheatingLogId || null,
        evaluatorId: 'admin', // TODO: Get from auth session
        updatedAt: new Date(),
      },
      create: {
        responseId,
        cheatingLogId: cheatingLogId || null,
        evaluatorId: 'admin', // TODO: Get from auth session
        isAIGenerated: isAIGenerated || false,
        isHumanGenerated: isHumanGenerated || false,
        isFalsePositive: isFalsePositive || false,
        confidence: confidence || null,
        notes: notes || null,
      },
    });

    // Update response if false positive detected
    if (isFalsePositive && response.aiDetected) {
      await prisma.response.update({
        where: { id: responseId },
        data: {
          aiDetected: false,
          aiConfidence: null,
        },
      });
    }

    // Log feedback for reinforcement learning
    await prisma.auditLog.create({
      data: {
        action: 'manual_feedback_submitted',
        entityType: 'response',
        entityId: responseId,
        details: {
          isAIGenerated,
          isFalsePositive,
          confidence,
          questionId,
          candidateId: response.candidateId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      feedback: {
        id: feedback.id,
        isAIGenerated: feedback.isAIGenerated,
        isHumanGenerated: feedback.isHumanGenerated,
        isFalsePositive: feedback.isFalsePositive,
        confidence: feedback.confidence,
        notes: feedback.notes,
      },
      message: 'Feedback saved successfully. This will be used for model improvement.',
    });
  } catch (error) {
    console.error('Error saving feedback:', error);
    return NextResponse.json(
      { error: 'Failed to save feedback' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/feedback - Get feedback statistics for model improvement
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const responseId = searchParams.get('responseId');

    if (responseId) {
      const feedback = await prisma.manualFeedback.findUnique({
        where: { responseId },
      });
      return NextResponse.json({ feedback });
    }

    // Get statistics
    const [total, aiConfirmed, falsePositives] = await Promise.all([
      prisma.manualFeedback.count(),
      prisma.manualFeedback.count({ where: { isAIGenerated: true } }),
      prisma.manualFeedback.count({ where: { isFalsePositive: true } }),
    ]);

    return NextResponse.json({
      statistics: {
        totalFeedback: total,
        aiConfirmed,
        falsePositives,
        accuracy: total > 0 ? ((aiConfirmed / total) * 100).toFixed(2) : '0',
      },
    });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    return NextResponse.json(
      { error: 'Failed to fetch feedback' },
      { status: 500 }
    );
  }
}
