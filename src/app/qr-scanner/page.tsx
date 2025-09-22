'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CheckCircle2,
  Link as LinkIcon,
  Loader2,
  QrCode,
  Upload,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
import { useToast } from '@/hooks/use-toast';
import { readFileAsDataURL } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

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
    .refine((files) => files?.length > 0, 'A QR code image is required.')
    .refine(
      (files) => files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const { register, handleSubmit, watch, setValue } = form;
  const watchedFiles = watch('image');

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
        description="Securely scan QR codes by uploading an image to check for malicious links before you visit them."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload QR Code</CardTitle>
            <CardDescription>
              Select a QR code image from your device to begin analysis.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="image"
                  render={() => (
                    <FormItem>
                      <FormControl>
                        <div
                          className="flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 hover:bg-muted/80"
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
                          {preview ? (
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
                <Button type="submit" disabled={isLoading || !watchedFiles?.length}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <QrCode className="mr-2 h-4 w-4" />
                  )}
                  Scan QR Code
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              QR code analysis results will be shown here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {isLoading && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">
                    Scanning QR code...
                  </p>
                </div>
              </div>
            )}
            {!isLoading && !analysisResult && (
              <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-8">
                <div className="text-center">
                  <QrCode className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your results will be displayed once scanning is complete.
                  </p>
                </div>
              </div>
            )}
            {analysisResult && (
              <div className="space-y-4">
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
