import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { questions } from '@/db/schema';
import { eq, asc } from 'drizzle-orm';

// GET /api/surveys/[id]/questions - 獲取問卷的所有問題
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const allQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.surveyId, parseInt(id)))
      .orderBy(asc(questions.order));

    return NextResponse.json(allQuestions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
  }
}

// POST /api/surveys/[id]/questions - 為問卷添加新問題
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { featureName, functionalQuestion, dysfunctionalQuestion, order = 0 } = body;

    if (!featureName || !functionalQuestion || !dysfunctionalQuestion) {
      return NextResponse.json(
        { error: 'All question fields are required' },
        { status: 400 }
      );
    }

    const newQuestion = await db.insert(questions).values({
      surveyId: parseInt(id),
      featureName,
      functionalQuestion,
      dysfunctionalQuestion,
      order,
    }).returning();

    return NextResponse.json(newQuestion[0], { status: 201 });
  } catch (error) {
    console.error('Error creating question:', error);
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 });
  }
}
