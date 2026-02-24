'use client';

import { useState } from 'react';
import { AlertTriangle, MapPin, TrendingUp, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const INITIAL_REPORTS = [
  { id: 1, type: 'Financial Fraud', city: 'San Francisco', description: 'Fake crypto wallet airdrop link circulating via Twitter DM.', timestamp: '1h ago' },
  { id: 2, type: 'Impersonation', city: 'London', description: 'Someone posing as bank support calling from local numbers.', timestamp: '3h ago' },
  { id: 3, type: 'Social Engineering', city: 'Mumbai', description: 'Fake job offers via WhatsApp requiring initial deposit.', timestamp: '5h ago' },
];

export default function ReportsPage() {
  const { toast } = useToast();
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [newReport, setNewReport] = useState({ type: '', city: '', description: '' });

  const handleReport = () => {
    const report = {
      ...newReport,
      id: Date.now(),
      timestamp: 'Just now'
    };
    setReports([report, ...reports]);
    toast({
      variant: 'success',
      title: 'Report Submitted',
      description: 'Your report has been shared with the community.',
    });
    setNewReport({ type: '', city: '', description: '' });
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <PageHeader 
          title="Community Reports" 
          description="Crowdsourced intelligence for the latest active scam vectors." 
        />
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-destructive hover:bg-destructive/90 text-white">
              <Plus className="mr-2 h-4 w-4" /> Report a Scam
            </Button>
          </DialogTrigger>
          <DialogContent className="border-primary/20 bg-card">
            <DialogHeader>
              <DialogTitle>Report Malicious Activity</DialogTitle>
              <DialogDescription>Your contribution helps protect the entire community.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Scam Type</Label>
                <Input placeholder="e.g., Phishing, Job Fraud" value={newReport.type} onChange={e => setNewReport({...newReport, type: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>City / Location</Label>
                <Input placeholder="e.g., Chicago, IL" value={newReport.city} onChange={e => setNewReport({...newReport, city: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea placeholder="Describe the scam method..." value={newReport.description} onChange={e => setNewReport({...newReport, description: e.target.value})} />
              </div>
              <Button className="w-full bg-destructive" onClick={handleReport}>Submit Anonymously</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10 border-primary/20" placeholder="Search reports by city or type..." />
          </div>
          
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {reports.map(report => (
                <Card key={report.id} className="border-primary/10 bg-card/40">
                  <CardHeader className="flex flex-row items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        <CardTitle className="text-base">{report.type}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {report.city}
                        <Badge variant="outline" className="ml-2 text-[10px] uppercase">{report.timestamp}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">{report.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/10 bg-card/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-destructive" /> Hot Zones
              </CardTitle>
              <CardDescription>Cities with highest report volumes today.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { city: 'London', reports: 42, color: 'bg-destructive' },
                { city: 'New York', reports: 38, color: 'bg-destructive/80' },
                { city: 'San Francisco', reports: 25, color: 'bg-destructive/60' },
                { city: 'Sydney', reports: 12, color: 'bg-destructive/40' },
              ].map(zone => (
                <div key={zone.city} className="flex items-center justify-between">
                  <span className="text-sm">{zone.city}</span>
                  <div className="flex items-center gap-2">
                    <div className={`h-2 w-24 rounded-full bg-muted overflow-hidden`}>
                      <div className={`h-full ${zone.color}`} style={{ width: `${(zone.reports / 50) * 100}%` }} />
                    </div>
                    <span className="text-xs font-mono">{zone.reports}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}