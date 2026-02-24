'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { HawkEyeIcon } from '@/components/hawkeye-icon';
import { SiteSidebar } from '@/components/site-sidebar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SidebarProvider, useSidebar } from '@/hooks/use-sidebar-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Menu } from 'lucide-react';

function AppLayoutContent({ children }: { children: React.ReactNode }) {
  const { openMobile, setOpenMobile } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const isAuth = localStorage.getItem('hawk-eye-auth');
    if (!isAuth && pathname !== '/login') {
      router.push('/login');
    }
  }, [pathname, router]);

  if (pathname === '/login') {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <SiteSidebar />
      <div className="flex flex-1 flex-col md:pl-14 group-data-[state=expanded]/sidebar:md:pl-60 transition-[padding-left] duration-300">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-primary/10 bg-background/80 px-4 backdrop-blur md:hidden">
          <Sheet open={openMobile} onOpenChange={setOpenMobile}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="size-6 text-primary" />
                <span className="sr-only">Open Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 border-r-primary/10 bg-card">
              <SheetHeader className="border-b border-primary/10 p-4">
                <SheetTitle className="sr-only">HawkEye Navigation</SheetTitle>
              </SheetHeader>
              <SiteSidebar />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <HawkEyeIcon className="size-6 text-primary" />
            <span className="text-lg font-bold tracking-tighter text-foreground">
              HAWKEYE
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <TooltipProvider>
        <AppLayoutContent>{children}</AppLayoutContent>
      </TooltipProvider>
    </SidebarProvider>
  );
}