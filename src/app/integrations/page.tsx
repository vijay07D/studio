'use client';

import { useState } from 'react';
import { 
  Mail, 
  MessageSquare, 
  MessageCircle, 
  Send, 
  CreditCard, 
  Smartphone, 
  CheckCircle2, 
  Plus, 
  ArrowRight,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const INTEGRATIONS = [
  {
    id: 'sms',
    name: 'SMS Gateway',
    description: 'Intercept and analyze incoming SMS traffic for regional fraud patterns.',
    icon: Smartphone,
    status: 'Not Connected',
  },
  {
    id: 'email',
    name: 'Gmail / Outlook',
    description: 'Secure OAuth ingestion for real-time phishing and spoofing detection.',
    icon: Mail,
    status: 'Not Connected',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    description: 'Monitor enterprise messaging channels for social engineering threats.',
    icon: MessageCircle,
    status: 'Not Connected',
  },
  {
    id: 'telegram',
    name: 'Telegram Bot',
    description: 'Real-time alert delivery and community threat report ingestion.',
    icon: Send,
    status: 'Not Connected',
  },
  {
    id: 'banking',
    name: 'Banking API',
    description: 'Direct integration with open banking protocols for transaction monitoring.',
    icon: CreditCard,
    status: 'Not Connected',
  },
  {
    id: 'upi',
    name: 'UPI Monitoring',
    description: 'Intercept malicious payment requests and unauthorized collect calls.',
    icon: Globe,
    status: 'Not Connected',
  }
];

export default function IntegrationsPage() {
  const { toast } = useToast();
  const [connections, setConnections] = useState<Record<string, string>>({});

  const handleConnect = (id: string) => {
    toast({
      variant: 'success',
      title: 'Integration module coming soon 🚀',
      description: 'Currently running in secure demo mode.',
    });
    
    setConnections(prev => ({
      ...prev,
      [id]: 'Demo Mode Active'
    }));
  };

  return (
    <main className="flex flex-1 flex-col gap-8 p-6 lg:p-10 max-w-7xl mx-auto w-full">
      <PageHeader 
        title="Platform Integrations" 
        description="Connect HawkEye with communication platforms for real-time threat monitoring." 
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {INTEGRATIONS.map((app) => {
          const status = connections[app.id] || app.status;
          const isActive = status === 'Demo Mode Active';

          return (
            <Card key={app.id} className="border-none soft-shadow bg-white overflow-hidden transition-all hover:translate-y-[-2px] group">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl transition-colors",
                    isActive ? "bg-secondary/10 text-secondary" : "bg-accent text-secondary"
                  )}>
                    <app.icon className="h-6 w-6" />
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "font-bold text-[10px] uppercase tracking-wider px-2 h-6 rounded-lg transition-colors",
                      isActive ? "bg-green-50 text-green-600 border-green-200" : "bg-muted/50 text-muted-foreground border-border"
                    )}
                  >
                    {status}
                  </Badge>
                </div>
                <CardTitle className="text-xl font-black">{app.name}</CardTitle>
                <CardDescription className="font-medium text-sm leading-relaxed">
                  {app.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Button 
                  onClick={() => handleConnect(app.id)}
                  disabled={isActive}
                  className={cn(
                    "w-full h-11 font-bold rounded-xl transition-all shadow-sm",
                    isActive 
                      ? "bg-green-50 text-green-600 hover:bg-green-50" 
                      : "bg-secondary text-white hover:bg-secondary/90 shadow-secondary/10"
                  )}
                >
                  {isActive ? (
                    <><CheckCircle2 className="mr-2 h-4 w-4" /> Connected</>
                  ) : (
                    <><Plus className="mr-2 h-4 w-4" /> Connect Platform</>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-2 mt-8">
        <Card className="border-none soft-shadow bg-accent/30 p-8 rounded-3xl border-2 border-dashed border-secondary/20">
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-secondary">Enterprise Integration Roadmap</h3>
              <p className="text-sm font-medium text-muted-foreground">Our architecture is built for horizontal scale and multi-vector ingestion.</p>
            </div>
            
            <div className="grid gap-4">
              {[
                "Multi-platform ingestion engine",
                "Secure OAuth 2.1 integration",
                "Real-time streaming gRPC API",
                "Compliance-ready audit architecture"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-bold text-foreground/80">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="border-none soft-shadow bg-white p-8 rounded-3xl flex flex-col justify-center items-center text-center space-y-6">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <div className="space-y-2">
            <h4 className="text-xl font-black">Custom SDK Integration</h4>
            <p className="text-sm font-medium text-muted-foreground max-w-sm">
              Deploy HawkEye's forensic engine directly into your mobile apps with our lightweight cross-platform SDK.
            </p>
          </div>
          <Button variant="outline" className="h-12 px-8 border-border hover:bg-muted font-bold rounded-xl group">
            Review Documentation <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </Card>
      </div>
    </main>
  );
}
