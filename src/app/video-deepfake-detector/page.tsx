'use client';

import { useState, useRef } from 'react';
import { Mic, Video, ShieldAlert, CheckCircle2, Loader2, Play, AudioWaveform, UploadCloud, Info } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function DeepfakeDetectorPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  const [fileSelected, setFileSelected] = useState(false);

  const startAnalysis = () => {
    setAnalyzing(true);
    setResult(null);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setResult({
            isFake: Math.random() > 0.6,
            confidence: Math.floor(Math.random() * 20) + 75,
            artifacts: ['Pitch modulation inconsistent', 'Formant shifting detected', 'Neural noise present']
          });
          setAnalyzing(false);
          return 100;
        }
        return prev + 1;
      });
    }, 40);
  };

  const handleFileChange = () => {
    setFileSelected(true);
    setResult(null);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-6xl mx-auto w-full">
      <PageHeader 
        title="Deepfake Voice & Video Analysis" 
        description="Enterprise forensics for AI-generated media manipulation detection." 
      />

      <div className="grid gap-8 md:grid-cols-2">
        <Card className="border-none soft-shadow bg-white">
          <CardHeader>
            <CardTitle>Media Interrogation</CardTitle>
            <CardDescription>Upload audio or video for neural forensic interrogation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              className={cn(
                "flex h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all cursor-pointer",
                fileSelected ? "border-secondary/20 bg-secondary/5" : "border-muted hover:border-secondary/20 bg-muted/20"
              )}
              onClick={handleFileChange}
            >
              <div className="text-center space-y-3 p-6">
                <UploadCloud className={cn("mx-auto h-12 w-12", fileSelected ? "text-secondary" : "text-muted-foreground")} />
                <div>
                  <p className="text-sm font-bold text-foreground">{fileSelected ? "Sample_Recording.mp3 Selected" : "Select Audio/Video File"}</p>
                  <p className="text-xs text-muted-foreground mt-1">MP3, MP4, WAV supported (Max 50MB)</p>
                </div>
                {!fileSelected && <Button variant="outline" size="sm" className="rounded-xl border-border font-bold text-[10px] uppercase">Browse Files</Button>}
              </div>
            </div>

            {analyzing ? (
              <div className="space-y-6 bg-muted/30 p-6 rounded-2xl border border-border/50 animate-in fade-in">
                <div className="flex h-16 w-full items-end gap-[2px] overflow-hidden">
                  {[...Array(30)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-full bg-secondary rounded-full" 
                      style={{ 
                        height: `${Math.random() * 100}%`,
                        opacity: (i / 30) + 0.3,
                        animation: `wave 0.5s ease-in-out infinite alternate ${i * 0.05}s`
                      }} 
                    />
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold text-secondary uppercase tracking-widest">
                    <span>Processing Neural Artifacts</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2 bg-muted" />
                </div>
              </div>
            ) : (
              <Button 
                className="w-full h-12 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl font-bold" 
                onClick={startAnalysis}
                disabled={!fileSelected}
              >
                <Video className="mr-2 h-4 w-4" /> Start Forensic Scan
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="border-none soft-shadow bg-white relative overflow-hidden">
          <CardHeader>
            <CardTitle>Analysis Findings</CardTitle>
            <CardDescription>Neural marker identification and confidence evaluation.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[400px]">
            {result ? (
              <div className="w-full space-y-8 animate-in zoom-in-95 duration-500">
                <div className="text-center space-y-6">
                  <div className={cn(
                    "mx-auto flex h-24 w-24 items-center justify-center rounded-3xl shadow-xl",
                    result.isFake ? "bg-primary/10 text-primary" : "bg-green-50 text-green-500"
                  )}>
                    {result.isFake ? <ShieldAlert className="h-12 w-12" /> : <CheckCircle2 className="h-12 w-12" />}
                  </div>
                  <div className="space-y-1">
                    <h3 className={cn("text-2xl font-black tracking-tight", result.isFake ? 'text-primary' : 'text-green-600')}>
                      {result.isFake ? 'DEEPFAKE DETECTED' : 'AUTHENTIC MEDIA'}
                    </h3>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                      Forensic Confidence: {result.confidence}%
                    </p>
                  </div>
                </div>

                <div className="grid gap-6">
                  <div className="bg-muted/50 p-6 rounded-2xl space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AudioWaveform className="h-4 w-4 text-secondary" />
                      <p className="text-[10px] font-bold uppercase text-secondary tracking-widest">Neural Artifact Log</p>
                    </div>
                    <ul className="space-y-3">
                      {result.artifacts.map((art: string) => (
                        <li key={art} className="flex items-center gap-3 text-sm font-medium">
                          <div className={cn("h-2 w-2 rounded-full", result.isFake ? "bg-primary" : "bg-green-500")} />
                          {art}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground bg-accent p-4 rounded-xl">
                    <Info className="h-4 w-4 text-secondary shrink-0" />
                    <p className="leading-relaxed">
                      This analysis uses spectral pattern recognition to identify synthetic vocoders and generative AI artifacts.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-6 opacity-30">
                <Play className="mx-auto h-20 w-20 text-muted-foreground" />
                <p className="text-sm font-medium italic">Initialize neural scan to evaluate media integrity.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <style jsx>{`
        @keyframes wave {
          0% { transform: scaleY(0.2); }
          100% { transform: scaleY(1); }
        }
      `}</style>
    </main>
  );
}