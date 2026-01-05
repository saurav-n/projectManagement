import { createContext, useContext, useEffect, useState } from "react";

interface ResponsiveContextType {
  isSmallScreen: boolean;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isSidebarOpen: boolean) => void;
}

export const ResponsiveContext = createContext<ResponsiveContextType>({
  isSmallScreen: false,
  isSidebarOpen: false,
  setIsSidebarOpen: () => {},
});

export const ResponsiveProvider = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 640);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <ResponsiveContext.Provider value={{ isSidebarOpen, setIsSidebarOpen, isSmallScreen }}>
      {children}
    </ResponsiveContext.Provider>
  );
};

export const useResponsive = () => useContext(ResponsiveContext);