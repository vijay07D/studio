'use client';

import {
  AlertCircle,
  FlaskConical,
  Info,
  Loader2,
  Mail,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Users,
  XCircle,
  Search,
} from 'lucide-react';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, LabelList } from 'recharts';
import { formatDistanceToNow } from 'date-fns';

import type { AnalyzeMessageOutput } from '@/ai/flows/analyze-message-for-scam';
import { analyzeMessageForScam } from '@/ai/flows/analyze-message-for-scam';
import { PageHeader } from '@/components/page-header';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { MOCK_MESSAGES } from '@/lib/mock-scams';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';


const chartConfig = {
  threats: {
    label: 'Threats',
    color: 'hsl(var(--destructive))',
  },
};

const manualAnalysisSchema = z.object({
  content: z
    .string()
    .min(10, { message: 'Please enter at least 10 characters to analyze.' })
    .max(2000, { message: 'Message cannot be longer than 2000 characters.' }),
});

type MessageWithAnalysis = (typeof MOCK_MESSAGES)[0] & {
  analysis?: AnalyzeMessageOutput;
  isLoading: boolean;
  error?: boolean;
};

const SourceIcon = ({ source }: { source: string }) => {
  switch (source) {
    case 'email':
      return <Mail className="h-5 w-5 text-muted-foreground" />;
    case 'sms':
      return <MessageSquare className="h-5 w-5 text-muted-foreground" />;
    case 'social-media':
      return <Users className="h-5 w-5 text-muted-foreground" />;
    case 'whatsapp':
        return <MessageSquare className="h-5 w-5 text-muted-foreground" />;
    default:
      return <Smartphone className="h-5 w-5 text-muted-foreground" />;
  }
};

