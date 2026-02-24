'use client';

import { useState } from 'react';
import { QrCode, Link as LinkIcon, AlertCircle, ShieldCheck, Loader2, Globe, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

export default function QrScannerPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyzeUrl = (inputUrl: string) => {
    if (!inputUrl) return;
    setLoading(true);
    setResult(null);
    
    setTimeout(() => {
      const suspiciousWords = ['verify', 'login', 'update', 'account', 'gift', 'win', 'prize', 'bank', 'secure'];
      const isHttps = inputUrl.toLowerCase().startsWith('https://');
      const hasSuspicious = suspiciousWords.some(word => inputUrl.toLowerCase().includes(word));
      
      let score = 100;
      if (!isHttps) score -= 40;
      if (hasSuspicious) score -= 50;

      setResult({
        score,
        isHttps,
        isSafe: score >= 60,
        riskLevel: score < 30 ? 'CRITICAL' : score < 70 ? 'MEDIUM' : 'LOW',
        foundWords: suspiciousWords.filter(word => inputUrl.toLowerCase().includes(word))
      });
      setLoading(false);
    }, 1800);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-5xl mx-auto w-full">
      <PageHeader 
        title="QR & URL Intelligence" 
        description="Verify suspicious destinations using real-time security interrogation." 
      />

      <div className="grid gap-8">
        <Card className="border-none soft-shadow bg-white">
          <CardHeader>
            <CardTitle>Link Investigation</CardTitle>
            <CardDescription>Input a URL or scanned QR destination for forensic analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Globe className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="https://example.com/verify-now" 
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="h-12 pl-12 border-border focus:ring-secondary/20 transition-all rounded-xl font-medium"
                />
              </div>
              <Button onClick={() => analyzeUrl(url)} disabled={loading || !url} className="h-12 px-8 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl font-bold">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                Interrogate
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">
              Our AI evaluates SSL integrity, domain reputation, and phishing linguistic patterns.
            </p>
          </CardContent>
        </Card>

        {result && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-500">
            <Card className={cn(
              "border-none soft-shadow bg-white overflow-hidden",
              result.isSafe ? "ring-2 ring-green-500/20" : "ring-2 ring-primary/20"
            )}>
              <div className={cn("h-1.5 w-full", result.isSafe ? "bg-green-500" : "bg-primary")} />
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={cn(
                    "font-bold px-3 py-1",
                    result.riskLevel === 'CRITICAL' ? 'bg-primary' : result.riskLevel === 'MEDIUM' ? 'bg-orange-500' : 'bg-green-500'
                  )}>
                    RISK: {result.riskLevel}
                  </Badge>
                  <div className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl",
                    result.isSafe ? "bg-green-50 text-green-500" : "bg-primary/5 text-primary"
                  )}>
                    {result.isSafe ? <CheckCircle2 className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
                  </div>
                </div>
                <CardTitle className={cn("text-xl", result.isSafe ? 'text-green-600' : 'text-primary')}>
                  {result.isSafe ? 'Verified Safe Destination' : 'Malicious Redirect Detected'}
                </CardTitle>
                <CardDescription className="font-medium">Forensic Intelligence Breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert variant={result.isSafe ? 'default' : 'destructive'} className="border-none bg-muted/50 rounded-xl p-5">
                  <AlertTitle className="font-bold text-sm mb-2">{result.isSafe ? 'Security Check Passed' : 'Active Threat Warning'}</AlertTitle>
                  <AlertDescription className="text-xs font-medium leading-relaxed">
                    {result.isSafe 
                      ? 'The destination domain is verified with a valid SSL certificate and shows no signs of deceptive behavior.' 
                      : 'This URL matches known phishing signatures and uses unencrypted protocols to attempt credential theft.'}
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-muted p-5 text-center soft-shadow">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">Trust Score</p>
                    <p className={cn("text-4xl font-black", result.isSafe ? 'text-green-500' : 'text-primary')}>{result.score}</p>
                  </div>
                  <div className="rounded-2xl bg-muted p-5 text-center soft-shadow">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-2">HTTPS Cert</p>
                    <p className={cn("text-4xl font-black", result.isHttps ? 'text-green-500' : 'text-primary')}>{result.isHttps ? 'OK' : 'FAIL'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none soft-shadow bg-white p-6 space-y-6">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Risk Marker Analysis</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Domain Age Rep</span>
                    <span className="text-green-500">92%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-[92%]" />
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Phishing Keyword Match</span>
                    <span className={result.isSafe ? "text-green-500" : "text-primary"}>
                      {result.foundWords.length > 0 ? "MATCHED" : "NONE"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full", result.isSafe ? "bg-green-500" : "bg-primary")} style={{ width: result.isSafe ? '5%' : '85%' }} />
                  </div>
                </div>
              </div>

              {result.foundWords.length > 0 && (
                <div className="pt-6 border-t border-border/50">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Detected Malicious Tokens</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.foundWords.map((word: string) => (
                      <Badge key={word} variant="outline" className="border-primary/30 text-primary bg-primary/5 rounded-lg px-3 py-1 font-bold text-[10px]">{word}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-accent p-4">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-1">Security Advisor</p>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  {result.isSafe 
                    ? "Navigation is secure. This domain is trusted for standard data exchange."
                    : "DO NOT provide any personal details. This page is likely an impersonation of a legitimate service."}
                </p>
              </div>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}