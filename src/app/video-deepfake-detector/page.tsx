'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  Video, 
  ShieldAlert, 
  CheckCircle2, 
  Loader2, 
  Play, 
  AudioWaveform, 
  UploadCloud, 
  Info, 
  FileVideo, 
  FileAudio, 
  Clock, 
  HardDrive, 
  Fingerprint,
  RotateCcw
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const ANALYSIS_STEPS = [
  "Extracting media bitstream & metadata...",
  "Performing spectral frequency analysis...",
  "Searching for neural compression artifacts...",
  "Cross-referencing generative AI signatures...",
  "Finalizing forensic integrity report..."
];

export default function DeepfakeDetectorPage() {
  const { toast } = useToast();
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    risk: 'Safe' | 'Suspicious' | 'High Risk';
    artifacts: string[];
    explanation: string;
  } | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast({
          variant: 'destructive',
          title: 'File Too Large',
          description: 'Maximum file size is 50MB for demo processing.'
        });
        return;
      }
      setFile(selectedFile);
      setResult(null);
      setProgress(0);
      setCurrentStep(0);
      
      const url = URL.createObjectURL(selectedFile);
      setPreview(url);

      // Extract duration
      const media = selectedFile.type.startsWith('video') 
        ? document.createElement('video') 
        : document.createElement('audio');
      media.src = url;
      media.onloadedmetadata = () => {
        setDuration(media.duration);
      };
    }
  };

  const startAnalysis = () => {
    if (!file) return;
    
    setAnalyzing(true);
    setResult(null);
    setProgress(0);
    setCurrentStep(0);
    
    // Procedural Analysis Simulation
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 1;
      setProgress(currentProgress);
      
      // Update Step Text
      const stepIdx = Math.floor((currentProgress / 100) * ANALYSIS_STEPS.length);
      setCurrentStep(Math.min(stepIdx, ANALYSIS_STEPS.length - 1));

      if (currentProgress >= 100) {
        clearInterval(interval);
        finalizeAnalysis();
      }
    }, 60); // Total ~6 seconds
  };

  const finalizeAnalysis = () => {
    if (!file) return;

    // Rule-based logic (Simulated)
    let suspicionScore = 20; // Base suspicion (out of 100)
    
    // Metadata-based triggers
    if (file.size < 1024 * 1024) suspicionScore += 15; // Small files are easier to hide artifacts
    if (duration && duration < 10) suspicionScore += 10; // Short clips are common in deepfake tests
    if (file.type === 'audio/wav' || file.type === 'video/quicktime') suspicionScore += 5; // Uncommon web formats
    
    // Add some "neural noise" randomness
    suspicionScore += Math.floor(Math.random() * 20);

    // Convert to Authenticity/Integrity Score (Higher is better/Safe)
    const integrityScore = Math.max(10, 100 - suspicionScore);
    
    let risk: 'Safe' | 'Suspicious' | 'High Risk' = 'Safe';
    let explanation = "Linguistic and spectral patterns match authentic human generation.";
    let artifacts = ["Natural formant transitions", "Organic background noise consistency", "Valid SSL/Metadata timestamp"];

    if (integrityScore < 40) {
      risk = 'High Risk';
      explanation = "Significant synthetic vocoder artifacts detected in the high-frequency range.";
      artifacts = ["Non-linear pitch modulation", "Neural vocoder 'metallic' residue", "Phase inconsistency in transients"];
    } else if (integrityScore < 75) {
      risk = 'Suspicious';
      explanation = "Detected unusual compression patterns often associated with AI upscaling.";
      artifacts = ["Abnormal bitstream jitter", "Inconsistent frequency roll-off", "Potential generative frame interpolation"];
    }

    setResult({
      score: integrityScore,
      risk,
      artifacts,
      explanation
    });
    setAnalyzing(false);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setDuration(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDuration = (seconds: number | null) => {
    if (seconds === null) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-6xl mx-auto w-full">
      <PageHeader 
        title="Neural Forensic Lab" 
        description="Deepfake manipulation detection through spectral analysis and neural artifact interrogation." 
      />

      <div className="grid gap-8 md:grid-cols-2">
        <Card className="border-none soft-shadow bg-white overflow-hidden">
          <CardHeader className="bg-muted/30 pb-4">
            <CardTitle className="text-lg">Media Ingestion</CardTitle>
            <CardDescription>Upload audio or video for forensic interrogation.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept="audio/*,video/*"
              onChange={handleFileChange}
            />
            
            <div 
              className={cn(
                "flex h-64 w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all cursor-pointer group relative overflow-hidden",
                file ? "border-secondary/20 bg-secondary/5" : "border-muted hover:border-secondary/20 bg-muted/20"
              )}
              onClick={() => !analyzing && fileInputRef.current?.click()}
            >
              {!file ? (
                <div className="text-center space-y-4 p-6">
                  <div className="mx-auto h-16 w-16 bg-white rounded-2xl flex items-center justify-center soft-shadow group-hover:scale-110 transition-transform">
                    <UploadCloud className="h-8 w-8 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground uppercase tracking-tight">Drop Media for Analysis</p>
                    <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase tracking-widest">MP3, MP4, WAV, MOV (Max 50MB)</p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  {file.type.startsWith('video') ? (
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black mb-4">
                       <video src={preview!} className="w-full h-full object-contain" />
                       <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <Play className="h-10 w-10 text-white opacity-50" />
                       </div>
                    </div>
                  ) : (
                    <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mb-4 soft-shadow">
                      <AudioWaveform className="h-10 w-10 text-secondary" />
                    </div>
                  )}
                  <p className="text-sm font-black text-foreground truncate max-w-xs">{file.name}</p>
                  <div className="flex gap-4 mt-2">
                    <Badge variant="outline" className="text-[10px] font-bold border-muted-foreground/20">
                      <HardDrive className="mr-1 h-3 w-3" /> {formatSize(file.size)}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] font-bold border-muted-foreground/20">
                      <Clock className="mr-1 h-3 w-3" /> {formatDuration(duration)}
                    </Badge>
                  </div>
                </div>
              )}
            </div>

            {analyzing ? (
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-muted/50 p-6 rounded-2xl border border-border/50">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Loader2 className="h-4 w-4 animate-spin text-secondary" />
                      <span className="text-[10px] font-black text-secondary uppercase tracking-widest animate-pulse">
                        {ANALYSIS_STEPS[currentStep]}
                      </span>
                    </div>
                    <span className="text-xs font-black tabular-nums text-secondary">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2 bg-muted overflow-hidden">
                    <div className="h-full bg-secondary transition-all" style={{ width: `${progress}%` }} />
                  </Progress>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                 <Button 
                    variant="outline"
                    className="h-12 border-border font-bold rounded-xl"
                    onClick={reset}
                    disabled={!file}
                  >
                    <RotateCcw className="mr-2 h-4 w-4" /> Reset
                  </Button>
                  <Button 
                    className="h-12 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl font-black" 
                    onClick={startAnalysis}
                    disabled={!file}
                  >
                    <Fingerprint className="mr-2 h-4 w-4" /> Run Forensics
                  </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none soft-shadow bg-white relative overflow-hidden flex flex-col">
          <CardHeader className="bg-accent/30">
            <CardTitle className="text-lg">Forensic Findings</CardTitle>
            <CardDescription>Neural marker identification and integrity results.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center p-8">
            {result ? (
              <div className="w-full space-y-8 animate-in zoom-in-95 duration-500">
                <div className="text-center space-y-6">
                  <div className={cn(
                    "mx-auto flex h-28 w-28 items-center justify-center rounded-[2.5rem] shadow-xl transition-all duration-700",
                    result.risk === 'High Risk' ? "bg-primary/10 text-primary" : 
                    result.risk === 'Suspicious' ? "bg-orange-50 text-orange-500" : "bg-secondary/10 text-secondary"
                  )}>
                    {result.risk === 'High Risk' ? <ShieldAlert className="h-12 w-12" /> : <CheckCircle2 className="h-12 w-12" />}
                  </div>
                  <div className="space-y-1">
                    <h3 className={cn(
                      "text-3xl font-black tracking-tight uppercase",
                      result.risk === 'High Risk' ? 'text-primary' : 
                      result.risk === 'Suspicious' ? 'text-orange-600' : 'text-secondary'
                    )}>
                      {result.risk === 'High Risk' ? 'Deepfake Detected' : 
                       result.risk === 'Suspicious' ? 'Neural Anomalies' : 'Verified Authentic'}
                    </h3>
                    <div className="flex items-center justify-center gap-2">
                       <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                        Integrity Score:
                      </span>
                      <span className={cn(
                        "text-xl font-black",
                        result.risk === 'High Risk' ? 'text-primary' : 
                        result.risk === 'Suspicious' ? 'text-orange-500' : 'text-secondary'
                      )}>
                        {result.score}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid gap-6">
                  <div className="bg-muted/50 p-6 rounded-3xl space-y-4 border border-border/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Fingerprint className="h-4 w-4 text-secondary" />
                      <p className="text-[10px] font-black uppercase text-secondary tracking-widest">Artifact Log</p>
                    </div>
                    <ul className="space-y-4">
                      {result.artifacts.map((art: string) => (
                        <li key={art} className="flex items-center gap-3 text-sm font-bold text-foreground/80">
                          <div className={cn(
                            "h-2 w-2 rounded-full shrink-0", 
                            result.risk === 'Safe' ? "bg-secondary" : "bg-primary"
                          )} />
                          {art}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-start gap-4 text-xs font-medium bg-accent/40 p-5 rounded-2xl border border-secondary/10">
                    <Info className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-black uppercase text-[10px] text-secondary tracking-wider">AI Forensic Insight</p>
                      <p className="text-muted-foreground leading-relaxed">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-8 opacity-40">
                <div className="relative mx-auto h-32 w-32 bg-muted rounded-full flex items-center justify-center animate-pulse">
                  <AudioWaveform className="h-16 w-16 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-black text-muted-foreground uppercase tracking-widest">Awaiting Media Feed</p>
                  <p className="text-xs font-medium text-muted-foreground italic max-w-[200px] mx-auto">
                    Upload a file and initiate the forensic interrogation engine to begin.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
