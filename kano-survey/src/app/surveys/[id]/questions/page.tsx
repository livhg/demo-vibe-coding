'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';
import type { Survey, Question } from '@/db/schema';

export default function QuestionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState({
    featureName: '',
    functionalQuestion: '',
    dysfunctionalQuestion: '',
  });

  useEffect(() => {
    fetchSurvey();
    fetchQuestions();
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

  const fetchQuestions = async () => {
    try {
      const response = await fetch(`/api/surveys/${id}/questions`);
      const data = await response.json();
      setQuestions(data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.featureName || !formData.functionalQuestion || !formData.dysfunctionalQuestion) {
      return;
    }

    try {
      if (editingQuestion) {
        // 編輯現有問題
        await fetch(`/api/questions/${editingQuestion.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            order: editingQuestion.order,
          }),
        });
      } else {
        // 新增問題
        await fetch(`/api/surveys/${id}/questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...formData,
            order: questions.length,
          }),
        });
      }

      setIsAddDialogOpen(false);
      setEditingQuestion(null);
      setFormData({
        featureName: '',
        functionalQuestion: '',
        dysfunctionalQuestion: '',
      });
      fetchQuestions();
    } catch (error) {
      console.error('Error saving question:', error);
    }
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setFormData({
      featureName: question.featureName,
      functionalQuestion: question.functionalQuestion,
      dysfunctionalQuestion: question.dysfunctionalQuestion,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = async (questionId: number) => {
    if (!confirm('確定要刪除此問題嗎？')) return;

    try {
      await fetch(`/api/questions/${questionId}`, { method: 'DELETE' });
      fetchQuestions();
    } catch (error) {
      console.error('Error deleting question:', error);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsAddDialogOpen(open);
    if (!open) {
      setEditingQuestion(null);
      setFormData({
        featureName: '',
        functionalQuestion: '',
        dysfunctionalQuestion: '',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回首頁
          </Button>
        </Link>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {survey?.title || '問卷'}
            </h1>
            <p className="text-gray-600">管理問卷問題</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新增問題
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingQuestion ? '編輯問題' : '新增問題'}
                </DialogTitle>
                <DialogDescription>
                  為每個功能特性設定功能性與非功能性問題
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="featureName">功能特性名稱</Label>
                  <Input
                    id="featureName"
                    value={formData.featureName}
                    onChange={(e) =>
                      setFormData({ ...formData, featureName: e.target.value })
                    }
                    placeholder="例如：夜間模式"
                  />
                </div>
                <div>
                  <Label htmlFor="functionalQuestion">
                    功能性問題（如果有這個功能）
                  </Label>
                  <Textarea
                    id="functionalQuestion"
                    value={formData.functionalQuestion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        functionalQuestion: e.target.value,
                      })
                    }
                    placeholder="如果我們的產品有夜間模式，您會覺得如何？"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="dysfunctionalQuestion">
                    非功能性問題（如果沒有這個功能）
                  </Label>
                  <Textarea
                    id="dysfunctionalQuestion"
                    value={formData.dysfunctionalQuestion}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        dysfunctionalQuestion: e.target.value,
                      })
                    }
                    placeholder="如果我們的產品沒有夜間模式，您會覺得如何？"
                    rows={3}
                  />
                </div>
                <Button onClick={handleSubmit} className="w-full">
                  {editingQuestion ? '儲存變更' : '新增問題'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {questions.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-gray-500 mb-4">還沒有任何問題</p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                新增第一個問題
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <Card key={question.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {index + 1}. {question.featureName}
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(question)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(question.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      功能性問題：
                    </p>
                    <p className="text-sm text-gray-600">
                      {question.functionalQuestion}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      非功能性問題：
                    </p>
                    <p className="text-sm text-gray-600">
                      {question.dysfunctionalQuestion}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
