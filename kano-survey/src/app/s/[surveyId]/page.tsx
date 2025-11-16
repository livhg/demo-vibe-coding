'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { KANO_ANSWERS } from '@/lib/kano';
import type { Survey, Question } from '@/db/schema';
import type { KanoAnswer } from '@/lib/kano';

export default function SurveyResponsePage({
  params,
}: {
  params: Promise<{ surveyId: string }>;
}) {
  const { surveyId } = use(params);
  const router = useRouter();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<
      number,
      { functionalAnswer: KanoAnswer | null; dysfunctionalAnswer: KanoAnswer | null }
    >
  >({});
  const [loading, setLoading] = useState(true);
  const [respondentId] = useState(() => crypto.randomUUID());

  useEffect(() => {
    fetchSurvey();
    fetchQuestions();
  }, []);

  const fetchSurvey = async () => {
    try {
      const response = await fetch(`/api/surveys/${surveyId}`);
      const data = await response.json();
      setSurvey(data);
    } catch (error) {
      console.error('Error fetching survey:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async () => {
    try {
      const response = await fetch(`/api/surveys/${surveyId}/questions`);
      const data = await response.json();
      setQuestions(data);
      // 初始化答案對象
      const initialAnswers: typeof answers = {};
      data.forEach((q: Question) => {
        initialAnswers[q.id] = {
          functionalAnswer: null,
          dysfunctionalAnswer: null,
        };
      });
      setAnswers(initialAnswers);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleAnswerChange = (
    questionId: number,
    type: 'functional' | 'dysfunctional',
    value: KanoAnswer
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        [type === 'functional' ? 'functionalAnswer' : 'dysfunctionalAnswer']:
          value,
      },
    }));
  };

  const canProceed = () => {
    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return false;
    const answer = answers[currentQuestion.id];
    return answer?.functionalAnswer && answer?.dysfunctionalAnswer;
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const answerData = questions.map((q) => ({
        questionId: q.id,
        functionalAnswer: answers[q.id].functionalAnswer!,
        dysfunctionalAnswer: answers[q.id].dysfunctionalAnswer!,
      }));

      const response = await fetch(`/api/surveys/${surveyId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          respondentId,
          answers: answerData,
        }),
      });

      if (response.ok) {
        router.push(`/s/${surveyId}/thank-you`);
      }
    } catch (error) {
      console.error('Error submitting response:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8 flex items-center justify-center">
        <p className="text-gray-600">載入中...</p>
      </div>
    );
  }

  if (!survey || survey.status !== 'active') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">此問卷目前無法填寫</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600">此問卷尚未設定任何問題</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {survey.title}
          </h1>
          {survey.description && (
            <p className="text-gray-600">{survey.description}</p>
          )}
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>
              問題 {currentQuestionIndex + 1} / {questions.length}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">
              {currentQuestion.featureName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* 功能性問題 */}
            <div>
              <p className="font-medium text-gray-900 mb-4">
                {currentQuestion.functionalQuestion}
              </p>
              <RadioGroup
                value={answers[currentQuestion.id]?.functionalAnswer || ''}
                onValueChange={(value) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    'functional',
                    value as KanoAnswer
                  )
                }
              >
                {(Object.entries(KANO_ANSWERS) as [KanoAnswer, string][]).map(
                  ([key, label]) => (
                    <div key={key} className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value={key} id={`f-${key}`} />
                      <Label htmlFor={`f-${key}`} className="cursor-pointer">
                        {label}
                      </Label>
                    </div>
                  )
                )}
              </RadioGroup>
            </div>

            {/* 非功能性問題 */}
            <div>
              <p className="font-medium text-gray-900 mb-4">
                {currentQuestion.dysfunctionalQuestion}
              </p>
              <RadioGroup
                value={answers[currentQuestion.id]?.dysfunctionalAnswer || ''}
                onValueChange={(value) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    'dysfunctional',
                    value as KanoAnswer
                  )
                }
              >
                {(Object.entries(KANO_ANSWERS) as [KanoAnswer, string][]).map(
                  ([key, label]) => (
                    <div key={key} className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value={key} id={`d-${key}`} />
                      <Label htmlFor={`d-${key}`} className="cursor-pointer">
                        {label}
                      </Label>
                    </div>
                  )
                )}
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            上一題
          </Button>
          {currentQuestionIndex === questions.length - 1 ? (
            <Button onClick={handleSubmit} disabled={!canProceed()}>
              提交問卷
            </Button>
          ) : (
            <Button onClick={handleNext} disabled={!canProceed()}>
              下一題
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
