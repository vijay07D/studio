'use client';

import { useState } from 'react';
import { AlertTriangle, MapPin, TrendingUp, Plus, Search, ShieldAlert } from 'lucide-react';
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
import { cn } from '@/lib/utils';

const INITIAL_REPORTS = [
  { id: 1, type: 'Financial Fraud', city: 'San Francisco', description: 'Fake crypto wallet airdrop link circulating via Twitter DM.', timestamp: '1h ago' },
  { id: 2, type: 'Impersonation', city: 'London', description: 'Someone posing as bank support calling from local numbers.', timestamp: '3h ago' },
  { id: 3, type: 'Social Engineering', city: 'Mumbai', description: 'Fake job offers via WhatsApp requiring initial deposit.', timestamp: '5h ago' },
];

export default function ReportsPage() {
  const { toast } = useToast();
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [newReport, setNewReport] = useState({ type: '', city: '', description: '' });
  const [open, setOpen] = useState(false);

  const handleReport = () => {
    if (!newReport.type || !newReport.city || !newReport.description) {
      toast({ variant: 'destructive', title: 'Missing Info', description: 'Please fill all fields.' });
      return;
    }
    const report = {
      ...newReport,
      id: Date.now(),
      timestamp: 'Just now'
    };
    setReports([report, ...reports]);
    toast({
      variant: 'success',
      title: 'Report Submitted',
      description: 'The threat has been cataloged in the global database.',
    });
    setNewReport({ type: '', city: '', description: '' });
    setOpen(false);
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <PageHeader 
          title="Community Intelligence" 
          description="Crowdsourced global data on active scam vectors and regional hot zones." 
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 h-11 px-6 font-bold rounded-xl">
              <Plus className="mr-2 h-4 w-4" /> Report Threat
            </Button>
          </DialogTrigger>
          <DialogContent className="border-none soft-shadow bg-white rounded-3xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">Submit Intelligence</DialogTitle>
              <DialogDescription className="font-medium text-muted-foreground">Help the community identify emerging malicious patterns.</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Scam Classification</Label>
                <Input placeholder="e.g., Phishing, Job Fraud" value={newReport.type} onChange={e => setNewReport({...newReport, type: e.target.value})} className="rounded-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Affected Location</Label>
                <Input placeholder="e.g., Chicago, IL" value={newReport.city} onChange={e => setNewReport({...newReport, city: e.target.value})} className="rounded-xl h-11" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Modus Operandi</Label>
                <Textarea placeholder="Describe the scam method..." value={newReport.description} onChange={e => setNewReport({...newReport, description: e.target.value})} className="rounded-xl min-h-[100px]" />
              </div>
              <Button className="w-full h-12 bg-primary text-white hover:bg-primary/90 rounded-xl font-bold shadow-lg shadow-primary/10" onClick={handleReport}>Submit Anonymous Report</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-secondary" />
            <Input className="pl-12 h-12 border-border focus:ring-secondary/20 transition-all rounded-xl font-medium soft-shadow bg-white" placeholder="Search intel by location or threat type..." />
          </div>
          
          <ScrollArea className="h-[650px] pr-4">
            <div className="space-y-4">
              {reports.map(report => (
                <Card key={report.id} className="border-none soft-shadow bg-white overflow-hidden transition-all hover:translate-y-[-2px]">
                  <div className="h-full w-1.5 bg-primary/20 absolute left-0 top-0" />
                  <CardHeader className="flex flex-row items-start justify-between pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-primary" />
                        <CardTitle className="text-base font-bold">{report.type}</CardTitle>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {report.city}</span>
                        <Badge variant="outline" className="border-muted text-[8px] h-4 rounded-md">{report.timestamp}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">{report.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="space-y-8">
          <Card className="border-none soft-shadow bg-white overflow-hidden">
            <div className="h-1 bg-secondary w-full" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5 text-secondary" /> Regional Hot Zones
              </CardTitle>
              <CardDescription className="font-medium">Active scam volumes by metropolitan area.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { city: 'London', reports: 42, color: 'bg-primary' },
                { city: 'New York', reports: 38, color: 'bg-primary/80' },
                { city: 'San Francisco', reports: 25, color: 'bg-primary/60' },
                { city: 'Sydney', reports: 12, color: 'bg-primary/40' },
              ].map(zone => (
                <div key={zone.city} className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                    <span>{zone.city}</span>
                    <span className="font-mono text-primary">{zone.reports} INTEL</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div className={cn("h-full", zone.color)} style={{ width: `${(zone.reports / 50) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none soft-shadow bg-accent p-6 rounded-3xl">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-secondary" />
              <h4 className="text-[10px] font-black uppercase text-secondary tracking-widest">Community Alert</h4>
            </div>
            <p className="text-xs text-muted-foreground font-medium leading-relaxed">
              We've seen a 30% increase in WhatsApp impersonation reports in the London area. Always verify identities through an alternate channel before transferring funds.
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}