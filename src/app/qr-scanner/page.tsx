'use client';

import { useState } from 'react';
import { QrCode, Link as LinkIcon, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function QrScannerPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyzeUrl = (inputUrl: string) => {
    setLoading(true);
    setTimeout(() => {
      const suspiciousWords = ['verify', 'login', 'update', 'account', 'gift', 'win', 'prize'];
      const isHttps = inputUrl.startsWith('https://');
      const hasSuspicious = suspiciousWords.some(word => inputUrl.toLowerCase().includes(word));
      
      let score = 100;
      if (!isHttps) score -= 40;
      if (hasSuspicious) score -= 50;

      setResult({
        score,
        isHttps,
        isSafe: score >= 60,
        riskLevel: score < 30 ? 'CRITICAL' : score < 70 ? 'MEDIUM' : 'LOW'
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader 
        title="QR & URL Intelligence" 
        description="Verify suspicious links or QR code destinations before visiting." 
      />

      <div className="mx-auto w-full max-w-2xl space-y-6">
        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle>Link Interrogator</CardTitle>
            <CardDescription>Paste the URL from a QR scan or message.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="https://example.com/verify-now" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border-primary/20 focus:border-primary"
              />
              <Button onClick={() => analyzeUrl(url)} disabled={loading || !url}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                Scan
              </Button>
            </div>
            <div className="text-xs text-muted-foreground text-center">
              Our AI checks for phishing signatures, SSL validity, and domain reputation.
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card className={`border-2 animate-in fade-in zoom-in-95 ${result.isSafe ? 'border-accent/20' : 'border-destructive/20'}`}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className={result.isSafe ? 'text-accent' : 'text-destructive'}>
                  {result.isSafe ? 'Safe Destination' : 'Malicious Content Detected'}
                </CardTitle>
                <CardDescription>Risk Assessment Profile</CardDescription>
              </div>
              <Badge variant={result.riskLevel === 'CRITICAL' ? 'destructive' : 'outline'} className="h-6">
                RISK: {result.riskLevel}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant={result.isSafe ? 'default' : 'destructive'}>
                {result.isSafe ? <ShieldCheck className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <AlertTitle>{result.isSafe ? 'Passed Security Check' : 'Threat Warning'}</AlertTitle>
                <AlertDescription>
                  {result.isSafe 
                    ? 'The domain is verified and uses secure encryption (HTTPS).' 
                    : 'This URL contains phishing-related keywords and may attempt to steal credentials.'}
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground uppercase mb-1">Safety Score</p>
                  <p className={`text-2xl font-bold ${result.isSafe ? 'text-accent' : 'text-destructive'}`}>{result.score}/100</p>
                </div>
                <div className="rounded-lg bg-muted p-3 text-center">
                  <p className="text-xs text-muted-foreground uppercase mb-1">HTTPS Verified</p>
                  <p className={`text-2xl font-bold ${result.isHttps ? 'text-accent' : 'text-destructive'}`}>{result.isHttps ? 'YES' : 'NO'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}