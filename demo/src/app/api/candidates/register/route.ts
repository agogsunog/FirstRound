import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { v4 as uuidv4 } from 'uuid';

// Validation helpers
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

const validatePhone = (phone: string): boolean => {
  // Remove spaces, dashes, and country code prefix
  const cleaned = phone.replace(/[\s\-\+]/g, '').replace(/^91/, '');
  return /^\d{10}$/.test(cleaned);
};

const sanitizePhone = (phone: string): string => {
  return phone.replace(/[^\d]/g, '').slice(-10);
};

// POST /api/candidates/register - Register a new candidate
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { assessmentId, name, email, phone } = body;

    // Validate required fields
    if (!assessmentId || !name || !email || !phone) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate name
    if (name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Name must be at least 2 characters' },
        { status: 400 }
      );
    }

    // Validate email format
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email address format' },
        { status: 400 }
      );
    }

    // Validate phone number (10 digits)
    if (!validatePhone(phone)) {
      return NextResponse.json(
        { error: 'Phone number must be exactly 10 digits' },
        { status: 400 }
      );
    }

    const sanitizedPhone = sanitizePhone(phone);
    const sanitizedEmail = email.toLowerCase().trim();

    // Check if assessment exists
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
    });

    if (!assessment) {
      return NextResponse.json(
        { error: 'Assessment not found' },
        { status: 404 }
      );
    }

    // Check if candidate already exists for this assessment
    const existingCandidate = await prisma.candidate.findUnique({
      where: {
        assessmentId_email: {
          assessmentId,
          email: sanitizedEmail,
        },
      },
    });

    if (existingCandidate) {
      // If already submitted, don't allow restart
      if (existingCandidate.status === 'submitted' || existingCandidate.status === 'evaluated') {
        return NextResponse.json(
          { error: 'You have already completed this assessment' },
          { status: 400 }
        );
      }

      // Return existing session
      return NextResponse.json({
        candidateId: existingCandidate.id,
        accessToken: existingCandidate.accessToken,
        timeRemaining: existingCandidate.timeRemaining || assessment.timeMinutes * 60,
        status: existingCandidate.status,
      });
    }

    // Create new candidate
    const accessToken = uuidv4().replace(/-/g, '');
    const candidate = await prisma.candidate.create({
      data: {
        assessmentId,
        name: name.trim(),
        email: sanitizedEmail,
        phone: sanitizedPhone,
        accessToken,
        status: 'in_progress',
        startedAt: new Date(),
        timeRemaining: assessment.timeMinutes * 60,
        ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || null,
        userAgent: request.headers.get('user-agent') || null,
      },
    });

    // Log the registration
    await prisma.auditLog.create({
      data: {
        action: 'candidate_registered',
        entityType: 'candidate',
        entityId: candidate.id,
        details: { assessmentId, email: sanitizedEmail } as object,
        ipAddress: candidate.ipAddress,
      },
    });

    return NextResponse.json({
      candidateId: candidate.id,
      accessToken: candidate.accessToken,
      timeRemaining: candidate.timeRemaining,
      status: candidate.status,
    });
  } catch (error) {
    console.error('Error registering candidate:', error);
    return NextResponse.json(
      { error: 'Failed to register candidate' },
      { status: 500 }
    );
  }
}

