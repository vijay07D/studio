'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  AlertCircle, 
  ShieldCheck, 
  Activity, 
  ShieldAlert, 
  Clock,
  MessageSquare,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Smartphone,
  MessageCircle,
  Send,
  Filter,
  ArrowRight
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CyberReportModal } from '@/components/cyber-report-modal';

type Platform = 'SMS' | 'Email' | 'WhatsApp' | 'Telegram';

const MESSAGE_TEMPLATES = [
  { text: "URGENT: Your account access has been limited. Please click here to verify: https://bank-verify.xyz/secure", platform: "SMS", sender: "Unknown Bank" },
  { text: "Hey! Are we still on for lunch tomorrow at 12:30? Let me know!", platform: "WhatsApp", sender: "Sarah Miller" },
  { text: "FedEx: Your package tracking #98234 is delayed. Verify delivery address immediately: http://fedex-update.net", platform: "SMS", sender: "FedEx Alert" },
  { text: "Netflix: Your payment was declined. Update your billing information to keep watching: http://netflix-billing.io", platform: "Email", sender: "Netflix Billing" },
  { text: "Don't forget the team meeting starts in 15 minutes. See you in the conference room!", platform: "Telegram", sender: "Team Lead" },
  { text: "CONGRATULATIONS! You've won a $1,000 Amazon Gift Card. Claim your prize here: https://win-prizes-now.com", platform: "WhatsApp", sender: "+1-882-0192" },
  { text: "Your OTP for login is 884291. Do not share this with anyone for security purposes.", platform: "SMS", sender: "Security Service" },
  { text: "Hi, this is Maria from HR. Can you send me your bank details for the payroll update?", platform: "Email", sender: "Maria HR" },
  { text: "The quarterly report is ready for your review. Please see the attached document on the shared drive.", platform: "Email", sender: "Finance Dept" },
  { text: "ALERT: Unusual login attempt from a new location (Kyiv, UA). If this wasn't you, secure account: http://security-check.co", platform: "Telegram", sender: "Cloud Guard" }
];

type AnalyzedMessage = {
  id: string;
  text: string;
  platform: Platform;
  sender: string;
  score: number;
  risk: 'Safe' | 'Suspicious' | 'High Risk';
  explanation: string;
  timestamp: string;
  isScanning: boolean;
};

const platformConfig = {
  SMS: { icon: Smartphone, color: 'bg-blue-600', textColor: 'text-blue-600', badge: 'bg-blue-50 text-blue-600 border-blue-200' },
  Email: { icon: Mail, color: 'bg-orange-400', textColor: 'text-orange-600', badge: 'bg-orange-50 text-orange-600 border-orange-200' },
  WhatsApp: { icon: MessageCircle, color: 'bg-green-600', textColor: 'text-green-600', badge: 'bg-green-50 text-green-600 border-green-200' },
  Telegram: { icon: Send, color: 'bg-sky-400', textColor: 'text-sky-600', badge: 'bg-sky-50 text-sky-600 border-sky-200' },
};

