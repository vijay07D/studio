import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { SiteSidebar, SiteSidebarTrigger } from '@/components/site-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export const metadata: Metadata = {
  title: 'GuardianEye',
  description: 'Your personal AI-powered scam detector.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <SidebarProvider>
          <SiteSidebar />
          <Sheet>
            <SidebarInset>
              <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
                <SiteSidebarTrigger />
              </header>
              {children}
            </SidebarInset>
            <SheetContent className="w-[18rem] bg-sidebar p-0 text-sidebar-foreground md:hidden">
                <SheetHeader className='p-2'>
                    <SheetTitle className='sr-only'>Navigation Menu</SheetTitle>
                </SheetHeader>
                <SiteSidebar isMobile={true} />
            </SheetContent>
          </Sheet>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
