'use client';

import { useState, useMemo } from 'react';
import { Shield, AlertCircle, CheckCircle2, Search, Info } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export default function TrustScorePage() {
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);

  const calculateTrustScore = (text: string) => {
    const suspiciousWords = ['urgent', 'otp', 'verify', 'click now', 'limited offer', 'jackpot', 'prize', 'winner'];
    const lowerText = text.toLowerCase();
    let penalty = 0;
    const foundWords = suspiciousWords.filter(word => lowerText.includes(word));
    
    penalty += foundWords.length * 20;
    if (foundWords.length > 3) penalty += 20;
    if (lowerText.includes('http')) penalty += 15;

    const score = Math.max(0, 100 - penalty);
    
    let risk = 'Safe';
    if (score < 40) risk = 'High Risk';
    else if (score < 80) risk = 'Suspicious';

    return {
      score,
      risk,
      foundWords,
      breakdown: {
        language: Math.max(0, 50 - foundWords.length * 10),
        safety: lowerText.includes('http') ? 20 : 50,
      }
    };
  };

  const handleAnalyze = () => {
    if (!message.trim()) return;
    setAnalysis(calculateTrustScore(message));
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader 
        title="Trust Score Engine" 
        description="Paste a message or URL to calculate its safety score using HawkEye AI." 
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle>Message Analysis</CardTitle>
            <CardDescription>Input the suspicious message below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              placeholder="e.g., URGENT: Your account will be locked. Click now to verify your OTP: http://scam.link" 
              className="min-h-[200px] border-primary/20 focus:border-primary"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button className="w-full bg-primary" onClick={handleAnalyze}>
              <Search className="mr-2 h-4 w-4" /> Run AI Assessment
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle>Safety Report</CardTitle>
            <CardDescription>Comprehensive risk breakdown based on semantic analysis.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            {analysis ? (
              <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex flex-col items-center gap-4">
                  <div className={`relative flex h-32 w-32 items-center justify-center rounded-full border-4 ${analysis.risk === 'High Risk' ? 'border-destructive' : analysis.risk === 'Suspicious' ? 'border-orange-500' : 'border-accent'}`}>
                    <span className="text-4xl font-bold">{analysis.score}</span>
                    <Badge className="absolute -bottom-2" variant={analysis.risk === 'High Risk' ? 'destructive' : analysis.risk === 'Suspicious' ? 'default' : 'secondary'}>
                      {analysis.risk}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {analysis.risk === 'Safe' ? 'This message appears legitimate.' : 'Warning: High probability of scam behavior detected.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Linguistic Integrity</span>
                      <span>{analysis.breakdown.language}%</span>
                    </div>
                    <Progress value={analysis.breakdown.language * 2} className="h-1" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Link Security</span>
                      <span>{analysis.breakdown.safety}%</span>
                    </div>
                    <Progress value={analysis.breakdown.safety * 2} className="h-1" />
                  </div>
                </div>

                {analysis.foundWords.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-primary">Flagged Keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.foundWords.map((word: string) => (
                        <Badge key={word} variant="outline" className="border-destructive/30 text-destructive">{word}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <Shield className="mx-auto h-16 w-16 text-muted-foreground opacity-20" />
                <p className="text-muted-foreground italic">Awaiting input for analysis...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}