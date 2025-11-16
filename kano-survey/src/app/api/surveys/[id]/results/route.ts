import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { questions, answers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { calculateBetterCoefficient, calculateWorseCoefficient } from '@/lib/kano';
import type { KanoCategory } from '@/lib/kano';

// GET /api/surveys/[id]/results - 獲取分析結果
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 獲取所有問題
    const allQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.surveyId, parseInt(id)));

    // 對每個問題統計 Kano 分類
    const results = await Promise.all(
      allQuestions.map(async (question) => {
        const questionAnswers = await db
          .select()
          .from(answers)
          .where(eq(answers.questionId, question.id));

        // 統計各分類數量
        const categoryCounts: Record<KanoCategory, number> = {
          M: 0,
          O: 0,
          A: 0,
          I: 0,
          R: 0,
          Q: 0,
        };

        questionAnswers.forEach((answer) => {
          if (answer.kanoCategory) {
            categoryCounts[answer.kanoCategory as KanoCategory]++;
          }
        });

        // 找出最多的分類（主要分類）
        let primaryCategory: KanoCategory = 'I';
        let maxCount = 0;
        (Object.keys(categoryCounts) as KanoCategory[]).forEach((category) => {
          if (categoryCounts[category] > maxCount) {
            maxCount = categoryCounts[category];
            primaryCategory = category;
          }
        });

        // 計算 Better 和 Worse 係數
        const betterCoefficient = calculateBetterCoefficient(categoryCounts);
        const worseCoefficient = calculateWorseCoefficient(categoryCounts);

        return {
          question,
          categoryCounts,
          primaryCategory,
          totalResponses: questionAnswers.length,
          betterCoefficient: Math.round(betterCoefficient * 100) / 100,
          worseCoefficient: Math.round(worseCoefficient * 100) / 100,
        };
      })
    );

    return NextResponse.json(results);
  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json({ error: 'Failed to fetch results' }, { status: 500 });
  }
}
