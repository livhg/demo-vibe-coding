import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { surveys } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET /api/surveys/[id] - 獲取單個問卷
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const survey = await db.select().from(surveys).where(eq(surveys.id, parseInt(id)));

    if (survey.length === 0) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    return NextResponse.json(survey[0]);
  } catch (error) {
    console.error('Error fetching survey:', error);
    return NextResponse.json({ error: 'Failed to fetch survey' }, { status: 500 });
  }
}

// PATCH /api/surveys/[id] - 更新問卷
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description, status } = body;

    const updatedSurvey = await db
      .update(surveys)
      .set({
        title,
        description,
        status,
        updatedAt: new Date(),
      })
      .where(eq(surveys.id, parseInt(id)))
      .returning();

    if (updatedSurvey.length === 0) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    return NextResponse.json(updatedSurvey[0]);
  } catch (error) {
    console.error('Error updating survey:', error);
    return NextResponse.json({ error: 'Failed to update survey' }, { status: 500 });
  }
}

// DELETE /api/surveys/[id] - 刪除問卷
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.delete(surveys).where(eq(surveys.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting survey:', error);
    return NextResponse.json({ error: 'Failed to delete survey' }, { status: 500 });
  }
}
