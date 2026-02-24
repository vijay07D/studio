'use client';

import { useState } from 'react';
import { Brain, ShieldCheck, XCircle, ChevronRight, HelpCircle } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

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
      toast({ variant: 'success', title: 'Correct!', description: 'Great eye for security details.' });
    } else {
      toast({ variant: 'destructive', title: 'Incorrect', description: 'Be careful! Look for the red flags.' });
    }
    setShowResult(true);
  };

  const nextQuestion = () => {
    if (currentIdx < EXAMPLES.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setShowResult(false);
    } else {
      toast({ title: 'Training Complete!', description: `You identified ${score}/${EXAMPLES.length} threats correctly.` });
      setCurrentIdx(0);
      setScore(0);
      setShowResult(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Security Awareness Training" 
          description="Sharpen your scam detection skills with real-world intelligence scenarios." 
        />
        <div className="text-right">
          <p className="text-xs text-muted-foreground uppercase font-bold">Accuracy Score</p>
          <p className="text-2xl font-mono text-primary">{score}/{EXAMPLES.length}</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl">
        <Card className="border-primary/20 bg-card/50 overflow-hidden">
          <CardHeader className="bg-primary/5 border-b border-primary/10">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Scenario {currentIdx + 1}</Badge>
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="mt-2">{example.title}</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="rounded-xl border-2 border-dashed border-primary/20 bg-muted/50 p-6 text-center italic text-lg leading-relaxed">
              "{example.content}"
            </div>

            {!showResult ? (
              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-16 text-lg hover:bg-accent/10 hover:text-accent border-accent/20" onClick={() => handleGuess(false)}>
                  <ShieldCheck className="mr-2 h-6 w-6 text-accent" /> SAFE
                </Button>
                <Button variant="outline" className="h-16 text-lg hover:bg-destructive/10 hover:text-destructive border-destructive/20" onClick={() => handleGuess(true)}>
                  <XCircle className="mr-2 h-6 w-6 text-destructive" /> SCAM
                </Button>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className={`rounded-lg p-4 ${example.isScam ? 'bg-destructive/10 border border-destructive/20' : 'bg-accent/10 border border-accent/20'}`}>
                  <h4 className={`font-bold text-lg mb-2 ${example.isScam ? 'text-destructive' : 'text-accent'}`}>
                    {example.isScam ? 'DETECTED: MALICIOUS SCAM' : 'VERIFIED: SAFE CONTENT'}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{example.explanation}</p>
                </div>
                <Button className="w-full bg-primary" onClick={nextQuestion}>
                  Next Scenario <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}