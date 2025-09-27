'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Link as LinkIcon,
  Loader2,
  QrCode,
  Upload,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Webcam from 'react-webcam';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { readFileAsDataURL } from '@/lib/utils';

import type { AnalyzeQrCodeContentOutput } from '@/ai/flows/analyze-qr-code-content';
import { analyzeQrCodeContent } from '@/ai/flows/analyze-qr-code-content';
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

const formSchema = z.object({
  image: z
    .custom<FileList>()
    .refine((files) => !!files && files.length > 0, 'A QR code image is required.')
    .refine(
      (files) => !!files && files[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => !!files && ACCEPTED_IMAGE_TYPES.includes(files[0]?.type),
      '.jpg, .jpeg, .png and .webp files are accepted.'
    ),
});

export default function QrScannerPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeQrCodeContentOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const webcamRef = useRef<Webcam>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        image: undefined,
    },
  });

  const { register, handleSubmit, watch, setValue } = form;
  const watchedFiles = watch('image');

 useEffect(() => {
    const getCameraPermission = async () => {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({video: true});
          setHasCameraPermission(true);
          // Stop the stream immediately, we only wanted to check for permission
          stream.getTracks().forEach(track => track.stop());
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
        }
      } else {
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
  }, []);

  const captureAndAnalyze = useCallback(async () => {
    if (isLoading || !webcamRef.current) return;
  
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      toast({
        variant: 'destructive',
        title: 'Camera Error',
        description: 'Could not capture an image from the camera.',
      });
      return;
    }
  
    setIsLoading(true);
    setAnalysisResult(null);
    setPreview(imageSrc);
  
    try {
      const result = await analyzeQrCodeContent({ qrCodeDataUri: imageSrc });
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing QR code from camera:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description:
          'Could not analyze the QR code from the camera. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [webcamRef, toast, isLoading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setValue('image', files, { shouldValidate: true });
      const file = files[0];
      if (file && ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        setAnalysisResult(null);
      }
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const file = values.image[0];
      const qrCodeDataUri = await readFileAsDataURL(file);
      const result = await analyzeQrCodeContent({ qrCodeDataUri });
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing QR code:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the QR code. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const isSafe = analysisResult ? analysisResult.isSafe : false;
  
  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="QR Code Scanner"
        description="Securely scan QR codes by uploading an image or using your camera to check for malicious links."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Scan or Upload QR Code</CardTitle>
            <CardDescription>
              Use your device's camera or upload an image to analyze a QR code.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="camera">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="camera" disabled={hasCameraPermission === false}>
                  <Camera className="mr-2 h-4 w-4" /> Camera
                </TabsTrigger>
                <TabsTrigger value="upload">
                  <Upload className="mr-2 h-4 w-4" /> Upload
                </TabsTrigger>
              </TabsList>
              <TabsContent value="camera" className="mt-4">
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                  {hasCameraPermission === undefined && (
                     <div className="flex h-full items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p className="ml-2 text-muted-foreground">Checking camera...</p>
                     </div>
                  )}
                  {hasCameraPermission === false && (
                    <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                       <Alert variant="destructive" className="items-center">
                        <AlertCircle className="h-6 w-6"/>
                        <div>
                          <AlertTitle>Camera Access Denied</AlertTitle>
                          <AlertDescription>
                            Please enable camera permissions in your browser settings to use this feature.
                          </AlertDescription>
                        </div>
                       </Alert>
                     </div>
                  )}
                  {hasCameraPermission && (
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      className="h-full w-full object-cover"
                      videoConstraints={{ facingMode: 'environment' }}
                    />
                  )}
                </div>
                 <Button onClick={captureAndAnalyze} disabled={isLoading || !hasCameraPermission} className="mt-4 w-full">
                   {isLoading ? (
                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                   ) : (
                     <QrCode className="mr-2 h-4 w-4" />
                   )}
                   Scan from Camera
                 </Button>
               </TabsContent>
              <TabsContent value="upload" className="mt-4">
                <Form {...form}>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="image"
                      render={() => (
                        <FormItem>
                          <FormControl>
                            <div
                              className="flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 transition-colors hover:bg-muted/80"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              <Input
                                {...register('image')}
                                type="file"
                                accept={ACCEPTED_IMAGE_TYPES.join(',')}
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                              />
                              {preview && watchedFiles && watchedFiles.length > 0 ? (
                                <Image
                                  src={preview}
                                  alt="QR code preview"
                                  width={200}
                                  height={200}
                                  className="h-full w-full rounded-lg object-contain p-4"
                                />
                              ) : (
                                <div className="text-center">
                                  <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                                  <p className="mt-2 text-sm text-muted-foreground">
                                    <span className="font-semibold text-primary">
                                      Click to upload
                                    </span>{' '}
                                    or drag and drop
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    QR Code image (PNG, JPG, etc.)
                                  </p>
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" disabled={isLoading || !watchedFiles || watchedFiles.length === 0} className="w-full">
                      {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <QrCode className="mr-2 h-4 w-4" />
                      )}
                      Scan from Upload
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              QR code analysis results will be shown here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-grow items-center justify-center">
            {isLoading && (
              <div className="flex h-full w-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">
                    Scanning QR code...
                  </p>
                </div>
              </div>
            )}
            {!isLoading && !analysisResult && (
              <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-8">
                <div className="text-center">
                  <QrCode className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your results will be displayed once scanning is complete.
                  </p>
                </div>
              </div>
            )}
            {analysisResult && (
              <div className="w-full space-y-4">
                <Alert variant={!isSafe ? 'destructive' : 'default'}>
                  {!isSafe ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {!isSafe
                      ? 'Potential Risk Detected'
                      : 'QR Code Appears to be Safe'}
                  </AlertTitle>
                  <AlertDescription>
                    {analysisResult.explanation}
                  </AlertDescription>
                </Alert>

                {analysisResult.url && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <LinkIcon className="h-5 w-5 flex-shrink-0 text-muted-foreground" />
                        <div className="flex-grow">
                          <p className="text-sm font-medium">Detected URL:</p>
                          <p className="break-all text-sm text-muted-foreground">
                            {analysisResult.url}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                 {analysisResult.category && (
                    <div>
                      <h3 className="mb-2 text-sm font-semibold">Risk Category</h3>
                      <Badge variant={!isSafe ? 'destructive' : 'secondary'}>{analysisResult.category}</Badge>
                    </div>
                  )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
