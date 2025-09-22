'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  FlaskConical,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { z } from 'zod';

import type { AnalyzeMessageOutput } from '@/ai/flows/analyze-message-for-scam';
import { analyzeMessageForScam } from '@/ai/flows/analyze-message-for-scam';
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
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const formSchema = z.object({
  messageContent: z.string().min(10, 'Message must be at least 10 characters.'),
  sourceApp: z.string({ required_error: 'Please select a source.' }),
});

const chartData = [
  { source: 'Email', threats: 12, icon: Mail },
  { source: 'SMS', threats: 8, icon: MessageSquare },
  { source: 'Social', threats: 5, icon: Users },
  { source: 'Other', threats: 2, icon: Smartphone },
];

const chartConfig = {
  threats: {
    label: 'Threats',
    color: 'hsl(var(--destructive))',
  },
};

export default function DashboardPage() {
  const [analysisResult, setAnalysisResult] =
    useState<AnalyzeMessageOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      messageContent: '',
      sourceApp: 'sms',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeMessageForScam(values);
      setAnalysisResult(result);
    } catch (error) {
      console.error('Error analyzing message:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the message. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const trustScore = analysisResult
    ? (1 - analysisResult.scamProbability) * 100
    : 0;

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Your central hub for real-time scam detection and analysis."
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2 lg:col-span-2">
          <CardHeader>
            <CardTitle>Real-Time Scam Analyzer</CardTitle>
            <CardDescription>
              Enter any message content and select its source to check for
              potential scams.
            </CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="messageContent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message Content</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'Congratulations! You've won a new iPhone. Click here to claim...'"
                          className="min-h-[150px] resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sourceApp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source Application</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a source" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sms">SMS / Text Message</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="social-media">Social Media</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Analyze Message
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              Results from the scam analysis will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {isLoading && (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-muted-foreground">
                    Analyzing message...
                  </p>
                </div>
              </div>
            )}
            {!isLoading && !analysisResult && (
              <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50 p-8">
                <div className="text-center">
                  <ShieldCheck className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your results will be displayed once analysis is complete.
                  </p>
                </div>
              </div>
            )}
            {analysisResult && (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 flex justify-between font-medium">
                    <span>Trust Score</span>
                    <span
                      className={
                        trustScore > 70
                          ? 'text-green-600'
                          : trustScore > 40
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }
                    >{`${Math.round(trustScore)}%`}</span>
                  </div>
                  <Progress
                    value={trustScore}
                    className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:via-yellow-500 [&>div]:to-green-500"
                  />
                </div>
                <Alert variant={analysisResult.isScam ? 'destructive' : 'default'}>
                  {analysisResult.isScam ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {analysisResult.isScam
                      ? `Potential Scam Detected: ${
                          analysisResult.scamCategory || 'Uncategorized'
                        }`
                      : 'Message Appears to be Safe'}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Threats by Source</CardTitle>
            <CardDescription>
              Breakdown of detected threats in the last 30 days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="source"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value, index) => {
                      const Icon = chartData[index].icon;
                      return value;
                    }}
                  />
                  <YAxis />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="threats" fill="var(--color-threats)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="bg-primary/10">
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-primary/20 p-3">
              <FlaskConical className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Test Your Skills</CardTitle>
              <CardDescription>
                Ready to challenge yourself? Try our mock scam simulation to see if
                you can spot a fake.
              </CardDescription>
            </div>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="outline">
              <Link href="/simulation">Start Simulation</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
