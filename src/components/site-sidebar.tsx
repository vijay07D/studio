'use client';

import {
  ShieldCheck,
  QrCode,
  Link2,
  LayoutDashboard,
  Video,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { GuardianEyeIcon } from '@/components/guardian-eye-icon';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { SheetClose } from '@/components/ui/sheet';
import { Button } from './ui/button';
import { X } from 'lucide-react';

const menuItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/connections', icon: Link2, label: 'Connections' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  { href: '/video-deepfake-detector', icon: Video, label: 'Video/Voice Deepfakes' },
  { href: '/trust-score', icon: ShieldCheck, label: 'Trust Score' },
];

function SidebarInnerContent() {
    const pathname = usePathname();
    return (
        <SidebarMenu>
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href}
              tooltip={{ children: item.label }}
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
    const { setOpenMobile } = useSidebar();
    return (
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpenMobile(true)}>
             <GuardianEyeIcon className="size-6 shrink-0 text-primary" />
             <span className='sr-only'>Open Menu</span>
        </Button>
    )
}

export function SiteSidebar({isMobile = false}) {
  if (isMobile) {
    return (
        <>
         <SidebarHeader className="flex flex-row items-center justify-between p-2">
            <Link href="/" className="flex items-center gap-2">
                <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
                <span className="text-lg font-semibold text-foreground">GuardianEye</span>
            </Link>
            <SheetClose className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
                <X className="h-5 w-5" />
                <span className="sr-only">Close</span>
            </SheetClose>
        </SidebarHeader>
        <SidebarContent>
            <SidebarInnerContent />
        </SidebarContent>
        </>
    )
  }

  return (
    <Sidebar>
      <SidebarHeader className="hidden items-center justify-between md:flex">
        <Link href="/" className="flex items-center gap-2">
            <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
            <span className="truncate text-lg font-semibold text-foreground group-data-[collapsible=icon]:hidden">
              GuardianEye
            </span>
        </Link>
        <SidebarTrigger className="hidden group-data-[collapsible=icon]:flex" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarInnerContent />
      </SidebarContent>
    </Sidebar>
  );
}
