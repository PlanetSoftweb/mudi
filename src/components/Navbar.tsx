import { useState, useEffect } from 'react';
import { Plus, Menu } from 'lucide-react';
import { motion, useAnimation } from 'framer-motion';
import ProfileDropdown from './ProfileDropdown';
import { NotificationInboxPopover } from './ui/notification-inbox-popover';
import ThemeToggle from './ThemeToggle';
import { PlasticButton } from './ui/plastic-button';
import Logo from './Logo';

interface NavbarProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
  onMenuClick: () => void;
}

export default function Navbar({ onAddExpense, onAddIncome, onMenuClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const controls = useAnimation();

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrolled, controls]);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="sticky top-0 z-30 h-16 backdrop-blur-xl bg-white/30 dark:bg-gray-900/30 flex items-center justify-between px-4 sm:px-6"
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-xl transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
        </motion.button>
        
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="hidden sm:block">
            <h1 className="text-base sm:text-lg md:text-xl font-display font-bold gradient-text">
              Expense Tracker
            </h1>
          </div>
          <div className="sm:hidden">
            <Logo variant="icon" />
          </div>
        </motion.div>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-2">
        {/* Desktop: Show both buttons with text */}
        <div className="hidden md:flex items-center gap-2">
          <PlasticButton
            onClick={onAddIncome}
            variant="success"
            size="sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Income</span>
          </PlasticButton>

          <PlasticButton
            onClick={onAddExpense}
            variant="danger"
            size="sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </PlasticButton>
        </div>

        {/* Mobile: Show icon-only buttons */}
        <div className="flex md:hidden items-center gap-2">
          <PlasticButton
            onClick={onAddIncome}
            variant="success"
            size="sm"
            className="!p-2.5"
          >
            <Plus className="w-4 h-4" />
          </PlasticButton>

          <PlasticButton
            onClick={onAddExpense}
            variant="danger"
            size="sm"
            className="!p-2.5"
          >
            <Plus className="w-4 h-4" />
          </PlasticButton>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2 sm:gap-2"
        >
          <div className="hidden sm:block">
            <NotificationInboxPopover />
          </div>
          <ThemeToggle />
          <ProfileDropdown />
        </motion.div>
      </div>
    </motion.nav>
  );
}