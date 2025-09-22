'use client';

import { useState } from 'react';
import {
  AlertCircle,
  FlaskConical,
  Loader2,
  Mail,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import type { AnalyzeMessageOutput } from '@/ai/flows/analyze-message-for-scam';
import { analyzeMessageForScam } from '@/ai/flows/analyze-message-for-scam';
import { MOCK_MESSAGES } from '@/lib/mock-scams';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

function AnalysisResultDialog({
  result,
  isLoading,
}: {
  result: AnalyzeMessageOutput | null;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!result) return null;

  const trustScore = (1 - result.scamProbability) * 100;

  return (
    <div className="space-y-4 p-4">
      <div>
        <div className="mb-2 flex justify-between font-medium">
          <span>Trust Score</span>
          <span
            className={
              trustScore > 70
                ? 'text-green-600'
                : trustScore > 40
                ? 'text-yellow-600'
                : 'text-red-600'
            }
          >{`${Math.round(trustScore)}%`}</span>
        </div>
        <Progress
          value={trustScore}
          className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:via-yellow-500 [&>div]:to-green-500"
        />
      </div>
      <Alert variant={result.isScam ? 'destructive' : 'default'}>
        {result.isScam ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <ShieldCheck className="h-4 w-4" />
        )}
        <AlertTitle>
          {result.isScam
            ? `Potential Scam Detected: ${result.scamCategory || 'Uncategorized'}`
            : 'Message Appears to be Safe'}
        </AlertTitle>
        <AlertDescription>{result.explanation}</AlertDescription>
      </Alert>
    </div>
  );
}

export default function ScamSimulationPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeMessageOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const { toast } = useToast();

  const handleAnalyze = async (message: (typeof MOCK_MESSAGES)[0]) => {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeMessageForScam({
        messageContent: message.content,
        sourceApp: message.source,
        sender: message.sender,
      });
      setAnalysisResult(result);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the message. Please try again.',
      });
      setActiveDialog(null); // Close dialog on error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Scam Simulation"
        description="Test your scam detection skills with these mock messages. Click 'Analyze' to see if you were right."
      />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {MOCK_MESSAGES.map((message) => (
          <Card key={message.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{message.title}</CardTitle>
                <Badge variant={message.isScam ? 'destructive' : 'secondary'}>
                  {message.isScam ? 'Potential Scam' : 'Legitimate'}
                </Badge>
              </div>
              <CardDescription className="flex items-center gap-2 pt-2">
                {message.source === 'email' ? (
                  <Mail className="h-4 w-4" />
                ) : (
                  <MessageSquare className="h-4 w-4" />
                )}
                From: {message.sender}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{message.content}</p>
            </CardContent>
            <CardFooter>
              <Dialog
                open={activeDialog === message.id}
                onOpenChange={(isOpen) => {
                  if (!isOpen) {
                    setActiveDialog(null);
                    setAnalysisResult(null);
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setActiveDialog(message.id);
                      handleAnalyze(message);
                    }}
                  >
                    <FlaskConical className="mr-2 h-4 w-4" />
                    Analyze
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Analysis Report for "{message.title}"</DialogTitle>
                  </DialogHeader>
                  <AnalysisResultDialog
                    result={analysisResult}
                    isLoading={isLoading}
                  />
                </DialogContent>
              </Dialog>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}
