'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  AlertCircle, 
  ShieldCheck, 
  Activity, 
  TrendingUp, 
  MapPin, 
  MessageCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const MOCK_STATS = {
  analyzed: 12842,
  scams: 412,
  reports: 89,
};

const TRENDING_SCAMS = [
  { type: 'Crypto Phishing', count: 42, color: 'text-red-500' },
  { type: 'Job Offer Fraud', count: 28, color: 'text-orange-500' },
  { type: 'Package Delivery', count: 19, color: 'text-yellow-500' },
];

const RECENT_FEED = [
  { id: 1, type: 'Phishing', location: 'New York', status: 'High Risk', time: '2m ago' },
  { id: 2, type: 'Safe', location: 'London', status: 'Verified', time: '5m ago' },
  { id: 3, type: 'Deepfake', location: 'Mumbai', status: 'Critical', time: '12m ago' },
  { id: 4, type: 'SMS Scam', location: 'Sydney', status: 'Suspected', time: '15m ago' },
];

export default function DashboardPage() {
  const [stats, setStats] = useState({ analyzed: 0, scams: 0, reports: 0 });

  useEffect(() => {
    // Simulated animated counters
    const interval = setInterval(() => {
      setStats(prev => ({
        analyzed: Math.min(MOCK_STATS.analyzed, prev.analyzed + 123),
        scams: Math.min(MOCK_STATS.scams, prev.scams + 5),
        reports: Math.min(MOCK_STATS.reports, prev.reports + 2),
      }));
    }, 20);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Intelligence Dashboard" 
          description="Global real-time scam surveillance and risk monitoring."
        />
        <Badge variant="outline" className="h-8 border-primary/50 text-primary animate-pulse-fast">
          <Activity className="mr-2 h-4 w-4" /> LIVE MONITORING
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-primary/20 bg-card/40 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Analyzed</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold neon-text-primary">{stats.analyzed.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from last hour</p>
          </CardContent>
        </Card>
        <Card className="border-destructive/20 bg-card/40 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Scams Blocked</CardTitle>
            <ShieldCheck className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent neon-text-accent">{stats.scams}</div>
            <p className="text-xs text-muted-foreground">Protecting 10k+ users</p>
          </CardContent>
        </Card>
        <Card className="border-accent/20 bg-card/40 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Reports</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{stats.reports}</div>
            <p className="text-xs text-muted-foreground">Community powered</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-primary/10 bg-card/30">
          <CardHeader>
            <CardTitle>Global Threat Intelligence Feed</CardTitle>
            <CardDescription>Real-time analysis stream from worldwide sources.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-4">
                {RECENT_FEED.map(item => (
                  <div key={item.id} className="flex items-center justify-between rounded-lg border border-primary/5 bg-primary/5 p-4 transition-colors hover:bg-primary/10">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${item.status === 'Verified' ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'}`}>
                        {item.status === 'Verified' ? <ShieldCheck className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.type} Detected</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" /> {item.location}
                          <Clock className="h-3 w-3 ml-2" /> {item.time}
                        </div>
                      </div>
                    </div>
                    <Badge variant={item.status === 'Verified' ? 'secondary' : 'destructive'} className="uppercase">
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="border-primary/10 bg-card/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Trending Threats
            </CardTitle>
            <CardDescription>Current most active scam vectors.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {TRENDING_SCAMS.map(scam => (
              <div key={scam.type} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{scam.type}</span>
                  <span className={scam.color}>{scam.count}% rise</span>
                </div>
                <Progress value={scam.count} className="h-1" />
              </div>
            ))}
            <div className="rounded-lg bg-primary/5 p-4 text-xs text-muted-foreground">
              <p className="font-semibold text-primary mb-1">AI INSIGHT</p>
              "Crypto Phishing" attempts have surged by 42% in the last 24 hours. Users are advised to double-check wallet permissions.
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}