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
      title: 'Success',
      description: `Authentication coming soon – Demo mode activated via ${provider}`,
    });

    setTimeout(() => {
      localStorage.setItem('hawk-eye-auth', 'true');
      router.push('/');
    }, 1500);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
      
      <Card className="w-full max-w-md border-primary/20 bg-card/50 backdrop-blur-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 neon-border">
            <HawkEyeIcon className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tighter text-foreground neon-text-primary">
            HawkEye
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Next-Gen AI Scam Intelligence Platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <Button 
              variant="outline" 
              className="h-12 border-primary/20 hover:bg-primary/10"
              onClick={() => handleSimulatedLogin('Google')}
              disabled={loading}
            >
              <LogIn className="mr-2 h-5 w-5 text-primary" />
              Continue with Google
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or use Phone OTP</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="+1 (555) 000-0000" className="h-11" />
            </div>
            <Button 
              className="h-12 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => handleSimulatedLogin('Phone OTP')}
              disabled={loading}
            >
              <Phone className="mr-2 h-5 w-5" />
              Get Verification Code
            </Button>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <span>End-to-End Secure Analysis</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}