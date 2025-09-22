'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  AlertCircle,
  CheckCircle,
  Shield,
  ThumbsDown,
} from 'lucide-react';
import { useState, useEffect } from 'react';

function ScoreGauge({ score }: { score: number }) {
  const scoreColor =
    score > 80
      ? 'text-green-500'
      : score > 50
        ? 'text-yellow-500'
        : 'text-red-500';
  const scoreBg =
    score > 80
      ? '[&>div]:bg-green-500'
      : score > 50
        ? '[&>div]:bg-yellow-500'
        : '[&>div]:bg-red-500';

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`relative flex h-48 w-48 items-center justify-center rounded-full bg-muted ${scoreColor}`}
      >
        <div className="text-5xl font-bold">{score}</div>
        <div className="absolute bottom-6 text-sm font-medium">
          Trust Score
        </div>
      </div>
      <Progress value={score} className={`h-3 w-full max-w-sm ${scoreBg}`} />
      <p className="text-center text-muted-foreground">
        Your score reflects your interaction with potentially malicious content.
      </p>
    </div>
  );
}

export default function TrustScorePage() {
  const [trustScore, setTrustScore] = useState(0);

  // Simulate fetching a trust score
  useEffect(() => {
    // In a real app, you'd calculate this based on user actions.
    setTrustScore(78);
  }, []);

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="User Trust Score"
        description="Understand your digital safety habits and how to improve them."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>Your Trust Score</CardTitle>
            <CardDescription>
              This score is calculated based on your interactions with flagged content.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScoreGauge score={trustScore} />
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-green-500" />
                  <span className="font-medium">Scams Avoided</span>
                </div>
                <span className="font-bold">42</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-yellow-500" />
                  <span className="font-medium">Risky Interactions</span>
                </div>
                <span className="font-bold">5</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ThumbsDown className="h-6 w-6 text-red-500" />
                  <span className="font-medium">Confirmed Scams Clicked</span>
                </div>
                <span className="font-bold">1</span>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>How to Improve</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 flex-shrink-0 text-primary" />
                <p>Always verify links before clicking, especially in unsolicited messages.</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 flex-shrink-0 text-primary" />
                <p>Use the QR Code Scanner for any unknown QR codes you encounter.</p>
              </div>
               <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 flex-shrink-0 text-primary" />
                <p>Be cautious of messages that create a sense of urgency or demand immediate action.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
