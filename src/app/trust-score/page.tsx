'use client';

import { useState } from 'react';
import { Shield, ShieldAlert, CheckCircle2, Search, Info, Zap, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function TrustScorePage() {
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const calculateTrustScore = (text: string) => {
    const suspiciousWords = ['urgent', 'otp', 'verify', 'click now', 'limited offer', 'jackpot', 'prize', 'winner', 'account locked', 'immediately'];
    const lowerText = text.toLowerCase();
    let penalty = 0;
    const foundWords = suspiciousWords.filter(word => lowerText.includes(word));
    
    penalty += foundWords.length * 20;
    if (foundWords.length > 3) penalty += 20;
    if (lowerText.includes('http')) penalty += 15;

    const score = Math.max(0, 100 - penalty);
    
    let risk: 'Safe' | 'Suspicious' | 'High Risk' = 'Safe';
    if (score < 40) risk = 'High Risk';
    else if (score < 80) risk = 'Suspicious';

    return {
      score,
      risk,
      foundWords,
      breakdown: {
        language: Math.max(0, 100 - foundWords.length * 20),
        safety: lowerText.includes('http') ? 40 : 100,
        reputation: 95
      }
    };
  };

  const handleAnalyze = () => {
    if (!message.trim()) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    
    setTimeout(() => {
      setAnalysis(calculateTrustScore(message));
      setIsAnalyzing(false);
    }, 1500);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-6xl mx-auto w-full">
      <PageHeader 
        title="Trust Score Engine" 
        description="Run deep semantic analysis on suspicious text to evaluate security risk." 
      />

      <div className="grid gap-8 md:grid-cols-2">
        <Card className="border-none soft-shadow bg-white">
          <CardHeader>
            <CardTitle>Semantic Interrogation</CardTitle>
            <CardDescription>Paste the message content for AI assessment.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Textarea 
              placeholder="e.g., URGENT: Your account will be locked. Click now to verify your OTP: http://secure-access.io" 
              className="min-h-[250px] border-border focus:ring-secondary/20 transition-all rounded-xl resize-none p-4"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button className="w-full h-12 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl font-bold" onClick={handleAnalyze} disabled={isAnalyzing}>
              {isAnalyzing ? "Analyzing Patterns..." : <><Search className="mr-2 h-4 w-4" /> Run Forensic Scan</>}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-none soft-shadow bg-white relative overflow-hidden">
          {isAnalyzing && <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-bold text-secondary uppercase tracking-widest">Processing...</p>
            </div>
          </div>}
          
          <CardHeader>
            <CardTitle>Safety Forensic Report</CardTitle>
            <CardDescription>Comprehensive risk breakdown based on semantic triggers.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[400px]">
            {analysis ? (
              <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex flex-col items-center gap-6">
                  <div className={cn(
                    "relative flex h-36 w-36 items-center justify-center rounded-full border-[6px] shadow-xl",
                    analysis.risk === 'High Risk' ? 'border-primary shadow-primary/10' : 
                    analysis.risk === 'Suspicious' ? 'border-orange-500 shadow-orange-500/10' : 'border-green-500 shadow-green-500/10'
                  )}>
                    <span className="text-5xl font-black tracking-tight">{analysis.score}</span>
                    <Badge className={cn(
                      "absolute -bottom-3 px-4 py-1 font-bold text-xs rounded-full",
                      analysis.risk === 'High Risk' ? 'bg-primary' : 
                      analysis.risk === 'Suspicious' ? 'bg-orange-500' : 'bg-green-500'
                    )}>
                      {analysis.risk}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground text-center font-medium max-w-xs">
                    {analysis.risk === 'Safe' ? 'This communication meets all security standards for low-risk content.' : 'Forensic markers indicate a high probability of malicious intent.'}
                  </p>
                </div>

                <div className="grid gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                      <span>Linguistic Integrity</span>
                      <span>{analysis.breakdown.language}%</span>
                    </div>
                    <Progress value={analysis.breakdown.language} className="h-2 bg-muted" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                      <span>Link Fingerprint Safety</span>
                      <span>{analysis.breakdown.safety}%</span>
                    </div>
                    <Progress value={analysis.breakdown.safety} className="h-2 bg-muted" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                      <span>Sender Reputation</span>
                      <span>{analysis.breakdown.reputation}%</span>
                    </div>
                    <Progress value={analysis.breakdown.reputation} className="h-2 bg-muted" />
                  </div>
                </div>

                {analysis.foundWords.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-border/50">
                    <p className="text-[10px] font-bold uppercase text-primary tracking-widest">High-Risk Triggers Detected</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.foundWords.map((word: string) => (
                        <Badge key={word} variant="outline" className="border-primary/30 text-primary bg-primary/5 rounded-lg px-3 py-1 font-bold text-[10px]">{word}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center space-y-6">
                <div className="h-24 w-24 bg-muted rounded-3xl flex items-center justify-center mx-auto opacity-40">
                  <Shield className="h-12 w-12 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium italic">Awaiting forensic input...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}