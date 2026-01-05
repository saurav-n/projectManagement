'use client'
import Sidebar from "@/components/common/Sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { useResponsive } from "@/context/ResponsiveContext";
import Hamburger from "@/components/common/Hamburger";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSmallScreen } = useResponsive();

  return (
    <AuthProvider>
      <div className="flex w-full min-h-dvh">
        {isSmallScreen && <Hamburger />}
        <Sidebar />

        <main
          className="
            flex-1
            w-full
            overflow-y-auto
            bg-background
            p-6 md:p-8 lg:p-12
            pb-[calc(24px+env(safe-area-inset-bottom))]
            md:pb-[calc(32px+env(safe-area-inset-bottom))]
          "
        >
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
