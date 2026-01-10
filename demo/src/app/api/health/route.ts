import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkOllamaHealth } from '@/lib/ai-evaluator';

export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      database: false,
      ollama: false,
    },
    evaluationMode: 'fallback',
  };

  // Check database
  try {
    await prisma.$queryRaw`SELECT 1`;
    health.services.database = true;
  } catch {
    health.status = 'degraded';
  }

  // Check Ollama
  try {
    health.services.ollama = await checkOllamaHealth();
    if (health.services.ollama) {
      health.evaluationMode = 'ai';
    }
  } catch {
    // Ollama not available
  }

  return NextResponse.json(health);
}

