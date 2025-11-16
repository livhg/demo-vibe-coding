'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Survey } from '@/db/schema';
import { Plus, Edit, Trash2, FileQuestion, BarChart3 } from 'lucide-react';

export default function Home() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newSurvey, setNewSurvey] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const response = await fetch('/api/surveys');
      const data = await response.json();
      setSurveys(data);
    } catch (error) {
      console.error('Error fetching surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const createSurvey = async () => {
    if (!newSurvey.title) return;

    try {
      const response = await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSurvey),
      });

      if (response.ok) {
        setIsCreateDialogOpen(false);
        setNewSurvey({ title: '', description: '' });
        fetchSurveys();
      }
    } catch (error) {
      console.error('Error creating survey:', error);
    }
  };

  const deleteSurvey = async (id: number) => {
    if (!confirm('確定要刪除此問卷嗎？')) return;

    try {
      await fetch(`/api/surveys/${id}`, { method: 'DELETE' });
      fetchSurveys();
    } catch (error) {
      console.error('Error deleting survey:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      draft: 'secondary',
      active: 'default',
      closed: 'outline',
    };
    const labels: Record<string, string> = {
      draft: '草稿',
      active: '進行中',
      closed: '已結束',
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Kano Survey</h1>
            <p className="text-gray-600">管理您的 Kano 模型問卷調查</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="mr-2 h-5 w-5" />
                創建新問卷
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>創建新問卷</DialogTitle>
                <DialogDescription>填寫問卷的基本資訊</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label htmlFor="title">標題</Label>
                  <Input
                    id="title"
                    value={newSurvey.title}
                    onChange={(e) =>
                      setNewSurvey({ ...newSurvey, title: e.target.value })
                    }
                    placeholder="例如：產品功能需求調查"
                  />
                </div>
                <div>
                  <Label htmlFor="description">描述（選填）</Label>
                  <Textarea
                    id="description"
                    value={newSurvey.description}
                    onChange={(e) =>
                      setNewSurvey({ ...newSurvey, description: e.target.value })
                    }
                    placeholder="問卷的詳細說明..."
                    rows={4}
                  />
                </div>
                <Button onClick={createSurvey} className="w-full">
                  創建問卷
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">載入中...</div>
        ) : surveys.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-gray-500 mb-4">還沒有任何問卷</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                創建第一個問卷
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {surveys.map((survey) => (
              <Card key={survey.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-xl">{survey.title}</CardTitle>
                    {getStatusBadge(survey.status)}
                  </div>
                  <CardDescription className="line-clamp-2">
                    {survey.description || '無描述'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/surveys/${survey.id}/questions`}>
                      <Button variant="outline" size="sm">
                        <FileQuestion className="mr-2 h-4 w-4" />
                        管理問題
                      </Button>
                    </Link>
                    <Link href={`/surveys/${survey.id}/results`}>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        查看結果
                      </Button>
                    </Link>
                    <Link href={`/surveys/${survey.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="mr-2 h-4 w-4" />
                        編輯
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteSurvey(survey.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      刪除
                    </Button>
                  </div>
                  {survey.status === 'active' && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm text-gray-600 mb-2">公開填答連結：</p>
                      <code className="text-xs bg-gray-100 p-2 rounded block truncate">
                        {typeof window !== 'undefined' && `${window.location.origin}/s/${survey.id}`}
                      </code>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
