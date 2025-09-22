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
} from '@/components/ui/sidebar';

const menuItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/connections', icon: Link2, label: 'Connections' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  { href: '/video-deepfake-detector', icon: Video, label: 'Video/Voice Deepfakes' },
  { href: '/trust-score', icon: ShieldCheck, label: 'Trust Score' },
];

export function SiteSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
            <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
            <span className="truncate text-lg font-semibold text-foreground group-data-[collapsible=icon]:hidden">
              GuardianEye
            </span>
        </Link>
        <SidebarTrigger className="hidden group-data-[collapsible=icon]:flex" />
      </SidebarHeader>
      <SidebarContent>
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
      </SidebarContent>
    </Sidebar>
  );
}
