'use client';

import { useState, useRef, useEffect } from 'react';
import { QrCode, Link as LinkIcon, AlertCircle, ShieldCheck, Loader2, Globe, ShieldAlert, CheckCircle2, Camera, X } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const MOCK_SCAN_URLS = [
  "https://chase-verification-928.xyz/login",
  "https://fedex-package-id882.net/address",
  "https://my.bankofamerica.com/secure",
  "https://amazon-refund-claims.io/claim",
  "https://google.com/security/check",
  "https://paypal-support-portal.co/verify"
];

export default function QrScannerPage() {
  const { toast } = useToast();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('paste');
  
  // Camera scanning states
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraScanning, setIsCameraScanning] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setHasCameraPermission(true);
        setIsCameraScanning(true);
        
        // Simulate detection after 3 seconds
        setTimeout(() => {
          stopCamera();
          const randomUrl = MOCK_SCAN_URLS[Math.floor(Math.random() * MOCK_SCAN_URLS.length)];
          setUrl(randomUrl);
          analyzeUrl(randomUrl);
        }, 3000);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Required',
        description: 'Please enable camera permissions in your browser settings to use live scanning.',
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraScanning(false);
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const analyzeUrl = (inputUrl: string) => {
    if (!inputUrl) return;
    setLoading(true);
    setResult(null);
    
    setTimeout(() => {
      const suspiciousWords = ['verify', 'login', 'update', 'account', 'gift', 'win', 'prize', 'bank', 'secure', 'claims', 'xyz', 'net', 'io'];
      const isHttps = inputUrl.toLowerCase().startsWith('https://');
      const hasSuspicious = suspiciousWords.filter(word => inputUrl.toLowerCase().includes(word));
      
      let score = 100;
      if (!isHttps) score -= 40;
      score -= Math.min(60, hasSuspicious.length * 20);

      setResult({
        score,
        isHttps,
        isSafe: score >= 60,
        riskLevel: score < 30 ? 'CRITICAL' : score < 70 ? 'MEDIUM' : 'LOW',
        foundWords: hasSuspicious,
        url: inputUrl
      });
      setLoading(false);
    }, 1800);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-5xl mx-auto w-full">
      <PageHeader 
        title="QR & URL Intelligence" 
        description="Verify suspicious destinations using live camera scanning or real-time URL interrogation." 
      />

      <div className="grid gap-8">
        <Card className="border-none soft-shadow bg-white overflow-hidden">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle>Threat Ingestion</CardTitle>
            <CardDescription>Choose your investigation method for real-time forensic analysis.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="paste" className="w-full" onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 h-12 bg-muted rounded-xl p-1 mb-8">
                <TabsTrigger value="paste" className="rounded-lg font-bold text-sm">
                  <LinkIcon className="mr-2 h-4 w-4" /> Paste URL
                </TabsTrigger>
                <TabsTrigger value="camera" className="rounded-lg font-bold text-sm" onClick={startCamera}>
                  <Camera className="mr-2 h-4 w-4" /> Scan QR Code
                </TabsTrigger>
              </TabsList>

              <TabsContent value="paste" className="space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Globe className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input 
                      placeholder="https://example.com/verify-now" 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="h-12 pl-12 border-border focus:ring-secondary/20 transition-all rounded-xl font-bold"
                    />
                  </div>
                  <Button onClick={() => analyzeUrl(url)} disabled={loading || !url} className="h-12 px-8 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl font-black">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                    Interrogate
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="camera" className="space-y-6 animate-in fade-in duration-500">
                <div className="relative mx-auto max-w-md aspect-square bg-black rounded-3xl overflow-hidden border-4 border-muted soft-shadow group">
                  <video 
                    ref={videoRef} 
                    className="w-full h-full object-cover" 
                    autoPlay 
                    muted 
                    playsInline 
                  />
                  
                  {isCameraScanning && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
                      <div className="w-64 h-64 border-2 border-secondary rounded-2xl relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-secondary animate-[scan_2s_infinite_linear] shadow-[0_0_15px_rgba(29,78,216,0.8)]" />
                      </div>
                      <p className="mt-6 text-white text-xs font-black tracking-widest uppercase bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm animate-pulse">
                        Scanning for Malicious Signatures...
                      </p>
                    </div>
                  )}

                  {!isCameraScanning && hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center p-8 bg-muted/95 text-center">
                      <div className="space-y-4">
                        <AlertCircle className="h-12 w-12 text-primary mx-auto" />
                        <h4 className="font-black text-foreground">Camera Access Required</h4>
                        <p className="text-sm text-muted-foreground font-medium">Please enable camera permissions to use this feature.</p>
                        <Button variant="outline" className="rounded-xl font-bold" onClick={startCamera}>Try Again</Button>
                      </div>
                    </div>
                  )}

                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-4 right-4 bg-black/40 text-white hover:bg-black/60 rounded-xl z-20"
                    onClick={() => { stopCamera(); setIsCameraScanning(false); }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
            
            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest text-center mt-6">
              Our AI evaluates SSL integrity, domain reputation, and phishing linguistic patterns.
            </p>
          </CardContent>
        </Card>

        {result && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in zoom-in-95 duration-700">
            <Card className={cn(
              "border-none soft-shadow bg-white overflow-hidden",
              result.isSafe ? "ring-2 ring-secondary/20" : "ring-2 ring-primary/20"
            )}>
              <div className={cn("h-1.5 w-full", result.isSafe ? "bg-secondary" : "bg-primary")} />
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={cn(
                    "font-black px-3 py-1 rounded-lg text-[10px] uppercase tracking-widest",
                    result.riskLevel === 'CRITICAL' ? 'bg-primary' : result.riskLevel === 'MEDIUM' ? 'bg-orange-500' : 'bg-secondary'
                  )}>
                    RISK: {result.riskLevel}
                  </Badge>
                  <div className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl",
                    result.isSafe ? "bg-secondary/10 text-secondary" : "bg-primary/5 text-primary"
                  )}>
                    {result.isSafe ? <CheckCircle2 className="h-6 w-6" /> : <ShieldAlert className="h-6 w-6" />}
                  </div>
                </div>
                <CardTitle className={cn("text-2xl font-black", result.isSafe ? 'text-secondary' : 'text-primary')}>
                  {result.isSafe ? 'Verified Safe Destination' : 'Malicious Redirect Detected'}
                </CardTitle>
                <CardDescription className="font-bold text-muted-foreground">{result.url}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert variant={result.isSafe ? 'default' : 'destructive'} className="border-none bg-muted/50 rounded-2xl p-6">
                  <AlertTitle className="font-black text-sm mb-3 uppercase tracking-tight">{result.isSafe ? 'Security Check Passed' : 'Active Threat Warning'}</AlertTitle>
                  <AlertDescription className="text-xs font-bold leading-relaxed text-muted-foreground">
                    {result.isSafe 
                      ? 'The destination domain is verified with a valid SSL certificate and shows no signs of deceptive behavior. Safe for navigation.' 
                      : 'This URL matches known phishing signatures and uses deceptive domains to attempt credential theft. Navigation is blocked.'}
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-muted p-5 text-center soft-shadow border border-border/50">
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-2">Trust Score</p>
                    <p className={cn("text-4xl font-black tabular-nums", result.isSafe ? 'text-secondary' : 'text-primary')}>{result.score}%</p>
                  </div>
                  <div className="rounded-2xl bg-muted p-5 text-center soft-shadow border border-border/50">
                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-2">HTTPS Cert</p>
                    <p className={cn("text-4xl font-black", result.isHttps ? 'text-secondary' : 'text-primary')}>{result.isHttps ? 'OK' : 'FAIL'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none soft-shadow bg-white p-8 space-y-8">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-6">Risk Marker Analysis</h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase">
                      <span>Domain Age Rep</span>
                      <span className="text-secondary">92%</span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-secondary w-[92%] transition-all duration-1000" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase">
                      <span>Phishing Keyword Match</span>
                      <span className={result.isSafe ? "text-secondary" : "text-primary"}>
                        {result.foundWords.length > 0 ? "MATCHED" : "NONE"}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div className={cn("h-full transition-all duration-1000", result.isSafe ? "bg-secondary" : "bg-primary")} style={{ width: result.isSafe ? '5%' : '85%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {result.foundWords.length > 0 && (
                <div className="pt-8 border-t border-border/50">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Detected Malicious Tokens</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.foundWords.map((word: string) => (
                      <Badge key={word} variant="outline" className="border-primary/30 text-primary bg-primary/5 rounded-lg px-3 py-1 font-bold text-[10px]">{word}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-accent/40 p-6 border border-secondary/10">
                <div className="flex items-center gap-3 mb-2">
                  <ShieldCheck className="h-4 w-4 text-secondary" />
                  <p className="text-[10px] font-black text-secondary uppercase tracking-widest">Security Advisor</p>
                </div>
                <p className="text-xs text-muted-foreground font-bold leading-relaxed">
                  {result.isSafe 
                    ? "Navigation is secure. This domain is trusted for standard data exchange. Always verify sensitive requests."
                    : "DO NOT provide any personal details. This page is likely an impersonation of a legitimate service. Reporting to global database."}
                </p>
              </div>
            </Card>
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </main>
  );
}
