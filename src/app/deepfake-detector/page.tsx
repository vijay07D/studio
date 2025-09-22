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
import { useState, useRef, useEffect } from 'react';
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
  CardFooter,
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
import { MOCK_IMAGES } from '@/lib/mock-deepfakes';
import { readFileAsDataURL } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';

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

type ImageWithAnalysis = (typeof MOCK_IMAGES)[0] & {
  analysis?: AnalyzeImageForDeepfakeOutput;
  isLoading: boolean;
};

export default function DeepfakeDetectorPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeImageForDeepfakeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mockImages, setMockImages] = useState<ImageWithAnalysis[]>([]);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      image: undefined,
    },
  });

  const { register, handleSubmit, watch, setValue } = form;
  const watchedFiles = watch('image');

  useEffect(() => {
    const initialImages = MOCK_IMAGES.map((img) => ({
      ...img,
      isLoading: false,
      analysis: undefined,
    }));
    setMockImages(initialImages);
  }, []);

  const handleAnalyzeMockImage = async (mockImage: ImageWithAnalysis) => {
    if (mockImage.analysis) {
      setAnalysisResult(mockImage.analysis);
      setActiveDialog(mockImage.id);
      return;
    }

    setAnalysisResult(null);
    setIsLoading(true);
    setActiveDialog(mockImage.id);

    try {
      const result = await analyzeImageForDeepfake({
        photoDataUri: mockImage.imageUrl,
      });
      setAnalysisResult(result);
      setMockImages((prev) =>
        prev.map((img) =>
          img.id === mockImage.id
            ? { ...img, analysis: result, isLoading: false }
            : img
        )
      );
    } catch (error) {
      console.error('Error analyzing mock image:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the mock image. Please try again.',
      });
      setActiveDialog(null);
    } finally {
      setIsLoading(false);
    }
  };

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
      // Open dialog for custom upload
      setActiveDialog('custom-upload');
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

  const renderAnalysisResult = (
    result: AnalyzeImageForDeepfakeOutput | null
  ) => {
    if (!result) return null;

    const confidenceScore = result.confidenceScore * 100;
    const isDeepfake = result.isDeepfake;

    return (
      <div className="w-full space-y-4">
        <div>
          <div className="mb-2 flex justify-between font-medium">
            <span>Manipulation Confidence</span>
            <span className={isDeepfake ? 'text-destructive' : 'text-green-600'}>
              {`${Math.round(confidenceScore)}%`}
            </span>
          </div>
          <Progress
            value={confidenceScore}
            className={
              isDeepfake ? 'h-3 [&>div]:bg-destructive' : 'h-3 [&>div]:bg-green-500'
            }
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
          <AlertDescription>{result.explanation}</AlertDescription>
        </Alert>
      </div>
    );
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Deepfake Detector"
        description="Upload an image to analyze it for signs of deepfake manipulation, or try analyzing one of our examples."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload Custom Image</CardTitle>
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
                <Button
                  type="submit"
                  disabled={isLoading || !watchedFiles || watchedFiles.length === 0}
                >
                  {isLoading && activeDialog === 'custom-upload' ? (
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
        <Dialog
          open={activeDialog === 'custom-upload'}
          onOpenChange={(isOpen) => !isOpen && setActiveDialog(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Custom Image Analysis</DialogTitle>
            </DialogHeader>
            {isLoading ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : (
              renderAnalysisResult(analysisResult)
            )}
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Analysis Examples</CardTitle>
          <CardDescription>
            Click on any image below to run a deepfake analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mockImages.map((image) => (
            <Dialog
              key={image.id}
              open={activeDialog === image.id}
              onOpenChange={(isOpen) => !isOpen && setActiveDialog(null)}
            >
              <DialogTrigger asChild>
                <Card
                  className="group cursor-pointer overflow-hidden"
                  onClick={() => handleAnalyzeMockImage(image)}
                >
                  <CardContent className="relative p-0">
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      width={400}
                      height={400}
                      className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </CardContent>
                  <CardFooter className="absolute bottom-0 z-10 p-4">
                    <p className="text-sm font-medium text-white">
                      {image.description}
                    </p>
                  </CardFooter>
                </Card>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Analysis for: "{image.description}"</DialogTitle>
                </DialogHeader>
                {isLoading ? (
                  <div className="flex h-48 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  renderAnalysisResult(analysisResult)
                )}
              </DialogContent>
            </Dialog>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}

    