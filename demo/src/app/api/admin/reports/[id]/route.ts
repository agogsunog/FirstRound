import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/admin/reports/[id] - Get detailed report
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const report = await prisma.report.findUnique({
      where: { id: params.id },
      include: {
        candidate: {
          include: {
            assessment: true,
            responses: {
              include: {
                question: true,
                manualFeedback: true,
              },
            },
            cheatingLogs: {
              orderBy: { detectedAt: 'desc' },
            },
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Map responses to question scores with feedback
    const questionScores = (report.questionScores as any[]).map((qs: any) => {
      const response = report.candidate.responses.find((r: any) => r.questionId === qs.questionId);
      return {
        ...qs,
        responseId: response?.id,
        manualFeedback: response?.manualFeedback ? {
          isAIGenerated: response.manualFeedback.isAIGenerated,
          isFalsePositive: response.manualFeedback.isFalsePositive,
          confidence: response.manualFeedback.confidence,
          notes: response.manualFeedback.notes,
        } : undefined,
      };
    });

    return NextResponse.json({ 
      report: {
        ...report,
        questionScores,
      }
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json(
      { error: 'Failed to fetch report' },
      { status: 500 }
    );
  }
}

// GET /api/admin/reports/[id]/export - Export report as JSON
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const report = await prisma.report.findUnique({
      where: { id: params.id },
      include: {
        candidate: {
          include: {
            assessment: {
              select: {
                title: true,
                role: true,
                track: true,
                seniority: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Format for export
    const exportData = {
      reportId: report.id,
      generatedAt: report.generatedAt,
      candidate: {
        name: report.candidate.name,
        email: report.candidate.email,
        phone: report.candidate.phone,
      },
      assessment: report.candidate.assessment,
      scores: {
        overall: {
          score: report.overallScore,
          percentage: report.percentage,
          grade: report.grade,
          passed: report.passed,
        },
        mcq: {
          earned: report.mcqScore,
          total: report.mcqTotal,
        },
        shortAnswer: {
          earned: report.shortAnswerScore,
          total: report.shortAnswerTotal,
        },
        coding: {
          earned: report.codingScore,
          total: report.codingTotal,
        },
      },
      questionDetails: report.questionScores,
      evaluationMetadata: report.aiFeedback,
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="report-${report.id}.json"`,
      },
    });
  } catch (error) {
    console.error('Error exporting report:', error);
    return NextResponse.json(
      { error: 'Failed to export report' },
      { status: 500 }
    );
  }
}

