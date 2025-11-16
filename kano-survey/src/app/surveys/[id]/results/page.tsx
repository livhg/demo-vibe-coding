'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import { KANO_CATEGORIES } from '@/lib/kano';
import type { Survey, Question } from '@/db/schema';
import type { KanoCategory } from '@/lib/kano';

interface QuestionResult {
  question: Question;
  categoryCounts: Record<KanoCategory, number>;
  primaryCategory: KanoCategory;
  totalResponses: number;
  betterCoefficient: number;
  worseCoefficient: number;
}

export default function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSurvey();
    fetchResults();
  }, []);

  const fetchSurvey = async () => {
    try {
      const response = await fetch(`/api/surveys/${id}`);
      const data = await response.json();
      setSurvey(data);
    } catch (error) {
      console.error('Error fetching survey:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await fetch(`/api/surveys/${id}/results`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Error fetching results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category: KanoCategory): string => {
    const colors: Record<KanoCategory, string> = {
      M: 'bg-red-500',
      O: 'bg-blue-500',
      A: 'bg-green-500',
      I: 'bg-gray-400',
      R: 'bg-orange-500',
      Q: 'bg-purple-500',
    };
    return colors[category];
  };

  const getCategoryBadgeVariant = (
    category: KanoCategory
  ): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<
      KanoCategory,
      'default' | 'secondary' | 'destructive' | 'outline'
    > = {
      M: 'destructive',
      O: 'default',
      A: 'secondary',
      I: 'outline',
      R: 'outline',
      Q: 'outline',
    };
    return variants[category];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
        <div className="text-center py-12">載入中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回首頁
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {survey?.title || '問卷'} - 結果分析
          </h1>
          <p className="text-gray-600">
            總回答數：
            {results.length > 0 ? results[0].totalResponses : 0} 人
          </p>
        </div>

        {results.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-gray-500">尚無任何回答資料</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {results.map((result, index) => (
              <Card key={result.question.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      {index + 1}. {result.question.featureName}
                    </CardTitle>
                    <Badge variant={getCategoryBadgeVariant(result.primaryCategory)}>
                      主要分類：{result.primaryCategory} -{' '}
                      {KANO_CATEGORIES[result.primaryCategory]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Kano 分類分布 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                      Kano 分類分布
                    </h3>
                    <div className="space-y-2">
                      {(
                        Object.entries(result.categoryCounts) as [
                          KanoCategory,
                          number
                        ][]
                      ).map(([category, count]) => {
                        const percentage =
                          result.totalResponses > 0
                            ? (count / result.totalResponses) * 100
                            : 0;
                        return (
                          <div key={category}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">
                                {category} - {KANO_CATEGORIES[category]}
                              </span>
                              <span className="text-gray-900 font-medium">
                                {count} ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${getCategoryColor(
                                  category
                                )}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Better-Worse 係數 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">
                        Better 係數（滿意度）
                      </p>
                      <p className="text-2xl font-bold text-green-700">
                        {result.betterCoefficient.toFixed(2)}
                      </p>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{
                            width: `${Math.abs(result.betterCoefficient) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-1">
                        Worse 係數（不滿意度）
                      </p>
                      <p className="text-2xl font-bold text-red-700">
                        {result.worseCoefficient.toFixed(2)}
                      </p>
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-red-500"
                          style={{
                            width: `${Math.abs(result.worseCoefficient) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 問題內容 */}
                  <details className="text-sm">
                    <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
                      查看問題內容
                    </summary>
                    <div className="mt-3 space-y-2 pl-4 border-l-2 border-gray-200">
                      <p className="text-gray-700">
                        <span className="font-medium">功能性：</span>
                        {result.question.functionalQuestion}
                      </p>
                      <p className="text-gray-700">
                        <span className="font-medium">非功能性：</span>
                        {result.question.dysfunctionalQuestion}
                      </p>
                    </div>
                  </details>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Kano 分類說明 */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Kano 分類說明</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-semibold text-red-700">M - Must-be（基本需求）</p>
                <p className="text-gray-600">
                  必須具備的功能，沒有會非常不滿意
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-700">
                  O - One-dimensional（期望需求）
                </p>
                <p className="text-gray-600">越好越滿意的功能</p>
              </div>
              <div>
                <p className="font-semibold text-green-700">A - Attractive（魅力需求）</p>
                <p className="text-gray-600">
                  有了會很滿意，沒有也不會不滿意
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">
                  I - Indifferent（無差異需求）
                </p>
                <p className="text-gray-600">有沒有都無所謂</p>
              </div>
              <div>
                <p className="font-semibold text-orange-700">R - Reverse（反向需求）</p>
                <p className="text-gray-600">有了反而會不滿意</p>
              </div>
              <div>
                <p className="font-semibold text-purple-700">
                  Q - Questionable（有疑問的結果）
                </p>
                <p className="text-gray-600">答案可能有矛盾或需要進一步確認</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
