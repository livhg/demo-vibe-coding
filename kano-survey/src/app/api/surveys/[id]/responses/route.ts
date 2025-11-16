import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { responses, answers } from '@/db/schema';
import { calculateKanoCategory } from '@/lib/kano';
import type { KanoAnswer } from '@/lib/kano';

// POST /api/surveys/[id]/responses - 提交問卷回答
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { respondentId, answers: answerData } = body;

    if (!respondentId || !answerData || answerData.length === 0) {
      return NextResponse.json(
        { error: 'Respondent ID and answers are required' },
        { status: 400 }
      );
    }

    // 創建 response 記錄
    const newResponse = await db.insert(responses).values({
      surveyId: parseInt(id),
      respondentId,
      completedAt: new Date(),
    }).returning();

    const responseId = newResponse[0].id;

    // 批量插入答案
    const answerRecords = answerData.map((answer: {
      questionId: number;
      functionalAnswer: KanoAnswer;
      dysfunctionalAnswer: KanoAnswer;
    }) => {
      const kanoCategory = calculateKanoCategory(
        answer.functionalAnswer,
        answer.dysfunctionalAnswer
      );

      return {
        responseId,
        questionId: answer.questionId,
        functionalAnswer: answer.functionalAnswer,
        dysfunctionalAnswer: answer.dysfunctionalAnswer,
        kanoCategory,
      };
    });

    await db.insert(answers).values(answerRecords);

    return NextResponse.json({ success: true, responseId }, { status: 201 });
  } catch (error) {
    console.error('Error creating response:', error);
    return NextResponse.json({ error: 'Failed to create response' }, { status: 500 });
  }
}
