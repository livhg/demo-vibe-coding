// Kano 答案選項
export const KANO_ANSWERS = {
  like: '我喜歡',
  expect: '理應如此',
  neutral: '無所謂',
  tolerate: '可以忍受',
  dislike: '我不喜歡',
} as const;

export type KanoAnswer = keyof typeof KANO_ANSWERS;

// Kano 分類
export const KANO_CATEGORIES = {
  M: 'Must-be (基本需求)',
  O: 'One-dimensional (期望需求)',
  A: 'Attractive (魅力需求)',
  I: 'Indifferent (無差異需求)',
  R: 'Reverse (反向需求)',
  Q: 'Questionable (有疑問的結果)',
} as const;

export type KanoCategory = keyof typeof KANO_CATEGORIES;

// Kano 評估矩陣
const KANO_MATRIX: Record<KanoAnswer, Record<KanoAnswer, KanoCategory>> = {
  like: {
    like: 'Q',
    expect: 'A',
    neutral: 'A',
    tolerate: 'A',
    dislike: 'O',
  },
  expect: {
    like: 'R',
    expect: 'I',
    neutral: 'I',
    tolerate: 'I',
    dislike: 'M',
  },
  neutral: {
    like: 'R',
    expect: 'I',
    neutral: 'I',
    tolerate: 'I',
    dislike: 'M',
  },
  tolerate: {
    like: 'R',
    expect: 'I',
    neutral: 'I',
    tolerate: 'I',
    dislike: 'M',
  },
  dislike: {
    like: 'R',
    expect: 'R',
    neutral: 'R',
    tolerate: 'R',
    dislike: 'Q',
  },
};

/**
 * 根據功能性和非功能性答案計算 Kano 分類
 */
export function calculateKanoCategory(
  functionalAnswer: KanoAnswer,
  dysfunctionalAnswer: KanoAnswer
): KanoCategory {
  return KANO_MATRIX[functionalAnswer][dysfunctionalAnswer];
}

/**
 * 計算 Better 係數（滿意係數）
 * Better = (A + O) / (A + O + M + I)
 */
export function calculateBetterCoefficient(counts: Record<KanoCategory, number>): number {
  const { A, O, M, I } = counts;
  const total = A + O + M + I;
  return total > 0 ? (A + O) / total : 0;
}

/**
 * 計算 Worse 係數（不滿意係數）
 * Worse = -1 * (O + M) / (A + O + M + I)
 */
export function calculateWorseCoefficient(counts: Record<KanoCategory, number>): number {
  const { A, O, M, I } = counts;
  const total = A + O + M + I;
  return total > 0 ? -1 * (O + M) / total : 0;
}
