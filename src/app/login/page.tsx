'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogIn, Phone, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { HawkEyeIcon } from '@/components/hawkeye-icon';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSimulatedLogin = (provider: string) => {
    setLoading(true);
    toast({
      variant: 'success',
      title: 'Demo Access Granted',
      description: `Authentication feature coming soon – Demo mode activated via ${provider}`,
    });

    setTimeout(() => {
      localStorage.setItem('hawk-eye-auth', 'true');
      router.push('/');
    }, 1200);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-accent/20 p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-secondary/5 via-transparent to-transparent pointer-events-none" />
      
      <Card className="w-full max-w-md border-none soft-shadow bg-white overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="text-center pt-10">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <HawkEyeIcon className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            HawkEye
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium">
            AI Trust & Security Monitoring
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pb-10">
          <div className="grid gap-4">
            <Button 
              variant="outline" 
              className="h-12 border-border hover:bg-muted/50 transition-all rounded-xl"
              onClick={() => handleSimulatedLogin('Google')}
              disabled={loading}
            >
              <LogIn className="mr-2 h-4 w-4 text-secondary" />
              Continue with Google
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
                <span className="bg-white px-3 text-muted-foreground">Secure OTP Access</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" className="h-11 rounded-xl" />
            </div>
            <Button 
              className="h-12 bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20 rounded-xl"
              onClick={() => handleSimulatedLogin('Phone OTP')}
              disabled={loading}
            >
              <Phone className="mr-2 h-4 w-4" />
              Get Verification Code
            </Button>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>End-to-End Enterprise Grade Encryption</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}