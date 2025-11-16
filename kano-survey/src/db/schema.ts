import { pgTable, text, integer, serial, timestamp } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// 問卷表
export const surveys = pgTable('surveys', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status', { enum: ['draft', 'active', 'closed'] }).notNull().default('draft'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// 問題表
export const questions = pgTable('questions', {
  id: serial('id').primaryKey(),
  surveyId: integer('survey_id').notNull().references(() => surveys.id, { onDelete: 'cascade' }),
  featureName: text('feature_name').notNull(),
  functionalQuestion: text('functional_question').notNull(),
  dysfunctionalQuestion: text('dysfunctional_question').notNull(),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// 回答表（每個填答者一筆）
export const responses = pgTable('responses', {
  id: serial('id').primaryKey(),
  surveyId: integer('survey_id').notNull().references(() => surveys.id, { onDelete: 'cascade' }),
  respondentId: text('respondent_id').notNull(), // UUID
  createdAt: timestamp('created_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
});

// 答案表（每個問題的答案）
export const answers = pgTable('answers', {
  id: serial('id').primaryKey(),
  responseId: integer('response_id').notNull().references(() => responses.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  functionalAnswer: text('functional_answer', {
    enum: ['like', 'expect', 'neutral', 'tolerate', 'dislike']
  }).notNull(),
  dysfunctionalAnswer: text('dysfunctional_answer', {
    enum: ['like', 'expect', 'neutral', 'tolerate', 'dislike']
  }).notNull(),
  kanoCategory: text('kano_category', {
    enum: ['M', 'O', 'A', 'I', 'R', 'Q']
  }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// TypeScript 類型導出
export type Survey = typeof surveys.$inferSelect;
export type NewSurvey = typeof surveys.$inferInsert;

export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;

export type Response = typeof responses.$inferSelect;
export type NewResponse = typeof responses.$inferInsert;

export type Answer = typeof answers.$inferSelect;
export type NewAnswer = typeof answers.$inferInsert;
