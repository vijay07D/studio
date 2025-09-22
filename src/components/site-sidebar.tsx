'use client';

import {
  ShieldCheck,
  QrCode,
  Link2,
  LayoutDashboard,
  Video,
  FlaskConical,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { GuardianEyeIcon } from '@/components/guardian-eye-icon';
import { Button } from './ui/button';
import { useSidebar } from '@/hooks/use-sidebar-provider';
import { 
    Sidebar,
    SidebarContent,
    SidebarHeader as DefaultSidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from './ui/sidebar';
import { SheetClose, SheetHeader, SheetTitle } from './ui/sheet';


const menuItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/connections', icon: Link2, label: 'Connections' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  { href: '/video-deepfake-detector', icon: Video, label: 'Video/Voice Deepfakes' },
  { href: '/trust-score', icon: ShieldCheck, label: 'Trust Score' },
  { href: '/simulation', icon: FlaskConical, label: 'Simulation' },
];

function SidebarInnerContent() {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();

    return (
        <SidebarMenu>
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={{ children: item.label }}
              onClick={() => setOpenMobile(false)}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    )
}

export function SiteSidebarTrigger() {
    const { toggleSidebar } = useSidebar();
    return (
        <Button variant="ghost" size="icon" className="md:hidden" onClick={toggleSidebar}>
             <GuardianEyeIcon className="size-6 shrink-0 text-primary" />
             <span className='sr-only'>Open Menu</span>
        </Button>
    )
}

export function SiteSidebar() {
  const { state: sidebarState } = useSidebar();
  
  return (
    <Sidebar>
      <DefaultSidebarHeader className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
            <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
            <span className={`truncate text-lg font-semibold text-foreground ${sidebarState === 'collapsed' ? 'hidden' : ''}`}>
              GuardianEye
            </span>
        </Link>
      </DefaultSidebarHeader>
      <SidebarContent>
        <SidebarInnerContent />
      </SidebarContent>
    </Sidebar>
  );
}

export function MobileSidebarContent() {
    return (
        <>
         <SheetHeader className="p-4 border-b">
            <SheetTitle className="flex items-center gap-2">
                <Link href="/" className="flex items-center gap-2">
                    <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
                    <span className="text-lg font-semibold text-foreground">GuardianEye</span>
                </Link>
            </SheetTitle>
             <SheetClose />
        </SheetHeader>
        <SidebarContent>
            <SidebarInnerContent />
        </SidebarContent>
        </>
    )
}
