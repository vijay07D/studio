'use client';

import {
  AlertCircle,
  FlaskConical,
  Loader2,
  Mail,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Twitter,
  Users,
  Warehouse,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { MOCK_MESSAGES } from '@/lib/mock-scams';
import Link from 'next/link';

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

type MessageWithAnalysis = (typeof MOCK_MESSAGES)[0] & {
  analysis?: AnalyzeMessageOutput;
  isLoading: boolean;
};

const SourceIcon = ({ source }: { source: string }) => {
  switch (source) {
    case 'email':
      return <Mail className="h-5 w-5 text-muted-foreground" />;
    case 'sms':
      return <MessageSquare className="h-5 w-5 text-muted-foreground" />;
    case 'social-media':
      return <Twitter className="h-5 w-5 text-muted-foreground" />;
    default:
      return <Smartphone className="h-5 w-5 text-muted-foreground" />;
  }
};

export default function DashboardPage() {
  const [messages, setMessages] = useState<MessageWithAnalysis[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const initialMessages = MOCK_MESSAGES.map((msg) => ({
      ...msg,
      isLoading: true,
    }));
    setMessages(initialMessages);

    const analyzeAll = async () => {
      for (const msg of MOCK_MESSAGES) {
        try {
          const result = await analyzeMessageForScam({
            messageContent: msg.content,
            sourceApp: msg.source,
            sender: msg.sender,
          });
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msg.id ? { ...m, analysis: result, isLoading: false } : m
            )
          );
        } catch (error) {
          console.error(`Error analyzing message ${msg.id}:`, error);
          toast({
            variant: 'destructive',
            title: 'Analysis Failed',
            description: `Could not analyze message: "${msg.title}".`,
          });
          setMessages((prev) =>
            prev.map((m) => (m.id === msg.id ? { ...m, isLoading: false } : m))
          );
        }
      }
    };
    analyzeAll();
  }, [toast]);

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Dashboard"
        description="Your central hub for real-time scam detection and analysis."
      />
      <div className="grid gap-6">
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Real-time Message Feed</CardTitle>
            <CardDescription>
              Incoming messages from your connected apps are analyzed automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead className="w-[180px]">From</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead className="w-[200px] text-center">Trust Score</TableHead>
                  <TableHead className="w-[150px] text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                      <p className='mt-2 text-sm text-muted-foreground'>Waiting for messages...</p>
                    </TableCell>
                  </TableRow>
                )}
                {messages.map((message) => {
                  const analysis = message.analysis;
                  const trustScore = analysis
                    ? (1 - analysis.scamProbability) * 100
                    : null;
                  return (
                    <TableRow key={message.id}>
                      <TableCell>
                        <SourceIcon source={message.source} />
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="truncate">{message.sender}</div>
                        <div className="text-xs text-muted-foreground truncate">{message.title}</div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {message.content}
                      </TableCell>
                      <TableCell className="text-center">
                        {message.isLoading ? (
                          <div className='flex items-center justify-center'><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
                        ) : trustScore !== null ? (
                          <div
                            className={`font-bold ${
                              trustScore > 70
                                ? 'text-green-600'
                                : trustScore > 40
                                ? 'text-yellow-600'
                                : 'text-red-600'
                            }`}
                          >{`${Math.round(trustScore)}%`}</div>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {message.isLoading ? (
                          <div className='flex items-center justify-end text-sm text-muted-foreground'>
                            Analyzing...
                          </div>
                        ) : analysis?.isScam ? (
                          <div className="flex items-center justify-end gap-2 text-destructive">
                            <AlertCircle className="h-4 w-4" />
                            <span>Risk Detected</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2 text-green-600">
                            <ShieldCheck className="h-4 w-4" />
                            <span>Safe</span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
                  <Bar
                    dataKey="threats"
                    fill="var(--color-threats)"
                    radius={4}
                  />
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
                Ready to challenge yourself? Try our mock scam simulation to see
                if you can spot a fake.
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
