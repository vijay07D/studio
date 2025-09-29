'use client';

import {
  AlertCircle,
  Info,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Users,
  XCircle,
} from 'lucide-react';
import { useState, useCallback, useEffect, useMemo } from 'react';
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
import { MOCK_MESSAGES } from '@/lib/mock-scams';
import { useToast } from '@/hooks/use-toast';

const chartConfig = {
  threats: {
    label: 'Threats',
    color: 'hsl(var(--destructive))',
  },
};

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

export default function DashboardPage() {
  const [messages, setMessages] = useState<MessageWithAnalysis[]>([]);
  const [activeDialogMessage, setActiveDialogMessage] = useState<MessageWithAnalysis | null>(null);
  const { toast } = useToast();

  const handleAnalyze = useCallback(async (messageToAnalyze: MessageWithAnalysis) => {
    // Prevent re-analyzing
    if (messageToAnalyze.analysis) return;
  
    // Set loading state for the specific message
    setMessages(prev => 
      prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: true, error: false } : m)
    );
  
    try {
      const result = await analyzeMessageForScam({
        messageContent: messageToAnalyze.content,
        sourceApp: messageToAnalyze.source,
        sender: messageToAnalyze.sender,
      });

      setMessages(prev => 
        prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: false, analysis: result } : m)
      );

      if (result.isScam) {
        toast({
          variant: 'destructive',
          title: `Threat Detected: ${result.scamCategory}`,
          description: result.explanation.substring(0, 100) + '...',
        });
      } else {
        toast({
          variant: 'success',
          title: 'Message is Safe',
          description: `Message from ${messageToAnalyze.sender} appears to be safe.`,
        });
      }

    } catch (error) {
      console.error(`Error analyzing message ${messageToAnalyze.id}:`, error);
      setMessages(prev => 
        prev.map(m => m.id === messageToAnalyze.id ? { ...m, isLoading: false, error: true } : m)
      );
    }
  }, [toast]);

  useEffect(() => {
    const scamMessages = MOCK_MESSAGES.filter(m => m.isScam);
    const safeMessages = MOCK_MESSAGES.filter(m => !m.isScam);
    
    const orderedMessages = [];
    let scamIndex = 0;
    let safeIndex = 0;

    // Create a list of 2 threats, 1 safe, repeating
    for (let i = 0; i < MOCK_MESSAGES.length; i++) {
      if (i % 3 === 2) { // Every 3rd message
        if (safeIndex < safeMessages.length) {
          orderedMessages.push(safeMessages[safeIndex++]);
        } else if (scamIndex < scamMessages.length) {
          orderedMessages.push(scamMessages[scamIndex++]);
        }
      } else {
        if (scamIndex < scamMessages.length) {
          orderedMessages.push(scamMessages[scamIndex++]);
        } else if (safeIndex < safeMessages.length) {
          orderedMessages.push(safeMessages[safeIndex++]);
        }
      }
    }


    const initialMessages = orderedMessages.map(m => ({
      ...m,
      isLoading: false, 
      error: false,
      timestamp: new Date().toISOString()
    })).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setMessages(initialMessages);

    initialMessages.forEach(msg => {
      handleAnalyze(msg);
    });
  }, [handleAnalyze]);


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

  const { analyzedCount, scams, safe } = useMemo(() => {
    const analyzedMessages = messages.filter(m => m.analysis);
    const scams = analyzedMessages.filter(m => m.analysis?.isScam).length;
    const safe = analyzedMessages.filter(m => !m.analysis?.isScam).length;
    return { analyzedCount: analyzedMessages.length, scams, safe };
  }, [messages]);


  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Your central hub for real-time scam detection and analysis."
      />

       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Analyzed</CardTitle>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                className="h-4 w-4 text-muted-foreground"
              >
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyzedCount}</div>
              <p className="text-xs text-muted-foreground">
                messages scanned in real-time
              </p>
            </CardContent>
          </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Real-time Message Feed</CardTitle>
            <CardDescription>
              Incoming messages from your connected apps are analyzed automatically.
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
                  <TableHead className="w-[120px] text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <div className='flex items-center justify-center'>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Waiting for incoming messages...
                      </div>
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
                            analysis ? <span className="text-muted-foreground">-</span> : null
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                           {message.isLoading ? (
                            <div className="flex items-center justify-end gap-2 text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Scanning...</span>
                            </div>
                          ) : message.error ? (
                            <div className="flex items-center justify-end gap-2 text-destructive">
                              <XCircle className="h-4 w-4" />
                              <span>Failed</span>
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
                          ) : null }
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-center">
                          {analysis ? (
                             <Dialog open={activeDialogMessage?.id === message.id} onOpenChange={(isOpen) => !isOpen && setActiveDialogMessage(null)}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => setActiveDialogMessage(message)}>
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
                            <Button variant="ghost" size="sm" onClick={() => handleAnalyze(message)} disabled={message.isLoading}>
                               {message.isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                               ) : message.error ? (
                                <RefreshCw className="mr-2 h-4 w-4" />
                               ) : (
                                <ShieldCheck className="mr-2 h-4 w-4" />
                               )}
                              {message.error ? 'Retry' : 'Analyze'}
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
        </div>
      </div>
    </main>
  );
}
