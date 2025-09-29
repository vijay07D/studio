'use client';

import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  Mic,
  Phone,
  ShieldCheck,
  Video,
  XCircle,
  Users,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { formatDistanceToNow } from 'date-fns';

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { MOCK_MEDIA } from '@/lib/mock-video-deepfakes';

type MediaItem = (typeof MOCK_MEDIA)[0] & {
  analysis?: AnalyzeVideoForDeepfakeOutput;
  isLoading: boolean;
  error?: boolean;
};

const SourceIcon = ({ source }: { source: string }) => {
  switch (source) {
    case 'social-media':
      return <Users className="h-5 w-5 text-muted-foreground" />;
    case 'video-call':
      return <Phone className="h-5 w-5 text-muted-foreground" />;
    case 'voicemail':
        return <Mic className="h-5 w-5 text-muted-foreground" />;
    default:
      return <Video className="h-5 w-5 text-muted-foreground" />;
  }
};

export default function VideoDeepfakeDetectorPage() {
    const [mediaItems, setMediaItems] = useState<MediaItem[]>(() =>
        [...MOCK_MEDIA]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .map(item => ({...item, isLoading: false, error: false }))
    );

  const mockGetDataUri = async (url: string) => {
    // In a real app, you would fetch the media and convert it to a Base64 data URI.
    // For this demo, we pass a placeholder. The model doesn't need real data for a mock analysis.
    return `data:media/placeholder;base64,${url}`;
  };

  const analyzeMediaItem = useCallback(async (item: MediaItem) => {
    if (!item || item.isLoading) return;
    
    setMediaItems(prev => prev.map(m => m.id === item.id ? { ...m, isLoading: true, error: false } : m));
    
    try {
      const mediaDataUri = await mockGetDataUri(item.mediaUrl);
      const result = await analyzeVideoForDeepfake({
        mediaDataUri,
        mediaType: item.mediaType as 'video' | 'audio',
      });
      setMediaItems((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, isLoading: false, analysis: result } : m
        )
      );
    } catch (error) {
      console.error(`Error analyzing media ${item.id}:`, error);
      setMediaItems((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, isLoading: false, error: true } : m
        )
      );
    }
  }, []);

  useEffect(() => {
    mediaItems.forEach(item => {
        if (!item.analysis && !item.isLoading && !item.error) {
            analyzeMediaItem(item);
        }
    });
    // This effect runs on changes to mediaItems, allowing re-analysis if needed,
    // but the internal guardrails in analyzeMediaItem prevent infinite loops.
  }, [mediaItems, analyzeMediaItem]);

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Video & Voice Deepfake Detector"
        description="Analyze incoming video calls, voice messages, and other media for deepfake characteristics."
      />
      <Card>
        <CardHeader>
          <CardTitle>Real-time Media Analysis Feed</CardTitle>
          <CardDescription>
            Live calls and media files are scanned for deepfake characteristics upon receipt.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead className="w-[180px]">Source</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="w-[200px] text-center">
                  Manipulation Confidence
                </TableHead>
                <TableHead className="w-[150px] text-right">Status</TableHead>
                <TableHead className="w-[120px] text-right">Received</TableHead>
                <TableHead className="w-[120px] text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mediaItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                        No media to display.
                    </TableCell>
                  </TableRow>
                ) : (
                    mediaItems.map((item) => {
                        const analysis = item.analysis;
                        return (
                        <TableRow key={item.id}>
                            <TableCell>
                            <SourceIcon source={item.source} />
                            </TableCell>
                            <TableCell className="font-medium">
                            {item.sender}
                            </TableCell>
                            <TableCell className='text-sm text-muted-foreground'>
                            {item.description}
                            </TableCell>
                            <TableCell className="text-center">
                            {item.isLoading ? (
                                <div className="flex items-center justify-center">
                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : analysis ? (
                                <span
                                className={`font-medium ${
                                    analysis.isDeepfake
                                    ? 'text-destructive'
                                    : 'text-green-600'
                                }`}
                                >
                                {`${Math.round(analysis.confidenceScore * 100)}%`}
                                </span>
                            ) : (
                                '-'
                            )}
                            </TableCell>
                            <TableCell className="text-right">
                            {item.isLoading ? (
                                <div className="flex items-center justify-end text-sm text-muted-foreground">
                                Analyzing...
                                </div>
                            ) : item.error ? (
                                <div className="flex items-center justify-end gap-2 text-destructive">
                                <XCircle className="h-4 w-4" />
                                <span>Analysis Failed</span>
                                </div>
                            ) : analysis?.isDeepfake ? (
                                <div className="flex items-center justify-end gap-2 text-destructive">
                                <AlertCircle className="h-4 w-4" />
                                <span>Risk Detected</span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-end gap-2 text-green-600">
                                <ShieldCheck className="h-4 w-4" />
                                <span>Authentic</span>
                                </div>
                            )}
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(item.timestamp), {
                                addSuffix: true,
                            })}
                            </TableCell>
                            <TableCell className="text-right">
                            {!item.isLoading && analysis && (
                                <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                    <Info className="mr-2 h-4 w-4" /> View
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                    <DialogTitle>
                                        Analysis for: "{item.description}"
                                    </DialogTitle>
                                    <DialogDescription>
                                        From: {item.sender}
                                    </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div className="space-y-4">
                                        <Alert
                                        variant={
                                            analysis.isDeepfake
                                            ? 'destructive'
                                            : 'default'
                                        }
                                        >
                                        {analysis.isDeepfake ? (
                                            <AlertCircle className="h-4 w-4" />
                                        ) : (
                                            <CheckCircle2 className="h-4 w-4" />
                                        )}
                                        <AlertTitle>
                                            {analysis.isDeepfake
                                            ? 'Deepfake Characteristics Detected'
                                            : 'Media Appears to be Authentic'}
                                        </AlertTitle>
                                        <AlertDescription>
                                            {analysis.explanation}
                                        </AlertDescription>
                                        </Alert>

                                        <Card>
                                        <CardHeader>
                                            <CardTitle className="text-base">Confidence Score</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className={`text-3xl font-bold ${analysis.isDeepfake ? 'text-destructive' : 'text-green-600'}`}>
                                            {Math.round(analysis.confidenceScore * 100)}%
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {analysis.isDeepfake ? 'Confident it is a deepfake' : 'Confident it is authentic'}
                                            </p>
                                        </CardContent>
                                        </Card>
                                    </div>
                                    <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                                        {item.mediaType === 'video' ? (
                                             <video key={item.mediaUrl} controls poster={item.posterUrl} className='w-full h-full object-cover'>
                                                <source src={item.mediaUrl} type="video/mp4" />
                                                Your browser does not support the video tag.
                                            </video>
                                        ) : (
                                            <div className='flex flex-col items-center justify-center h-full bg-muted-foreground/10'>
                                                <Mic className='h-16 w-16 text-muted-foreground'/>
                                                <audio key={item.mediaUrl} controls className='w-[90%] mt-4'>
                                                    <source src={item.mediaUrl} type="audio/mpeg" />
                                                    Your browser does not support the audio element.
                                                </audio>
                                            </div>
                                        )}
                                    </div>
                                    </div>
                                </DialogContent>
                                </Dialog>
                            )}
                            </TableCell>
                        </TableRow>
                        );
                    })
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}

    