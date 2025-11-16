import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8 flex items-center justify-center">
      <Card className="max-w-md">
        <CardContent className="pt-12 pb-12 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-gray-900 mb-3">感謝您的回答！</h1>
          <p className="text-gray-600">
            您的寶貴意見已經成功提交，我們會仔細分析您的回饋。
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
