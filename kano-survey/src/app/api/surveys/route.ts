import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { surveys } from '@/db/schema';
import { desc } from 'drizzle-orm';

// GET /api/surveys - 獲取所有問卷
export async function GET() {
  try {
    const allSurveys = await db.select().from(surveys).orderBy(desc(surveys.createdAt));
    return NextResponse.json(allSurveys);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json({ error: 'Failed to fetch surveys' }, { status: 500 });
  }
}

// POST /api/surveys - 創建新問卷
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, status = 'draft' } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const newSurvey = await db.insert(surveys).values({
      title,
      description,
      status,
    }).returning();

    return NextResponse.json(newSurvey[0], { status: 201 });
  } catch (error) {
    console.error('Error creating survey:', error);
    return NextResponse.json({ error: 'Failed to create survey' }, { status: 500 });
  }
}