export default function DashboardPage() {
  const [messages, setMessages] = useState<AnalyzedMessage[]>([]);
  const [stats, setStats] = useState({ total: 0, highRisk: 0, suspicious: 0 });
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [reportTarget, setReportTarget] = useState<AnalyzedMessage | null>(null);

  const calculateTrustScore = (text: string) => {
    const suspiciousWords = ['urgent', 'otp', 'verify', 'click now', 'limited offer', 'gift card', 'win', 'prize', 'bank details', 'verify', 'immediately', 'delayed'];
    const lowerText = text.toLowerCase();
    let penalty = 0;
    const foundWords = suspiciousWords.filter(word => lowerText.includes(word));
    
    penalty += foundWords.length * 20;
    if (foundWords.length > 2) penalty += 20;
    if (lowerText.includes('http')) penalty += 15;

    const score = Math.max(0, 100 - penalty);
    
    let risk: 'Safe' | 'Suspicious' | 'High Risk' = 'Safe';
    if (score < 40) risk = 'High Risk';
    else if (score < 75) risk = 'Suspicious';

    const explanation = risk === 'Safe' 
      ? "Linguistic patterns indicate standard communication behavior."
      : `Flagged for: ${foundWords.join(', ')} and suspicious URL redirect markers.`;

    return { score, risk, explanation };
  };

  const addMessage = () => {
    const template = MESSAGE_TEMPLATES[Math.floor(Math.random() * MESSAGE_TEMPLATES.length)];
    const newMessage: AnalyzedMessage = {
      id: Math.random().toString(36).substr(2, 9),
      text: template.text,
      platform: template.platform as Platform,
      sender: template.sender,
      score: 0,
      risk: 'Safe',
      explanation: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isScanning: true
    };

    setMessages(prev => [newMessage, ...prev].slice(0, 50));

    setTimeout(() => {
      const { score, risk, explanation } = calculateTrustScore(template.text);
      setMessages(prev => prev.map(m => 
        m.id === newMessage.id ? { ...m, score, risk, explanation, isScanning: false } : m
      ));
      
      setStats(prev => ({
        total: prev.total + 1,
        highRisk: prev.highRisk + (risk === 'High Risk' ? 1 : 0),
        suspicious: prev.suspicious + (risk === 'Suspicious' ? 1 : 0)
      }));
    }, 1800);
  };

  useEffect(() => {
    const interval = setInterval(addMessage, 5000);
    addMessage();
    return () => clearInterval(interval);
  }, []);

  const filteredMessages = useMemo(() => {
    if (platformFilter === 'all') return messages;
    return messages.filter(m => m.platform === platformFilter);
  }, [messages, platformFilter]);

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <PageHeader 
          title="Security Monitoring" 
          description="Live real-time message interception and trust analysis across all platforms."
        />
        <Badge variant="outline" className="h-10 border-secondary/20 bg-secondary/5 text-secondary font-bold tracking-tight px-4 rounded-full">
          <Activity className="mr-2 h-4 w-4 animate-pulse" /> SYSTEM ACTIVE: LIVE STREAM
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-none soft-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Messages Analyzed</CardTitle>
            <MessageSquare className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold tracking-tight text-foreground">{stats.total}</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold">REAL-TIME FEED DATA</p>
          </CardContent>
        </Card>
        <Card className="border-none soft-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">High Risk Detected</CardTitle>
            <ShieldAlert className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold tracking-tight text-primary">{stats.highRisk}</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold">THREAT MITIGATION ACTIVE</p>
          </CardContent>
        </Card>
        <Card className="border-none soft-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Suspicious Flagged</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-extrabold tracking-tight text-orange-500">{stats.suspicious}</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold">REQUIRES MANUAL REVIEW</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none soft-shadow overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg">Live Message Feed</CardTitle>
                <CardDescription>Continuous analysis of incoming communications.</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                  <SelectTrigger className="w-[140px] h-9 text-xs rounded-xl font-bold">
                    <SelectValue placeholder="All Platforms" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl font-bold text-xs">
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="SMS">SMS</SelectItem>
                    <SelectItem value="Email">Email</SelectItem>
                    <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                    <SelectItem value="Telegram">Telegram</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[550px]">
              <div className="divide-y divide-border/50">
                {filteredMessages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full p-20 text-muted-foreground italic">
                    <Clock className="h-10 w-10 mb-4 opacity-10" />
                    No messages match this filter...
                  </div>
                )}
                {filteredMessages.map(msg => {
                  const plat = platformConfig[msg.platform];
                  const PlatformIcon = plat.icon;
                  return (
                    <div key={msg.id} className={cn(
                      "p-6 transition-all relative overflow-hidden",
                      msg.isScanning && "animate-scanning bg-secondary/5"
                    )}>
                      <div className="flex items-start justify-between gap-6">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className={cn("text-[10px] h-6 font-black uppercase tracking-widest px-2 rounded-lg", plat.badge)}>
                              <PlatformIcon className="mr-1.5 h-3 w-3" /> {msg.platform}
                            </Badge>
                            <span className="text-xs font-black text-foreground/80">{msg.sender}</span>
                            <span className="text-[10px] font-bold text-muted-foreground ml-auto sm:ml-0">{msg.timestamp}</span>
                          </div>
                          <p className={cn(
                            "text-sm font-medium leading-relaxed",
                            msg.isScanning ? "text-muted-foreground italic" : "text-foreground"
                          )}>
                            "{msg.text}"
                          </p>
                          {!msg.isScanning && (
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 animate-in fade-in slide-in-from-left-2 duration-300">
                              <div className="flex items-center gap-2">
                                <Badge className={cn(
                                  "text-[10px] h-5 font-black uppercase tracking-tight px-2",
                                  msg.risk === 'Safe' ? 'bg-secondary text-white' : 
                                  msg.risk === 'Suspicious' ? 'bg-orange-500 text-white' : 'bg-primary text-white'
                                )}>
                                  {msg.risk}
                                </Badge>
                                <span className="text-[10px] font-medium text-muted-foreground italic">
                                  AI Explanation: {msg.explanation}
                                </span>
                              </div>
                              
                              {msg.risk === 'High Risk' && (
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="h-7 text-[10px] font-black border-primary/30 text-primary hover:bg-primary/5 rounded-lg px-2"
                                  onClick={() => setReportTarget(msg)}
                                >
                                  <AlertTriangle className="mr-1 h-3 w-3" /> Report to Cyber Cell
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          {msg.isScanning ? (
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-secondary animate-pulse uppercase">Scanning...</p>
                              <div className="h-10 w-10 border-2 border-secondary/20 border-t-secondary rounded-full animate-spin mx-auto" />
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase">Trust</p>
                              <div className={cn(
                                "text-3xl font-black tabular-nums",
                                msg.score >= 75 ? "text-secondary" : msg.score >= 40 ? "text-orange-500" : "text-primary"
                              )}>
                                {msg.score}%
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="border-none soft-shadow h-fit">
          <CardHeader className="bg-accent/30">
            <CardTitle className="text-lg">Risk Distribution</CardTitle>
            <CardDescription>Live threat classification metrics.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-primary flex items-center gap-2"><AlertTriangle className="h-3 w-3" /> High Risk</span>
                  <span>{messages.filter(m => !m.isScanning && m.risk === 'High Risk').length} alerts</span>
                </div>
                <Progress value={messages.length > 0 ? (messages.filter(m => m.risk === 'High Risk').length / messages.length) * 100 : 0} className="h-1.5 bg-muted" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-orange-500 flex items-center gap-2"><AlertCircle className="h-3 w-3" /> Suspicious</span>
                  <span>{messages.filter(m => !m.isScanning && m.risk === 'Suspicious').length} flagged</span>
                </div>
                <Progress value={messages.length > 0 ? (messages.filter(m => m.risk === 'Suspicious').length / messages.length) * 100 : 0} className="h-1.5 bg-muted" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-secondary flex items-center gap-2"><CheckCircle2 className="h-3 w-3" /> Safe Content</span>
                  <span>{messages.filter(m => !m.isScanning && m.risk === 'Safe').length} verified</span>
                </div>
                <Progress value={messages.length > 0 ? (messages.filter(m => m.risk === 'Safe').length / messages.length) * 100 : 0} className="h-1.5 bg-muted" />
              </div>
            </div>
            
            <div className="rounded-xl bg-secondary/5 border border-secondary/10 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-secondary" />
                <span className="text-xs font-bold text-secondary uppercase tracking-wider">AI Forensic Insight</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                The auto-scan engine is detecting a high volume of OTP-based phishing attempts in the current stream. Users are advised to never share verification codes.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <CyberReportModal 
        isOpen={!!reportTarget} 
        onClose={() => setReportTarget(null)} 
        message={reportTarget} 
      />
    </main>
  );
}
