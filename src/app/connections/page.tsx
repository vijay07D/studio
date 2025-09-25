'use client';

import { useState } from 'react';
import {
  Mail,
  MessageSquare,
  Instagram,
  Facebook,
  Twitter,
  Send,
} from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

const connectionApps = [
  { id: 'gmail', name: 'Gmail', icon: Mail, category: 'Email' },
  { id: 'sms', name: 'SMS/Messages', icon: MessageSquare, category: 'Messaging' },
  { id: 'whatsapp', name: 'WhatsApp', icon: MessageSquare, category: 'Messaging' },
  { id: 'telegram', name: 'Telegram', icon: Send, category: 'Messaging' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, category: 'Social Media' },
  { id: 'facebook', name: 'Facebook', icon: Facebook, category: 'Social Media' },
  { id: 'twitter', name: 'X (Twitter)', icon: Twitter, category: 'Social Media' },
];

export default function ConnectionsPage() {
  const { toast } = useToast();
  const [connectedStatus, setConnectedStatus] = useState<Record<string, boolean>>(
    {
      gmail: true,
      sms: true,
      whatsapp: true,
      telegram: false,
      instagram: false,
      facebook: true,
      twitter: false,
    }
  );

  const toggleConnection = (id: string, name: string) => {
    setConnectedStatus((prev) => ({ ...prev, [id]: !prev[id] }));
    if (id === 'gmail') {
      toast({
        title: 'Gmail Connection',
        description: 'In a real app, this would start the Gmail connection process.',
      });
    } else {
      toast({
        title: `${name} Connection`,
        description: `Toggled ${name} connection status.`,
      });
    }
  };

  const appsByCategory = connectionApps.reduce(
    (acc, app) => {
      if (!acc[app.category]) {
        acc[app.category] = [];
      }
      acc[app.category].push(app);
      return acc;
    },
    {} as Record<string, typeof connectionApps>
  );

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <PageHeader
        title="Manage Connections"
        description="Securely connect your accounts to enable real-time protection. GuardianEye does not store your content."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(appsByCategory).map(([category, apps]) => (
          <Card key={category}>
            <CardHeader>
              <CardTitle>{category}</CardTitle>
              <CardDescription>
                Connect your {category.toLowerCase()} accounts.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {apps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-4">
                    <app.icon className="h-6 w-6 text-muted-foreground" />
                    <span className="font-medium">{app.name}</span>
                  </div>
                  <Switch
                    checked={!!connectedStatus[app.id]}
                    onCheckedChange={() => toggleConnection(app.id, app.name)}
                    aria-label={`Connect ${app.name}`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-4 border-accent bg-accent/10">
        <CardHeader>
          <CardTitle>Your Privacy is Our Priority</CardTitle>
          <CardDescription>
            GuardianEye analyzes content on-device and through secure, anonymized API calls. We never store the content of your messages or emails. Your data remains yours.
          </CardDescription>
        </CardHeader>
      </Card>
    </main>
  );
}
