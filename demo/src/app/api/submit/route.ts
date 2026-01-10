import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { evaluateShortAnswerWithAI, evaluateCodingWithAI, getEvaluationMode } from '@/lib/ai-evaluator';
import { evaluateShortAnswerEnhanced, evaluateCodingEnhanced } from '@/lib/ai-evaluator-enhanced';
import { evaluateShortAnswerTrainingEnhanced, evaluateCodingTrainingEnhanced } from '@/lib/ai-evaluator-training-enhanced';
import { detectAIContent, detectAICode } from '@/lib/ai-detector';
import { detectAIContent as detectAIContentEnhanced, detectAICode as detectAICodeEnhanced } from '@/lib/ai-detector-enhanced';

interface QuestionScore {
  questionId: string;
  type: string;
  content: string;
  score: number;
  maxScore: number;
  feedback: string;
  answer: string;
  isCorrect?: boolean;
  aiDetection?: {
    isLikelyAI: boolean;
    confidence: number;
    penalty: number;
  };
}

// POST /api/submit - Submit assessment and evaluate
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, responses, aiDetectionMetadata } = body; // Include browser-side detection metadata

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 400 }
      );
    }

    // Find candidate with assessment and questions
    const candidate = await prisma.candidate.findUnique({
      where: { accessToken },
      include: {
        assessment: {
          include: {
            questions: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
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

    // Save final responses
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

    // Update candidate status
    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        status: 'submitted',
        submittedAt: new Date(),
      },
    });

    // Check evaluation mode - use fallback by default for faster evaluation
    // AI evaluation can be slow (3-5 minutes), so we'll use fallback for now
    // For faster results, we skip AI evaluation. Uncomment below to enable AI:
    // const evaluationMode = await getEvaluationMode();
    const evaluationMode = 'fallback' as 'ai' | 'fallback';
    console.log(`Evaluation mode: ${evaluationMode} (using fallback for faster results)`);

    // Evaluate the assessment
    const questionScores: QuestionScore[] = [];
    let mcqEarned = 0, mcqTotal = 0;
    let shortEarned = 0, shortTotal = 0;
    let codingEarned = 0, codingTotal = 0;

    for (const question of candidate.assessment.questions) {
      const resp = responses?.[question.id] as { answer?: string; code?: string } | undefined;
      const answer = resp?.answer || resp?.code || '';
      let score = 0;
      let feedback = '';
      let aiDetection: { isLikelyAI: boolean; confidence: number; penalty: number } | undefined;

      if (question.type === 'mcq') {
        mcqTotal += question.points;
        
        if (answer === question.correctAnswer) {
          score = question.points;
          feedback = 'Correct answer!';
        } else {
          const options = question.options as Array<{ id: string; text: string; isCorrect?: boolean }> | null;
          const correctOption = options?.find((o) => o.id === question.correctAnswer);
          feedback = `Incorrect. The correct answer was: ${correctOption?.text || question.correctAnswer}`;
        }
        mcqEarned += score;

      } else if (question.type === 'short_answer') {
        shortTotal += question.points;

        // Get metadata for this question from browser-side detection
        const questionMetadata = aiDetectionMetadata?.[question.id] || {};
        
        // Use enhanced multi-layer detection with browser metadata
        const detection = detectAIContentEnhanced(answer, {
          typingPattern: questionMetadata.typingPattern,
          timing: questionMetadata.timing,
          browserEvents: questionMetadata.browserEvents,
        });
        aiDetection = {
          isLikelyAI: detection.isLikelyAI,
          confidence: detection.confidence,
          penalty: detection.penalty,
        };

        if (evaluationMode === 'ai') {
          // Use training-enhanced evaluator (best quality)
          try {
            const result = await evaluateShortAnswerTrainingEnhanced(
              question.content,
              question.rubric || null,
              answer,
              question.keyPoints || [],
              [], // redFlags - could be added to question model
              question.points
            );
            score = result.score;
            feedback = result.feedback;
            // Include detailed breakdown if available
            if (result.details) {
              const breakdown = result.details.breakdown;
              feedback += ` [Accuracy: ${breakdown?.accuracy || 'N/A'}, Completeness: ${breakdown?.completeness || 'N/A'}, AI Confidence: ${result.details.aiConfidence || 0}%]`;
              if (result.details.trainingBased) {
                feedback += ' (Training-enhanced evaluation)';
              }
            }
          } catch (error) {
            console.error('Training-enhanced evaluation failed, trying enhanced:', error);
            try {
              // Fallback to enhanced evaluator
              const result = await evaluateShortAnswerEnhanced(
                question.content,
                question.rubric || null,
                answer,
                question.keyPoints || [],
                [],
                question.points
              );
              score = result.score;
              feedback = result.feedback;
            } catch (error2) {
              console.error('Enhanced evaluation failed, falling back to basic:', error2);
              // Final fallback to basic AI evaluator
              const result = await evaluateShortAnswerWithAI(
                question.content,
                question.rubric || '',
                answer,
                question.points
              );
              score = result.score;
              feedback = result.feedback;
            }
          }
        } else {
          // Fallback keyword-based evaluation
          const result = evaluateShortAnswerFallback(answer, question.keyPoints, question.points);
          score = result.score;
          feedback = result.feedback;
        }

        // Apply AI penalty if detected
        if (detection.penalty > 0) {
          const originalScore = score;
          score = score * (1 - detection.penalty);
          feedback += ` 🚨 CHEATING DETECTED: AI-generated content identified (${Math.round(detection.confidence * 100)}% confidence). Score reduced from ${originalScore.toFixed(1)} to ${score.toFixed(1)}.`;
          console.log(`AI detected in short answer: ${detection.reasons.join(', ')}`);
          
          // Log cheating event
          await prisma.cheatingLog.create({
            data: {
              candidateId: candidate.id,
              type: 'ai_detected',
              severity: detection.confidence > 0.85 ? 'critical' : detection.confidence > 0.70 ? 'high' : 'medium',
              description: `AI-generated short answer detected (${Math.round(detection.confidence * 100)}% confidence)`,
              details: {
                questionId: question.id,
                confidence: detection.confidence,
                reasons: detection.reasons,
                penalty: detection.penalty,
                originalScore,
                finalScore: score,
              },
              questionId: question.id,
            },
          });
          
          // Update response with AI detection
          await prisma.response.updateMany({
            where: {
              candidateId: candidate.id,
              questionId: question.id,
            },
            data: {
              aiDetected: true,
              aiConfidence: detection.confidence * 100,
              cheatingFlags: ['ai_detected'],
            },
          });
        }

        shortEarned += score;

      } else if (question.type === 'coding') {
        codingTotal += question.points;

        // Get metadata for this question from browser-side detection
        const questionMetadata = aiDetectionMetadata?.[question.id] || {};
        
        // Use enhanced multi-layer detection with browser metadata
        const detection = detectAICodeEnhanced(answer, {
          typingPattern: questionMetadata.typingPattern,
          timing: questionMetadata.timing,
        });
        aiDetection = {
          isLikelyAI: detection.isLikelyAI,
          confidence: detection.confidence,
          penalty: detection.penalty,
        };

        if (evaluationMode === 'ai') {
          // Use training-enhanced evaluator (best quality)
          try {
            const result = await evaluateCodingTrainingEnhanced(
              question.content,
              answer,
              question.language || 'javascript',
              question.rubric || null,
              '', // expectedPattern - could be added to question model
              [], // testCases - could be added to question model
              question.points
            );
            score = result.score;
            feedback = result.feedback;
            // Include detailed breakdown if available
            if (result.details) {
              const breakdown = result.details.breakdown;
              feedback += ` [Correctness: ${breakdown?.correctness || 'N/A'}, Code Quality: ${breakdown?.codeQuality || 'N/A'}, AI Confidence: ${result.details.aiConfidence || 0}%]`;
              if (result.details.trainingBased) {
                feedback += ' (Training-enhanced evaluation)';
              }
            }
          } catch (error) {
            console.error('Training-enhanced code evaluation failed, trying enhanced:', error);
            try {
              // Fallback to enhanced evaluator
              const result = await evaluateCodingEnhanced(
                question.content,
                answer,
                question.language || 'javascript',
                question.rubric || null,
                '',
                [],
                question.points
              );
              score = result.score;
              feedback = result.feedback;
            } catch (error2) {
              console.error('Enhanced code evaluation failed, falling back to basic:', error2);
              // Final fallback to basic AI evaluator
              const result = await evaluateCodingWithAI(
                question.content,
                answer,
                question.language || 'javascript',
                question.points
              );
              score = result.score;
              feedback = result.feedback;
            }
          }
        } else {
          // Fallback keyword-based evaluation
          const result = evaluateCodingFallback(answer, question.keyPoints, question.points);
          score = result.score;
          feedback = result.feedback;
        }

        // Apply AI penalty if detected
        if (detection.penalty > 0) {
          const originalScore = score;
          score = score * (1 - detection.penalty);
          feedback += ` 🚨 CHEATING DETECTED: AI-generated code patterns identified (${Math.round(detection.confidence * 100)}% confidence). Score reduced from ${originalScore.toFixed(1)} to ${score.toFixed(1)}.`;
          console.log(`AI detected in code: ${detection.reasons.join(', ')}`);
          
          // Log cheating event
          await prisma.cheatingLog.create({
            data: {
              candidateId: candidate.id,
              type: 'ai_detected',
              severity: detection.confidence > 0.85 ? 'critical' : detection.confidence > 0.70 ? 'high' : 'medium',
              description: `AI-generated code detected (${Math.round(detection.confidence * 100)}% confidence)`,
              details: {
                questionId: question.id,
                confidence: detection.confidence,
                reasons: detection.reasons,
                penalty: detection.penalty,
                originalScore,
                finalScore: score,
              },
              questionId: question.id,
            },
          });
          
          // Update response with AI detection
          await prisma.response.updateMany({
            where: {
              candidateId: candidate.id,
              questionId: question.id,
            },
            data: {
              aiDetected: true,
              aiConfidence: detection.confidence * 100,
              cheatingFlags: ['ai_detected'],
            },
          });
        }

        codingEarned += score;
      }

      questionScores.push({
        questionId: question.id,
        type: question.type,
        content: question.content.substring(0, 200) + (question.content.length > 200 ? '...' : ''),
        score: Math.round(score * 10) / 10,
        maxScore: question.points,
        feedback,
        answer: answer.substring(0, 1000),
        isCorrect: score >= question.points * 0.7,
        aiDetection,
      });
    }

    // Calculate totals
    const totalScore = mcqEarned + shortEarned + codingEarned;
    const maxScore = mcqTotal + shortTotal + codingTotal;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    const passed = percentage >= (candidate.assessment.passThreshold || 60);
    const grade = getGrade(percentage);

    // Create report
    const report = await prisma.report.create({
      data: {
        candidateId: candidate.id,
        mcqScore: mcqEarned,
        mcqTotal,
        shortAnswerScore: shortEarned,
        shortAnswerTotal: shortTotal,
        codingScore: codingEarned,
        codingTotal,
        overallScore: totalScore,
        percentage,
        passed,
        grade,
        questionScores: questionScores as unknown as object,
        aiFeedback: { evaluationMode } as object,
      },
    });

    // Get all cheating logs for this candidate
    const cheatingLogs = await prisma.cheatingLog.findMany({
      where: { candidateId: candidate.id },
      orderBy: { detectedAt: 'desc' },
    });

    // Calculate final cheating score and flags
    let finalCheatingScore = 0;
    const allFlags = new Set<string>();
    
    for (const log of cheatingLogs) {
      switch (log.severity) {
        case 'critical':
          finalCheatingScore += 20;
          break;
        case 'high':
          finalCheatingScore += 10;
          break;
        case 'medium':
          finalCheatingScore += 5;
          break;
        case 'low':
          finalCheatingScore += 2;
          break;
      }
      allFlags.add(log.type);
    }

    const isCheater = finalCheatingScore >= 30 || cheatingLogs.some(log => log.severity === 'critical');

    // Update candidate status and cheating flags
    await prisma.candidate.update({
      where: { id: candidate.id },
      data: { 
        status: 'evaluated',
        isCheater,
        cheatingScore: Math.min(finalCheatingScore, 100),
        cheatingFlags: Array.from(allFlags),
      },
    });

    // Log the submission
    await prisma.auditLog.create({
      data: {
        action: 'assessment_submitted',
        entityType: 'candidate',
        entityId: candidate.id,
        details: {
          assessmentId: candidate.assessmentId,
          percentage,
          passed,
          evaluationMode,
        },
      },
    });

    // Get final candidate data with cheating info
    const finalCandidate = await prisma.candidate.findUnique({
      where: { id: candidate.id },
      include: {
        cheatingLogs: {
          orderBy: { detectedAt: 'desc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      report: {
        id: report.id,
        totalScore,
        maxScore,
        percentage,
        passed,
        grade,
        mcqScore: { earned: mcqEarned, total: mcqTotal },
        shortAnswerScore: { earned: shortEarned, total: shortTotal },
        codingScore: { earned: codingEarned, total: codingTotal },
        questionScores,
        evaluationMode,
        // Cheating detection data
        cheating: {
          isCheater: finalCandidate?.isCheater || false,
          cheatingScore: finalCandidate?.cheatingScore || 0,
          cheatingFlags: finalCandidate?.cheatingFlags || [],
          cheatingLogs: finalCandidate?.cheatingLogs || [],
        },
      },
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    return NextResponse.json(
      { error: 'Failed to submit assessment' },
      { status: 500 }
    );
  }
}

// Fallback evaluation functions - STRICT keyword matching
function evaluateShortAnswerFallback(
  answer: string,
  keyPoints: string[],
  maxPoints: number
): { score: number; feedback: string } {
  if (!answer || answer.trim().length < 30) {
    return { score: 0, feedback: 'No answer or insufficient response provided.' };
  }

  const trimmed = answer.trim().toLowerCase();
  
  // Check if answer contains actual words (not gibberish)
  const words = trimmed.split(/\s+/).filter(w => w.length > 2);
  const realWords = words.filter(word => 
    /^[a-z]+$/.test(word) && /[aeiou]/.test(word)
  );
  
  // Reject gibberish - must have at least 5 real words
  if (realWords.length < 5) {
    return { score: 0, feedback: 'Answer does not contain meaningful content. Please provide a proper technical response.' };
  }

  // Count matched key points (must match actual technical terms)
  let matchedPoints = 0;
  const matchedTerms: string[] = [];

  for (const point of keyPoints) {
    const lowerPoint = point.toLowerCase();
    if (trimmed.includes(lowerPoint)) {
      matchedPoints++;
      matchedTerms.push(point);
    }
  }

  // Score based primarily on keyword matches, not length
  const keyPointRatio = keyPoints.length > 0 ? matchedPoints / keyPoints.length : 0;
  
  // Only give length bonus if there are keyword matches
  const lengthBonus = matchedPoints > 0 ? Math.min(answer.length / 800, 0.15) : 0;
  const score = maxPoints * Math.min(keyPointRatio * 0.85 + lengthBonus, 0.8); // Cap at 80% for fallback

  let feedback = '';
  if (matchedPoints === 0) {
    feedback = 'Answer does not address the key concepts. Expected topics: ' + keyPoints.slice(0, 4).join(', ');
  } else if (score >= maxPoints * 0.6) {
    feedback = 'Good answer covering: ' + matchedTerms.slice(0, 3).join(', ') + '. Could elaborate more.';
  } else if (score >= maxPoints * 0.3) {
    feedback = 'Partial answer. Mentioned: ' + matchedTerms.join(', ') + '. Missing: ' + 
      keyPoints.filter(k => !matchedTerms.includes(k)).slice(0, 3).join(', ');
  } else {
    feedback = 'Limited answer. Key concepts to include: ' + keyPoints.slice(0, 5).join(', ');
  }

  return { score: Math.round(score * 10) / 10, feedback };
}

function evaluateCodingFallback(
  code: string,
  keyPoints: string[],
  maxPoints: number
): { score: number; feedback: string } {
  const trimmed = code.trim();
  
  if (!trimmed || trimmed.length < 50) {
    return { score: 0, feedback: 'No code submitted or code is too short.' };
  }

  // Check if it looks like actual code
  const hasCodeStructure = 
    trimmed.includes('function') || 
    trimmed.includes('=>') || 
    trimmed.includes('const ') || 
    trimmed.includes('let ') || 
    trimmed.includes('class ') ||
    trimmed.includes('if (') ||
    trimmed.includes('for (');
  
  if (!hasCodeStructure) {
    return { score: 0, feedback: 'No valid code structure detected. Please write actual code with functions/logic.' };
  }

  const lowerCode = trimmed.toLowerCase();
  let matchedPoints = 0;
  const matchedTerms: string[] = [];

  for (const point of keyPoints) {
    if (lowerCode.includes(point.toLowerCase())) {
      matchedPoints++;
      matchedTerms.push(point);
    }
  }

  const keyPointRatio = keyPoints.length > 0 ? matchedPoints / keyPoints.length : 0;

  // Structure bonus only if there are keyword matches
  let structureBonus = 0;
  if (matchedPoints > 0) {
    if (trimmed.includes('function') || trimmed.includes('=>')) structureBonus += 0.08;
    if (trimmed.includes('return')) structureBonus += 0.08;
    if (trimmed.includes('//') || trimmed.includes('/*')) structureBonus += 0.04;
  }

  // Cap at 70% for fallback evaluation
  const score = maxPoints * Math.min(keyPointRatio * 0.7 + structureBonus, 0.7);

  let feedback = '';
  if (matchedPoints === 0) {
    feedback = 'Code does not implement required functionality. Expected: ' + keyPoints.slice(0, 4).join(', ');
  } else if (score >= maxPoints * 0.5) {
    feedback = 'Good implementation using: ' + matchedTerms.slice(0, 3).join(', ') + '.';
  } else if (score >= maxPoints * 0.3) {
    feedback = 'Partial implementation. Found: ' + matchedTerms.join(', ') + '. Missing key patterns.';
  } else {
    feedback = 'Basic attempt. Focus on implementing: ' + keyPoints.slice(0, 4).join(', ');
  }

  return { score: Math.round(score * 10) / 10, feedback };
}

function getGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C+';
  if (percentage >= 40) return 'C';
  return 'D';
}

