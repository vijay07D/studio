'use client';

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mic,
  Upload,
  Video,
} from 'lucide-react';
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

import type { AnalyzeVideoForDeepfakeOutput } from '@/ai/flows/analyze-video-for-deepfake';
import { analyzeVideoForDeepfake } from '@/ai/flows/analyze-video-for-deepfake';
import { PageHeader } from '@/components/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { readFileAsDataURL } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

const ACCEPTED_MEDIA_TYPES = {
    'video/*': ['.MP4', '.MOV', '.AVI', '.MKV'],
    'audio/*': ['.MP3', '.WAV', '.AAC', '.M4A'],
};

export default function VideoDeepfakeDetectorPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeVideoForDeepfakeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setAnalysisResult(null);

      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
      
      // Simulate upload progress for user feedback
      setUploadProgress(0);
      const timer = setInterval(() => {
        setUploadProgress((oldProgress) => {
          if (oldProgress === 100) {
            clearInterval(timer);
            return 100;
          }
          const diff = Math.random() * 20;
          return Math.min(oldProgress + diff, 100);
        });
      }, 200);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_MEDIA_TYPES,
    multiple: false,
  });

  const handleAnalyze = async () => {
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No file selected',
        description: 'Please upload a video or audio file to analyze.',
      });
      return;
    }

    setIsLoading(true);
    setAnalysisResult(null);

    try {
      const mediaDataUri = await readFileAsDataURL(file);
      const mediaType = file.type.startsWith('video') ? 'video' : 'audio';

      const result = await analyzeVideoForDeepfake({ mediaDataUri, mediaType });
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing media:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the media file. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isDeepfake = analysisResult ? analysisResult.isDeepfake : false;
  const isVideo = file?.type.startsWith('video');

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Video & Voice Deepfake Detector"
        description="Upload a video or audio file to analyze it for deepfake characteristics."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload Media File</CardTitle>
            <CardDescription>
              Select a video or audio file from your device.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              {...getRootProps()}
              className={`flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 transition-colors hover:bg-muted/80 ${
                isDragActive ? 'border-primary bg-primary/10' : ''
              }`}
            >
              <input {...getInputProps()} />
              {preview && file ? (
                <div className="relative h-full w-full p-4">
                  {isVideo ? (
                     <video src={preview} className="h-full w-full rounded-lg object-contain" />
                  ): (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                        <Mic className="h-12 w-12 text-muted-foreground" />
                        <p className="mt-2 font-medium text-foreground">{file.name}</p>
                        <p className="text-sm text-muted-foreground">{Math.round(file.size / 1024)} KB</p>
                    </div>
                  )}
                </div>

              ) : (
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                  {isDragActive ? (
                    <p className="mt-2 text-sm font-semibold text-primary">
                      Drop the file here...
                    </p>
                  ) : (
                    <>
                      <p className="mt-2 text-sm text-muted-foreground">
                        <span className="font-semibold text-primary">
                          Click to upload
                        </span>{' '}
                        or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Video (MP4, MOV) or Audio (MP3, WAV)
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
             {file && uploadProgress < 100 && (
              <div className="mt-4">
                <Progress value={uploadProgress} />
                <p className='text-center text-sm text-muted-foreground mt-2'>Uploading "{file.name}"...</p>
              </div>
            )}
            <Button onClick={handleAnalyze} disabled={isLoading || !file || uploadProgress < 100} className="mt-4 w-full">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Video className="mr-2 h-4 w-4" />
              )}
              Analyze Media
            </Button>
          </CardContent>
        </Card>
        
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              Analysis results will be shown here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-grow items-center justify-center">
            {isLoading && (
              <div className="flex h-full w-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">
                    Analyzing media... This may take a moment.
                  </p>
                </div>
              </div>
            )}
            {!isLoading && !analysisResult && (
              <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-8 text-center">
                <div>
                  <Video className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your results will be displayed once analysis is complete.
                  </p>
                </div>
              </div>
            )}
            {analysisResult && (
              <div className="w-full space-y-4">
                <Alert variant={isDeepfake ? 'destructive' : 'default'}>
                  {isDeepfake ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {isDeepfake
                      ? 'Potential Deepfake Detected'
                      : 'Media Appears Authentic'}
                  </AlertTitle>
                  <AlertDescription>
                    {analysisResult.explanation}
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                        <CardDescription>Confidence Score</CardDescription>
                        <CardTitle className={`text-3xl ${isDeepfake ? 'text-destructive' : 'text-green-600'}`}>
                            {Math.round(analysisResult.confidenceScore * 100)}%
                        </CardTitle>
                        </CardHeader>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                        <CardDescription>Verdict</CardDescription>
                        <CardTitle className="text-3xl">
                            {analysisResult.isDeepfake ? 'Deepfake' : 'Authentic'}
                        </CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {preview && file && (
                  <Card>
                    <CardHeader>
                        <CardTitle>Media Preview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isVideo ? (
                        <video src={preview} controls className="w-full rounded-lg" />
                      ) : (
                        <audio src={preview} controls className="w-full" />
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
