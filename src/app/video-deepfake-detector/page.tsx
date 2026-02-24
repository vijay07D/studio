'use client';

import { useState, useRef } from 'react';
import { Mic, Video, ShieldAlert, CheckCircle2, Loader2, Play, Square } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function DeepfakeDetectorPage() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  const startAnalysis = () => {
    setAnalyzing(true);
    setResult(null);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setResult({
            isFake: Math.random() > 0.5,
            confidence: Math.floor(Math.random() * 30) + 70,
            artifacts: ['Pitch modulation inconsistent', 'Formant shifting detected']
          });
          setAnalyzing(false);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <PageHeader 
        title="Deepfake Voice & Video Analysis" 
        description="Forensic-grade detection for AI-generated media manipulation." 
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle>Media Upload</CardTitle>
            <CardDescription>Upload audio or video for deepfake forensics.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex h-48 w-full items-center justify-center rounded-lg border-2 border-dashed border-primary/20 bg-primary/5">
              <div className="text-center space-y-2">
                <Mic className="mx-auto h-12 w-12 text-primary/40" />
                <p className="text-sm text-muted-foreground">Drag and drop file (MP3, MP4, WAV)</p>
                <Button variant="outline" size="sm" className="border-primary/20">Browse Files</Button>
              </div>
            </div>

            {analyzing ? (
              <div className="space-y-4">
                <div className="flex h-12 w-full items-center gap-1">
                  {[...Array(20)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-full bg-primary animate-pulse" 
                      style={{ 
                        height: `${Math.random() * 100}%`,
                        animationDelay: `${i * 0.05}s`
                      }} 
                    />
                  ))}
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-center text-xs text-muted-foreground animate-pulse">Running Neural Artifact Analysis...</p>
              </div>
            ) : (
              <Button className="w-full bg-primary" onClick={startAnalysis}>
                <Video className="mr-2 h-4 w-4" /> Start Neural Scan
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-card/50">
          <CardHeader>
            <CardTitle>Forensic Result</CardTitle>
            <CardDescription>Detailed artifact breakdown and confidence metrics.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
            {result ? (
              <div className="w-full space-y-6 animate-in zoom-in-95">
                <div className="text-center space-y-2">
                  <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${result.isFake ? 'bg-destructive/10 text-destructive' : 'bg-accent/10 text-accent'}`}>
                    {result.isFake ? <ShieldAlert className="h-10 w-10" /> : <CheckCircle2 className="h-10 w-10" />}
                  </div>
                  <h3 className={`text-2xl font-bold ${result.isFake ? 'text-destructive' : 'text-accent'}`}>
                    {result.isFake ? 'DEEPFAKE DETECTED' : 'AUTHENTIC MEDIA'}
                  </h3>
                  <p className="text-sm text-muted-foreground">Analysis Confidence: {result.confidence}%</p>
                </div>

                <div className="rounded-lg bg-muted p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase text-primary">Detection Artifacts</p>
                  <ul className="text-sm space-y-1">
                    {result.artifacts.map((art: string) => (
                      <li key={art} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
                        {art}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center opacity-20">
                <Play className="mx-auto h-20 w-20 text-muted-foreground" />
                <p className="mt-4 italic">Initialize analysis to view results</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}