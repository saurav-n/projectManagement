import { Button } from "../ui/button";
import { useResponsive } from "@/context/ResponsiveContext";
export default function Hamburger() {
    const { isSidebarOpen, setIsSidebarOpen } = useResponsive();

    const toggleMenu = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };
    return (
        <Button
              variant="ghost"
              size="icon"
              onClick={toggleMenu}
              className="fixed w-12 h-12 focus:outline-none top-4 right-4 z-50 p-2 rounded-lg shadow-sm bg-secondary/50 backdrop-blur-xl"
              aria-label={isSidebarOpen ? 'Close menu' : 'Open menu'}
            >
              <div className="w-6 h-5 relative flex flex-col justify-between">
                {/* Top Line */}
                <span
                  className={`w-full h-0.5 bg-slate-700 rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                    isSidebarOpen ? 'rotate-45 translate-y-2' : 'rotate-0 translate-y-0'
                  }`}
                />

                {/* Middle Line */}
                <span
                  className={`w-full h-0.5 bg-slate-700 rounded-full transition-all duration-300 ease-in-out ${
                    isSidebarOpen ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
                  }`}
                />
                
                {/* Bottom Line */}
                <span
                  className={`w-full h-0.5 bg-slate-700 rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                    isSidebarOpen ? '-rotate-45 -translate-y-2' : 'rotate-0 translate-y-0'
                  }`}
                />
              </div>
            </Button>
    )
}