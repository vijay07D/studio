'use client';

import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  Info,
  Loader2,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

import type { AnalyzeImageForDeepfakeOutput } from '@/ai/flows/analyze-image-for-deepfake';
import { analyzeImageForDeepfake } from '@/ai/flows/analyze-image-for-deepfake';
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
import { MOCK_IMAGES } from '@/lib/mock-deepfakes';

type MediaItem = (typeof MOCK_IMAGES)[0] & {
  analysis?: AnalyzeImageForDeepfakeOutput;
  isLoading: boolean;
  error?: boolean;
};

const SourceIcon = ({ source }: { source: string }) => {
  switch (source) {
    case 'social-media':
      return <FileImage className="h-5 w-5 text-muted-foreground" />;
    case 'message':
      return <Smartphone className="h-5 w-5 text-muted-foreground" />;
    default:
      return <FileImage className="h-5 w-5 text-muted-foreground" />;
  }
};

export default function DeepfakeDetectorPage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);

  useEffect(() => {
    const initialItems = MOCK_IMAGES.map((item) => ({
      ...item,
      isLoading: true,
      timestamp: new Date(
        Date.now() - Math.random() * 1000 * 60 * 60 * 12
      ).toISOString(),
    })).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setMediaItems(initialItems);

    const analyzeItem = async (item: MediaItem) => {
      try {
        const result = await analyzeImageForDeepfake({
          photoDataUri: item.imageUrl,
        });
        setMediaItems((prev) =>
          prev.map((m) =>
            m.id === item.id ? { ...m, isLoading: false, analysis: result } : m
          )
        );
      } catch (error) {
        console.error(`Error analyzing image ${item.id}:`, error);
        setMediaItems((prev) =>
          prev.map((m) =>
            m.id === item.id ? { ...m, isLoading: false, error: true } : m
          )
        );
      }
    };

    initialItems.forEach((item) => analyzeItem(item));
  }, []);

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Image Deepfake Detector"
        description="Incoming visual media from your connected apps is automatically analyzed for manipulation."
      />
      <Card>
        <CardHeader>
          <CardTitle>Real-time Media Analysis Feed</CardTitle>
          <CardDescription>
            Images and videos are scanned for deepfake characteristics upon
            receipt.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead className="w-[180px]">Source</TableHead>
                <TableHead>Preview</TableHead>
                <TableHead className="w-[200px] text-center">
                  Manipulation Confidence
                </TableHead>
                <TableHead className="w-[150px] text-right">Status</TableHead>
                <TableHead className="w-[120px] text-right">Received</TableHead>
                <TableHead className="w-[120px] text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mediaItems.map((item) => {
                const analysis = item.analysis;
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <SourceIcon source={item.source} />
                    </TableCell>
                    <TableCell className="font-medium">
                      {item.sender}
                    </TableCell>
                    <TableCell>
                      <Image
                        src={item.imageUrl}
                        alt={item.description}
                        width={64}
                        height={64}
                        className="aspect-square rounded-md object-cover"
                      />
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
                                      : 'Image Appears to be Authentic'}
                                  </AlertTitle>
                                  <AlertDescription>
                                    {analysis.explanation}
                                  </AlertDescription>
                                </Alert>
                                <div>
                                  <h3 className="mb-2 text-sm font-semibold">
                                    Manipulation Confidence
                                  </h3>
                                  <div className="text-2xl font-bold">
                                    {`${Math.round(
                                      analysis.confidenceScore * 100
                                    )}%`}
                                  </div>
                                </div>
                              </div>

                              <Card>
                                <CardContent className="p-0">
                                  <Image
                                    src={item.imageUrl}
                                    alt={item.description}
                                    width={400}
                                    height={400}
                                    className="aspect-square w-full rounded-lg object-cover"
                                  />
                                </CardContent>
                              </Card>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
