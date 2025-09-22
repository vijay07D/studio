'use client';

import Link from 'next/link';
import { GuardianEyeIcon } from '@/components/guardian-eye-icon';
import {
  MobileSidebarContent,
  SiteSidebar,
  SiteSidebarTrigger,
} from '@/components/site-sidebar';
import { SidebarProvider as DefaultSidebarProvider } from '@/components/ui/sidebar';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useSidebar } from '@/hooks/use-sidebar-provider';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { openMobile, setOpenMobile } = useSidebar();
  return (
    <DefaultSidebarProvider>
      <div className="relative flex min-h-screen flex-col bg-background">
        <SiteSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <SiteSidebarTrigger />
            <div className="md:hidden">
              <Link href="/" className="flex items-center gap-2">
                <GuardianEyeIcon className="size-7 shrink-0 text-primary" />
                <span className="text-lg font-semibold text-foreground">
                  GuardianEye
                </span>
              </Link>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </div>
        <Sheet open={openMobile} onOpenChange={setOpenMobile}>
          <SheetContent side="left" className="p-0">
            <MobileSidebarContent />
          </SheetContent>
        </Sheet>
      </div>
    </DefaultSidebarProvider>
  );
}
