import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/admin/reports - List all reports
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const assessmentId = searchParams.get('assessmentId');
    const passed = searchParams.get('passed');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {};
    
    if (assessmentId) {
      where.candidate = { assessmentId };
    }
    
    if (passed !== null) {
      where.passed = passed === 'true';
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        include: {
          candidate: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              startedAt: true,
              submittedAt: true,
              isCheater: true,
              cheatingScore: true,
              cheatingFlags: true,
              responses: {
                select: {
                  aiDetected: true,
                  copyPasteCount: true,
                  externalToolDetected: true,
                },
              },
              assessment: {
                select: {
                  id: true,
                  title: true,
                  role: true,
                },
              },
            },
          },
        },
        orderBy: { generatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.report.count({ where }),
    ]);

    // Calculate AI detection and copy-paste counts for each report
    const reportsWithCounts = reports.map(report => {
      const aiDetectedCount = report.candidate.responses.filter(r => r.aiDetected).length;
      const totalCopyPasteCount = report.candidate.responses.reduce((sum, r) => sum + r.copyPasteCount, 0);
      const externalToolDetected = report.candidate.responses.some(r => r.externalToolDetected);
      
      return {
        ...report,
        candidate: {
          ...report.candidate,
          aiDetectedCount,
          totalCopyPasteCount,
          externalToolDetected,
        },
      };
    });

    return NextResponse.json({
      reports: reportsWithCounts,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}

