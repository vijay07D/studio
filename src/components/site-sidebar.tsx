'use client';

import {
  ShieldCheck,
  QrCode,
  LayoutDashboard,
  Video,
  ChevronLeft,
  AlertTriangle,
  Brain,
  ShieldAlert,
  LogOut,
  Zap,
  Plug
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { HawkEyeIcon } from '@/components/hawkeye-icon';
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
  { href: '/', icon: LayoutDashboard, label: 'Live Intelligence' },
  { href: '/trust-score', icon: Zap, label: 'Trust Engine' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Intelligence' },
  { href: '/video-deepfake-detector', icon: Video, label: 'Forensics' },
  { href: '/reports', icon: AlertTriangle, label: 'Reports' },
  { href: '/awareness', icon: Brain, label: 'Training' },
  { href: '/integrations', icon: Plug, label: 'Integrations' },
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
            'h-12 justify-start gap-4 transition-all rounded-xl mb-1 px-3',
            isActive && 'bg-secondary/10 text-secondary hover:bg-secondary/15',
            !isActive && 'text-muted-foreground hover:bg-muted',
            sidebarState === 'collapsed' && 'justify-center p-0'
          )}
          onClick={() => setOpenMobile(false)}
        >
          <Link href={href}>
            <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-secondary")} />
            <span
              className={cn(
                'truncate font-semibold text-sm',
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

export function SiteSidebar() {
  const { isMobile, state: sidebarState, toggleSidebar } = useSidebar();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = () => {
    localStorage.removeItem('hawk-eye-auth');
    toast({
      title: 'Session Ended',
      description: 'You have been logged out of the demo environment.',
    });
    router.push('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex flex-col gap-10 p-6">
        <Link href="/" className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/20">
            <HawkEyeIcon className="size-6 shrink-0 text-white" />
          </div>
          <span className={cn(
            "text-xl font-black tracking-tighter text-foreground",
            sidebarState === 'collapsed' && !isMobile && "hidden"
          )}>
            HAWKEYE
          </span>
        </Link>
        <nav className="flex flex-col gap-1">
          {menuItems.map((item) => (
            <SidebarMenuButton key={item.href} {...item} />
          ))}
        </nav>
      </div>
      
      <div className="mt-auto p-6 space-y-6">
        <Button 
          variant="ghost" 
          className={cn(
            "w-full justify-start gap-4 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl px-3",
            sidebarState === 'collapsed' && !isMobile && "hidden"
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          <span className={cn("font-semibold text-sm", sidebarState === 'collapsed' && !isMobile && "hidden")}>Log Out</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'hidden h-10 w-full md:flex rounded-xl bg-muted/50 hover:bg-muted',
            sidebarState === 'collapsed' && 'justify-center'
          )}
          onClick={toggleSidebar}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", sidebarState === 'collapsed' && "rotate-180")} />
        </Button>
      </div>
    </div>
  );

  if (isMobile) {
    return SidebarContent;
  }

  return (
    <div
      className={cn(
        'group/sidebar fixed inset-y-0 z-40 hidden h-svh flex-col border-r border-border/50 bg-white transition-[width] duration-300 md:flex',
        sidebarState === 'expanded' ? 'w-64' : 'w-20'
      )}
      data-state={sidebarState}
    >
      {SidebarContent}
    </div>
  );
}
