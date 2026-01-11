import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SlideshowContextType {
  currentSlide: number;
  setCurrentSlide: (slide: number) => void;
}

const SlideshowContext = createContext<SlideshowContextType | undefined>(undefined);

export function SlideshowProvider({ children }: { children: ReactNode }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 4);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  return (
    <SlideshowContext.Provider value={{ currentSlide, setCurrentSlide }}>
      {children}
    </SlideshowContext.Provider>
  );
}

export function useSlideshow() {
  const context = useContext(SlideshowContext);
  if (context === undefined) {
    throw new Error('useSlideshow must be used within a SlideshowProvider');
  }
  return context;
}
