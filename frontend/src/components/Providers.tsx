"use client";

import { ThemeProvider } from "next-themes";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { Toaster } from "@/components/ui/sonner";
import { ResponsiveProvider } from "@/context/ResponsiveContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Provider store={store}>
        <ResponsiveProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                maxWidth: "90vw",
                wordBreak: "break-word",
              },
              classNames: {
                title: "text-sm font-semibold",
                description: "text-xs",
              },
            }}
          />
        </ResponsiveProvider>
      </Provider>
    </ThemeProvider>
  );
}
