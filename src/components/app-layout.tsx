'use client';

import { GuardianEyeIcon } from '@/components/guardian-eye-icon';
import {
  MobileSidebarContent,
  SiteSidebar,
} from '@/components/site-sidebar';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useSidebar } from '@/hooks/use-sidebar-provider';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { openMobile, setOpenMobile } = useSidebar();
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <SiteSidebar />
      <div className="flex flex-1 flex-col md:pl-[var(--sidebar-width-icon)] group-data-[state=expanded]/sidebar:md:pl-[var(--sidebar-width)] transition-[padding-left] duration-200 ease-linear">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <Sheet open={openMobile} onOpenChange={setOpenMobile}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <GuardianEyeIcon className="size-6 shrink-0 text-primary" />
                <span className="sr-only">Open Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
              <MobileSidebarContent />
            </SheetContent>
          </Sheet>
          <div className="hidden items-center gap-2 md:flex">
            <GuardianEyeIcon className="size-7 shrink-0 text-primary" />
            <span className="text-lg font-semibold text-foreground">
              GuardianEye
            </span>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
