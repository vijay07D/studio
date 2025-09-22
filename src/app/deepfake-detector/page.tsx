'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Upload,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { readFileAsDataURL } from '@/lib/utils';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

const formSchema = z.object({
  image: z
    .custom<FileList>()
    .refine((files) => !!files && files.length > 0, 'An image is required.')
    .refine(
      (files) => !!files && files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => !!files && ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      '.jpg, .jpeg, .png and .webp files are accepted.'
    ),
});

export default function DeepfakeDetectorPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeImageForDeepfakeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        image: undefined,
    },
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
      const photoDataUri = await readFileAsDataURL(file);
      const result = await analyzeImageForDeepfake({ photoDataUri });
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing image:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the image. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }
  
  const confidenceScore = analysisResult
    ? analysisResult.confidenceScore * 100
    : 0;
  const isDeepfake = analysisResult ? analysisResult.isDeepfake : false;

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Deepfake Detector"
        description="Upload an image to analyze it for signs of deepfake manipulation."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>
              Select an image file from your device to begin analysis.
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
                          {preview ? (
                            <Image
                              src={preview}
                              alt="Image preview"
                              width={200}
                              height={200}
                              className="h-full w-full rounded-lg object-contain"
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
                                PNG, JPG, WEBP up to 5MB
                              </p>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading || !watchedFiles || watchedFiles.length === 0}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <ImageIcon className="mr-2 h-4 w-4" />
                  )}
                  Analyze Image
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              Deepfake analysis results will be shown here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-grow items-center justify-center">
            {isLoading && (
              <div className="flex h-full w-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">
                    Analyzing image...
                  </p>
                </div>
              </div>
            )}
            {!isLoading && !analysisResult && (
              <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-8">
                <div className="text-center">
                  <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your results will be displayed once analysis is complete.
                  </p>
                </div>
              </div>
            )}
            {analysisResult && (
              <div className="w-full space-y-4">
                <div>
                  <div className="mb-2 flex justify-between font-medium">
                    <span>Manipulation Confidence</span>
                    <span
                      className={
                        isDeepfake ? 'text-destructive' : 'text-green-600'
                      }
                    >{`${Math.round(confidenceScore)}%`}</span>
                  </div>
                  <Progress
                    value={confidenceScore}
                    className={isDeepfake ? 'h-3 [&>div]:bg-destructive' : 'h-3 [&>div]:bg-green-500'}
                  />
                </div>
                <Alert variant={isDeepfake ? 'destructive' : 'default'}>
                  {isDeepfake ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {isDeepfake
                      ? 'Deepfake Characteristics Detected'
                      : 'Image Appears to be Authentic'}
                  </AlertTitle>
                  <AlertDescription>
                    {analysisResult.explanation}
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
