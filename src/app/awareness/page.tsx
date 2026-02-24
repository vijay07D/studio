'use client';

import { useState } from 'react';
import { Brain, ShieldCheck, XCircle, ChevronRight, HelpCircle, CheckCircle2, ShieldAlert, Award } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const EXAMPLES = [
  {
    id: 1,
    title: 'Bank Verification SMS',
    content: 'ALERT: Unusual activity on your Chase account. Verify identity here to avoid block: https://chase-security-check.xyz',
    isScam: true,
    explanation: 'Legitimate banks will never use non-standard domains like ".xyz" and will never ask you to click a link to verify identity via SMS.'
  },
  {
    id: 2,
    title: 'Internal Team Message',
    content: 'Hey Team! Remember we have the quarterly sync at 10 AM. The agenda is on the shared Drive folder. See you there!',
    isScam: false,
    explanation: 'This is a contextually relevant internal message with no suspicious urgency or external requests for credentials.'
  },
  {
    id: 3,
    title: 'Amazon Refund Offer',
    content: 'CONGRATS! You have an unclaimed refund of $240.23 from your last order. Click now to claim: https://amazon-refunds-global.net',
    isScam: true,
    explanation: 'Amazon handles refunds directly through their portal. External links offering "congrats" for refunds are classic phishing tactics.'
  }
];

export default function AwarenessPage() {
  const { toast } = useToast();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const example = EXAMPLES[currentIdx];

  const handleGuess = (guess: boolean) => {
    const correct = guess === example.isScam;
    if (correct) {
      setScore(score + 1);
      toast({ variant: 'success', title: 'Pattern Recognized', description: 'Excellent job identifying the markers.' });
    } else {
      toast({ variant: 'destructive', title: 'Missed Indicator', description: 'Look closer at the URL and urgency tokens.' });
    }
    setShowResult(true);
  };

  const nextQuestion = () => {
    if (currentIdx < EXAMPLES.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setShowResult(false);
    } else {
      toast({ title: 'Training Cycle Complete', description: `You achieved an accuracy of ${Math.round((score/EXAMPLES.length)*100)}%.` });
      setCurrentIdx(0);
      setScore(0);
      setShowResult(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-4xl mx-auto w-full">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Awareness Training" 
          description="Sharpen your human firewall by identifying real-world scam markers." 
        />
        <div className="text-right bg-white p-4 rounded-2xl soft-shadow border border-border/50">
          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Accuracy</p>
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-secondary" />
            <p className="text-2xl font-black text-secondary">{score}/{EXAMPLES.length}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full">
        <Card className="border-none soft-shadow bg-white overflow-hidden rounded-3xl">
          <CardHeader className="bg-muted/30 border-b border-border/50 pb-8 pt-10 px-10">
            <div className="flex items-center justify-between mb-4">
              <Badge variant="outline" className="border-secondary/20 text-secondary bg-secondary/5 font-bold rounded-lg px-3">Case ID #00{currentIdx + 1}</Badge>
              <Brain className="h-6 w-6 text-secondary" />
            </div>
            <CardTitle className="text-2xl font-black">{example.title}</CardTitle>
            <CardDescription className="text-sm font-medium">Evaluate the following communication for malicious intent.</CardDescription>
          </CardHeader>
          <CardContent className="p-10 space-y-10">
            <div className="rounded-2xl border-2 border-dashed border-muted bg-accent/30 p-10 text-center italic text-lg font-medium leading-relaxed text-foreground/80 relative">
               <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 border border-border rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground">Intercepted Content</div>
              "{example.content}"
            </div>

            {!showResult ? (
              <div className="grid grid-cols-2 gap-6">
                <Button variant="outline" className="h-20 text-lg hover:bg-green-50 hover:text-green-600 hover:border-green-200 border-border transition-all rounded-2xl font-black shadow-sm group" onClick={() => handleGuess(false)}>
                  <CheckCircle2 className="mr-3 h-6 w-6 text-green-500 transition-transform group-hover:scale-110" /> VERIFIED SAFE
                </Button>
                <Button variant="outline" className="h-20 text-lg hover:bg-primary/5 hover:text-primary hover:border-primary/20 border-border transition-all rounded-2xl font-black shadow-sm group" onClick={() => handleGuess(true)}>
                  <ShieldAlert className="mr-3 h-6 w-6 text-primary transition-transform group-hover:scale-110" /> MALICIOUS SCAM
                </Button>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className={cn(
                  "rounded-2xl p-8 border",
                  example.isScam ? 'bg-primary/5 border-primary/20' : 'bg-green-50 border-green-200'
                )}>
                  <div className="flex items-center gap-3 mb-4">
                    {example.isScam ? <XCircle className="h-6 w-6 text-primary" /> : <CheckCircle2 className="h-6 w-6 text-green-600" />}
                    <h4 className={cn(
                      "font-black text-xl tracking-tight",
                      example.isScam ? 'text-primary' : 'text-green-600'
                    )}>
                      {example.isScam ? 'THREAT CONFIRMED' : 'CONTENT VERIFIED'}
                    </h4>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">{example.explanation}</p>
                </div>
                <Button className="w-full h-14 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-2xl font-black text-lg" onClick={nextQuestion}>
                  Next Challenge <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}