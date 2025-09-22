'use client';

import {
  ShieldCheck,
  QrCode,
  Link2,
  LayoutDashboard,
  Video,
  FlaskConical,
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
  { href: '/simulation', icon: FlaskConical, label: 'Simulation' },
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

export function SiteSidebar() {
  const { isMobile, state: sidebarState, toggleSidebar } = useSidebar();

  if (isMobile) {
    return (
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
