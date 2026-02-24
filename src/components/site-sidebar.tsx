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
  LogOut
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
  { href: '/', icon: LayoutDashboard, label: 'Intelligence' },
  { href: '/trust-score', icon: ShieldAlert, label: 'Trust Engine' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  { href: '/video-deepfake-detector', icon: Video, label: 'Forensics' },
  { href: '/reports', icon: AlertTriangle, label: 'Reports' },
  { href: '/awareness', icon: Brain, label: 'Awareness' },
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
            'h-11 justify-start gap-4 border-l-2 border-transparent transition-all',
            isActive && 'border-primary bg-primary/10 text-primary',
            sidebarState === 'collapsed' && 'h-11 w-11 justify-center p-0'
          )}
          onClick={() => setOpenMobile(false)}
        >
          <Link href={href}>
            <Icon className={cn("h-5 w-5 shrink-0", isActive && "neon-text-primary")} />
            <span
              className={cn(
                'truncate font-medium',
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
      title: 'Signed Out',
      description: 'You have been disconnected from HawkEye.',
    });
    router.push('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-6 p-4">
        <Link href="/" className="flex items-center gap-3 px-2">
          <HawkEyeIcon className="size-8 shrink-0 text-primary neon-text-primary" />
          <span className={cn(
            "text-xl font-bold tracking-tighter text-foreground neon-text-primary",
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
      
      <div className="mt-auto p-4 space-y-4">
        <Separator className="bg-primary/10" />
        <Button 
          variant="ghost" 
          className={cn(
            "w-full justify-start gap-4 text-muted-foreground hover:text-destructive",
            sidebarState === 'collapsed' && !isMobile && "justify-center p-0"
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          <span className={cn(sidebarState === 'collapsed' && !isMobile && "hidden")}>Disconnect</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'hidden h-8 w-full md:flex',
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
        'group/sidebar fixed inset-y-0 z-40 hidden h-svh flex-col border-r border-primary/10 bg-card transition-[width] duration-300 md:flex',
        sidebarState === 'expanded' ? 'w-60' : 'w-14'
      )}
      data-state={sidebarState}
    >
      {SidebarContent}
    </div>
  );
}