// Utility function to introduce a delay
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function DashboardPage() {
  const [messages, setMessages] = useState<MessageWithAnalysis[]>(() => 
    MOCK_MESSAGES.map((msg) => ({
      ...msg,
      isLoading: false, 
      error: false,
    })).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  );
  const [manualAnalysisResult, setManualAnalysisResult] = useState<AnalyzeMessageOutput | null>(null);
  const [isManualLoading, setIsManualLoading] = useState(false);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof manualAnalysisSchema>>({
    resolver: zodResolver(manualAnalysisSchema),
    defaultValues: {
      content: '',
    },
  });
  
  useEffect(() => {
    const analyzeAllMessages = async () => {
      for (const messageToAnalyze of messages) {
        if (!messageToAnalyze.analysis && !messageToAnalyze.error) {
          setMessages(prev => prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: true } : m));
          try {
            const result = await analyzeMessageForScam({
              messageContent: messageToAnalyze.content,
              sourceApp: messageToAnalyze.source,
              sender: messageToAnalyze.sender,
            });
            setMessages(prev => 
              prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: false, analysis: result } : m)
            );
          } catch (error) {
            console.error(`Error analyzing message ${messageToAnalyze.id}:`, error);
            setMessages(prev => 
              prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: false, error: true } : m)
            );
             toast({
              variant: 'destructive',
              title: 'Analysis Failed',
              description: 'An API error occurred. Please check your quota.',
            });
          }
          // Wait for a second before the next API call to respect rate limits
          await sleep(1200); 
        }
      }
    };

    analyzeAllMessages();
    // We only want this to run once on mount, so we pass an empty dependency array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const chartData = useMemo(() => {
    const threatsBySource: Record<string, number> = { Email: 0, SMS: 0, 'Social Media': 0, Other: 0};
    messages.forEach(msg => {
      if (msg.analysis?.isScam) {
        if (msg.source === 'email') threatsBySource.Email++;
        else if (msg.source === 'sms') threatsBySource.SMS++;
        else if (msg.source === 'social-media' || msg.source === 'whatsapp') threatsBySource['Social Media']++;
        else threatsBySource.Other++;
      }
    });
    return [
      { source: 'Email', threats: threatsBySource.Email },
      { source: 'SMS', threats: threatsBySource.SMS },
      { source: 'Social', threats: threatsBySource['Social Media'] },
      { source: 'Other', threats: threatsBySource.Other },
    ].filter(d => d.threats > 0);
  }, [messages]);

  async function onManualSubmit(values: z.infer<typeof manualAnalysisSchema>) {
    setIsManualLoading(true);
    setManualAnalysisResult(null);
    try {
      const result = await analyzeMessageForScam({
        messageContent: values.content,
        sourceApp: 'manual-input',
      });
      setManualAnalysisResult(result);
    } catch (error) {
      console.error('Error in manual analysis:', error);
       toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'An unexpected error occurred during analysis. Please try again.',
      });
    } finally {
      setIsManualLoading(false);
    }
  }

  const { scams, safe, analyzedCount } = useMemo(() => {
    const analyzedMessages = messages.filter(m => m.analysis);
    return {
      scams: analyzedMessages.filter(m => m.analysis?.isScam).length,
      safe: analyzedMessages.filter(m => !m.analysis?.isScam).length,
      analyzedCount: analyzedMessages.length,
    }
  }, [messages]);


  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Your central hub for real-time scam detection and analysis."
      />

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scams Detected</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{scams}</div>
              <p className="text-xs text-muted-foreground">
                From {analyzedCount} analyzed messages
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Safe Messages</CardTitle>
              <ShieldCheck className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{safe}</div>
              <p className="text-xs text-muted-foreground">
                From {analyzedCount} analyzed messages
              </p>
            </CardContent>
          </Card>
          <Card className="col-span-full lg:col-span-2 bg-primary/10">
            <CardHeader className="flex-row items-center gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <FlaskConical className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Test Your Skills</CardTitle>
                <CardDescription>
                  Try our mock scam simulation to see if you can spot a fake.
                </CardDescription>
              </div>
            </CardHeader>
            <CardFooter>
              <Button asChild variant="outline" className='bg-background'>
                <Link href="/simulation">Start Simulation</Link>
              </Button>
            </CardFooter>
          </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Real-time Message Feed</CardTitle>
            <CardDescription>
              Incoming messages from your connected apps. Click "Analyze" to check for threats.
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[600px] overflow-y-auto">
            <Table>
              <TableHeader className='sticky top-0 bg-card'>
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead className="w-[180px]">From</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead className="w-[150px] text-center">Category</TableHead>
                  <TableHead className="w-[150px] text-right">Status</TableHead>
                  <TableHead className="w-[120px] text-right">Received</TableHead>
                  <TableHead className="w-[120px] text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No messages to display.
                    </TableCell>
                  </TableRow>
                ) : (
                  messages.map((message) => {
                    const analysis = message.analysis;
                    return (
                      <TableRow key={message.id}>
                        <TableCell>
                          <SourceIcon source={message.source} />
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="truncate">{message.sender}</div>
                          <div className="text-xs text-muted-foreground truncate">{message.title}</div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">
                          {message.content}
                        </TableCell>
                        <TableCell className="text-center">
                           {analysis?.isScam ? (
                            <span className="font-medium text-destructive">{analysis.scamCategory || 'Uncategorized'}</span>
                          ) : (
                            <span className='text-muted-foreground'>-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {message.isLoading ? (
                            <div className="flex items-center justify-end gap-2 text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Analyzing...</span>
                            </div>
                          ) : message.error ? (
                            <div className="flex items-center justify-end gap-2 text-destructive">
                              <XCircle className="h-4 w-4" />
                              <span>Analysis Failed</span>
                            </div>
                          ) : analysis?.isScam ? (
                            <div className="flex items-center justify-end gap-2 text-destructive">
                              <AlertCircle className="h-4 w-4" />
                              <span>Risk Detected</span>
                            </div>
                          ) : analysis ? (
                            <div className="flex items-center justify-end gap-2 text-green-600">
                              <ShieldCheck className="h-4 w-4" />
                              <span>Safe</span>
                            </div>
                          ) : (
                             <div className="flex items-center justify-end gap-2 text-muted-foreground">
                              <span>Not Scanned</span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-center">
                          {analysis ? (
                             <Dialog open={activeDialog === message.id} onOpenChange={(isOpen) => !isOpen && setActiveDialog(null)}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => setActiveDialog(message.id)}>
                                  <Info className="mr-2 h-4 w-4" /> View
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Analysis for "{message.title}"</DialogTitle>
                                  <DialogDescription>
                                    From: {message.sender}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <Alert variant={analysis.isScam ? 'destructive' : 'default'}>
                                    {analysis.isScam ? <AlertCircle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                                    <AlertTitle>
                                      {analysis.isScam ? `Potential Scam: ${analysis.scamCategory}` : 'Message Appears to be Safe'}
                                    </AlertTitle>
                                    <AlertDescription>
                                      {analysis.explanation}
                                    </AlertDescription>
                                  </Alert>
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="text-base">Original Message</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <p className="text-sm text-muted-foreground">{message.content}</p>
                                    </CardContent>
                                  </Card>
                                </div>
                              </DialogContent>
                            </Dialog>
                          ) : (
                            <Button variant="outline" size="sm" disabled={true}>
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </Button>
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
        <div className="space-y-6">
            <Card>
            <CardHeader>
                <CardTitle>Threats by Source</CardTitle>
                <CardDescription>
                Breakdown of detected threats from your connected accounts.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {chartData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
                        barSize={32}
                        >
                        <CartesianGrid horizontal={false} />
                        <YAxis
                            dataKey="source"
                            type="category"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        />
                        <XAxis dataKey="threats" type="number" hide />
                        <ChartTooltip
                            cursor={{ fill: 'hsl(var(--accent))' }}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="threats" radius={[0, 4, 4, 0]} fill="var(--color-threats)">
                            <LabelList 
                                dataKey="threats" 
                                position="right"
                                offset={8}
                                className="fill-foreground font-medium"
                                fontSize={12}
                            />
                        </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    </ChartContainer>
                ) : (
                    <div className="flex h-[250px] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                    <ShieldCheck className="h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-sm text-muted-foreground">Scan messages to see results.</p>
                    </div>
                )}
            </CardContent>
            </Card>
            <Card>
            <CardHeader>
                <CardTitle>Manual Threat Analysis</CardTitle>
                <CardDescription>
                Paste any text to check it for potential scams.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onManualSubmit)} className="space-y-4">
                    <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="sr-only">Message Content</FormLabel>
                        <FormControl>
                            <Textarea
                            {...field}
                            placeholder="e.g., 'Click here to claim your free prize...'"
                            className="min-h-[100px] text-base"
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" disabled={isManualLoading} className="w-full">
                    {isManualLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Search className="mr-2 h-4 w-4" />
                    )}
                    Analyze Text
                    </Button>
                </form>
                </Form>
                {isManualLoading && (
                <div className="flex items-center justify-center pt-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="ml-4 text-muted-foreground">Analyzing content...</p>
                </div>
                )}
                {manualAnalysisResult && (
                <div className="pt-4">
                    <Alert variant={manualAnalysisResult.isScam ? 'destructive' : 'default'}>
                        {manualAnalysisResult.isScam ? <AlertCircle /> : <ShieldCheck />}
                        <AlertTitle>
                        {manualAnalysisResult.isScam
                            ? `Potential Scam Detected: ${manualAnalysisResult.scamCategory || 'Uncategorized'}`
                            : 'This Content Appears to be Safe'}
                        </AlertTitle>
                        <AlertDescription>
                        {manualAnalysisResult.explanation}
                        </AlertDescription>
                    </Alert>
                </div>
                )}
            </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
