'use client';

import {
  FlaskConical,
  Image as ImageIcon,
  LayoutDashboard,
  QrCode,
  Settings,
  Link2,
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
  { href: '/deepfake-detector', icon: ImageIcon, label: 'Deepfake Detector' },
  { href: '/qr-scanner', icon: QrCode, label: 'QR Scanner' },
  { href: '/simulation', icon: FlaskConical, label: 'Scam Simulation' },
  { href: '/connections', icon: Link2, label: 'Connections' },
];

export function SiteSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <div className="flex w-full items-center gap-2 p-2">
          <GuardianEyeIcon className="size-8 shrink-0 text-primary" />
          <span className="truncate text-lg font-semibold text-foreground">
            GuardianEye
          </span>
          <div className="flex-1" />
          <SidebarTrigger className="ml-auto" />
        </div>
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
