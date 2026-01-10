import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/admin/cheating-logs - Get all cheating logs with filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const severity = searchParams.get('severity');
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {};
    
    if (severity && severity !== 'all') {
      where.severity = severity;
    }
    
    if (type && type !== 'all') {
      where.type = type;
    }

    const logs = await prisma.cheatingLog.findMany({
      where,
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            isCheater: true,
            cheatingScore: true,
          },
        },
      },
      orderBy: { detectedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.cheatingLog.count({ where });

    return NextResponse.json({
      logs,
      total,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error fetching cheating logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cheating logs' },
      { status: 500 }
    );
  }
}
