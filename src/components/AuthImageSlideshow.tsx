import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const slides = [
  {
    image: 'https://nwduaxtgisvjybefndfg.supabase.co/storage/v1/object/public/images/1763281376499_1%20(1).png',
    quote: 'Financial freedom is available to those who learn about it and work for it.',
    author: 'Robert Kiyosaki',
  },
  {
    image: 'https://nwduaxtgisvjybefndfg.supabase.co/storage/v1/object/public/images/1763281386812_1%20(4).png',
    quote: 'The future belongs to those who believe in the beauty of their dreams.',
    author: 'Eleanor Roosevelt',
  },
  {
    image: 'https://nwduaxtgisvjybefndfg.supabase.co/storage/v1/object/public/images/1763281397051_1%20(3).png',
    quote: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
  },
  {
    image: 'https://nwduaxtgisvjybefndfg.supabase.co/storage/v1/object/public/images/1763281406496_1%20(2).png',
    quote: 'The secret to getting ahead is getting started.',
    author: 'Mark Twain',
  },
];

interface AuthImageSlideshowProps {
  startIndex?: number;
}

export default function AuthImageSlideshow({ startIndex = 0 }: AuthImageSlideshowProps) {
  const [currentSlide, setCurrentSlide] = useState(startIndex);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Preload all images
  useEffect(() => {
    const imagePromises = slides.map((slide) => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = slide.image;
        img.onload = resolve;
        img.onerror = reject;
      });
    });

    Promise.all(imagePromises)
      .then(() => setImagesLoaded(true))
      .catch(() => setImagesLoaded(true));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hidden lg:flex lg:flex-1 relative overflow-hidden h-full bg-gray-800">
      {!imagesLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
        </div>
      )}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 w-full h-full"
        >
          <div className="relative w-full h-full">
            <img
              src={slides[currentSlide].image}
              alt="Financial inspiration"
              className="w-full h-full object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/30"></div>
            <div className="absolute bottom-16 left-16 right-16 text-white">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-3xl font-light leading-relaxed mb-4"
              >
                "{slides[currentSlide].quote}"
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="text-sm opacity-80"
              >
                - {slides[currentSlide].author}
              </motion.p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-30">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-white w-8'
                : 'bg-white/50 hover:bg-white/75 w-2'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
