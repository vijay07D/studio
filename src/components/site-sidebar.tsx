'use client';

import {
  ShieldCheck,
  QrCode,
  Link2,
  LayoutDashboard,
  Video,
  ChevronLeft,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { GuardianEyeIcon } from '@/components/guardian-eye-icon';
import { useSidebar } from '@/hooks/use-sidebar-provider';
import { Button } from './ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';

const menuItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/connections', icon: Link2, label: 'Connections' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  {
    href: '/video-deepfake-detector',
    icon: Video,
    label: 'Video/Voice Deepfakes',
  },
  { href: '/trust-score', icon: ShieldCheck, label: 'Trust Score' },
];

function SidebarMenuButton({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
}) {
  const pathname = usePathname();
  const { setOpenMobile, state: sidebarState } = useSidebar();
  const isActive = pathname === href;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant={isActive ? 'secondary' : 'ghost'}
          className={cn(
            'h-12 justify-start gap-4',
            sidebarState === 'collapsed' && 'h-12 w-12 justify-center p-0'
          )}
          onClick={() => setOpenMobile(false)}
        >
          <Link href={href}>
            <Icon className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                'truncate',
                sidebarState === 'collapsed' && 'hidden'
              )}
            >
              {label}
            </span>
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        className={cn(sidebarState === 'expanded' && 'hidden')}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px" {...props}><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.902,35.619,44,29.891,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
  );

export function SiteSidebar() {
  const { isMobile, state: sidebarState, toggleSidebar } = useSidebar();
  const { toast } = useToast();

  const handleSignIn = () => {
    toast({
      variant: 'success',
      title: 'Feature Coming Soon!',
      description: 'Google Sign-In will be available in a future update.',
    });
  }

  if (isMobile) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex flex-col gap-4 p-4">
          <Link href="/" className="flex items-center gap-2">
            <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
            <span
              className={`truncate text-lg font-semibold text-foreground`}
            >
              GuardianEye
            </span>
          </Link>
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => (
              <SidebarMenuButton key={item.href} {...item} />
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4">
            <Separator className='my-4' />
            <Button onClick={handleSignIn} variant='outline' className='w-full justify-start gap-4 h-12'>
                <GoogleIcon className='h-5 w-5' />
                <span>Sign in with Google</span>
            </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'group/sidebar fixed inset-y-0 z-40 hidden h-svh flex-col border-r bg-card transition-[width] duration-300 md:flex',
        sidebarState === 'expanded' ? 'w-64' : 'w-14'
      )}
      data-state={sidebarState}
    >
      <div
        className={cn(
          'flex h-14 items-center justify-between p-2 pl-3.5',
          sidebarState === 'collapsed' && 'px-2'
        )}
      >
        <Link href="/" className="flex items-center gap-2 overflow-hidden">
          <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
          <span
            className={cn(
              'truncate text-lg font-semibold text-foreground',
              sidebarState === 'collapsed' && 'hidden'
            )}
          >
            GuardianEye
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className={cn(sidebarState === 'collapsed' && 'hidden')}
          onClick={toggleSidebar}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
      </div>

      <nav className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
        {menuItems.map((item) => (
          <SidebarMenuButton key={item.href} {...item} />
        ))}
      </nav>
      <div className='p-2'>
        <Separator className={cn('my-2', sidebarState === 'collapsed' && 'hidden')} />
        <Tooltip>
            <TooltipTrigger asChild>
                <Button onClick={handleSignIn} variant='outline' className={cn('w-full justify-start gap-4 h-12', sidebarState === 'collapsed' && 'w-12 h-12 justify-center p-0')}>
                    <GoogleIcon className='h-5 w-5' />
                    <span className={cn('truncate', sidebarState === 'collapsed' && 'hidden')}>Sign In</span>
                </Button>
            </TooltipTrigger>
            <TooltipContent
                side="right"
                className={cn(sidebarState === 'expanded' && 'hidden')}
            >
                Sign in with Google
            </TooltipContent>
        </Tooltip>
      </div>
      <div className='p-2'>
        <Button
          variant="ghost"
          className={cn(
            'h-12 w-full justify-start gap-4',
            sidebarState === 'expanded' && 'hidden'
          )}
          onClick={toggleSidebar}
        >
          <ChevronLeft className="h-6 w-6 rotate-180" />
        </Button>
      </div>
    </div>
  );
}
