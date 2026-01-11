import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CreditCard,
  FileText,
  Settings,
  Plus,
  TrendingDown,
  TrendingUp,
  Calendar,
  TrendingUpIcon,
  MoreHorizontal,
  User,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavItem {
  to: string;
  icon: React.ElementType;
  label: string;
}

interface FabOption {
  icon: React.ElementType;
  label: string;
  color: string;
  onClick: () => void;
}

interface FuturisticNavProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
}

const FuturisticNav = ({ onAddExpense, onAddIncome }: FuturisticNavProps) => {
  const [isPlusExpanded, setIsPlusExpanded] = useState(false);
  const [isMoreExpanded, setIsMoreExpanded] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();

  const navItems: NavItem[] = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
    { to: '/dashboard/transactions', icon: CreditCard, label: 'Transactions' },
    { to: '/dashboard/bills', icon: FileText, label: 'Bills' },
  ];

  const quickActions: FabOption[] = [
    {
      icon: TrendingUp,
      label: 'Add Income',
      color: 'from-green-400 to-emerald-500',
      onClick: () => {
        setIsPlusExpanded(false);
        onAddIncome();
      },
    },
    {
      icon: TrendingDown,
      label: 'Add Expense',
      color: 'from-red-400 to-orange-500',
      onClick: () => {
        setIsPlusExpanded(false);
        onAddExpense();
      },
    },
    {
      icon: FileText,
      label: 'Add Bill',
      color: 'from-blue-400 to-cyan-500',
      onClick: () => {
        setIsPlusExpanded(false);
        navigate('/dashboard/bills');
      },
    },
  ];

  const morePages = [
    { to: '/dashboard/calendar', icon: Calendar, label: 'Calendar' },
    { to: '/dashboard/reports', icon: TrendingUpIcon, label: 'Reports' },
    { to: '/dashboard/profile', icon: User, label: 'Profile' },
    { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];


  return (
    <>
      {/* Backdrop when More menu is expanded */}
      <AnimatePresence>
        {isMoreExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => {
              setIsMoreExpanded(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 lg:hidden z-50">
        <div className="relative">
          {/* Quick Actions Menu (Plus Button) */}
          <AnimatePresence>
            {isPlusExpanded && (
              <>
                {/* Clickable overlay to close */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40"
                  onClick={() => setIsPlusExpanded(false)}
                />
                
                {/* Individual Floating Buttons */}
                <div className="fixed bottom-0 left-0 right-0 flex flex-col items-center gap-2.5 pb-32 z-50 pointer-events-none">
                  {quickActions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                      <motion.button
                        key={action.label}
                        initial={{ opacity: 0, y: 50, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 50, scale: 0.8 }}
                        transition={{
                          type: 'spring',
                          damping: 20,
                          stiffness: 300,
                          delay: (quickActions.length - 1 - index) * 0.1,
                        }}
                        onClick={action.onClick}
                        className="pointer-events-auto relative group"
                      >
                        {/* Glow effect */}
                        <div className={`absolute inset-0 bg-gradient-to-r ${action.color} rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity`} />
                        
                        {/* Button */}
                        <div className="relative flex items-center gap-2.5 bg-white/80 dark:bg-gray-800/90 backdrop-blur-xl px-4 py-2.5 rounded-full shadow-xl border border-gray-200/50 dark:border-gray-700/50 hover:scale-105 transition-transform">
                          <div className={`w-9 h-9 bg-gradient-to-r ${action.color} rounded-full flex items-center justify-center shadow-md`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white pr-1" style={{ fontFamily: 'Poppins, sans-serif' }}>
                            {action.label}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}
          </AnimatePresence>

          {/* More Menu */}
          <AnimatePresence>
            {isMoreExpanded && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="absolute bottom-28 right-4 w-56"
              >
                <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
                  {morePages.map((page) => {
                    const Icon = page.icon;
                    return (
                      <NavLink
                        key={page.to}
                        to={page.to}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsMoreExpanded(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700"
                      >
                        <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {page.label}
                        </span>
                      </NavLink>
                    );
                  })}
                  
                  {/* Logout Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMoreExpanded(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-red-600 dark:text-red-400"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      Log Out
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Bar */}
          <div className="relative mx-4 mb-6 bg-white/20 dark:bg-black/20 backdrop-blur-2xl rounded-3xl px-4 py-3 shadow-xl border border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-around relative">
              {/* Left nav items */}
              {navItems.slice(0, 2).map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPlusExpanded(false);
                      setIsMoreExpanded(false);
                    }}
                    style={{ touchAction: 'manipulation' }}
                    className={({ isActive }) =>
                      `flex items-center justify-center w-12 h-12 relative group ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.div
                            layoutId="active-pill"
                            className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-2xl -z-10"
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          />
                        )}
                        <Icon className={`w-6 h-6 transform ${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform`} />
                      </>
                    )}
                  </NavLink>
                );
              })}

              {/* Center FAB */}
              <div className="relative -mt-8">
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    const newState = !isPlusExpanded;
                    setIsPlusExpanded(newState);
                    setIsMoreExpanded(false);
                    
                    // Vibration on mobile
                    if (newState && 'vibrate' in navigator) {
                      navigator.vibrate(50);
                    }
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ touchAction: 'manipulation' }}
                  className="relative z-10"
                >
                  {/* Glow effect */}
                  <motion.div
                    animate={{
                      scale: isPlusExpanded ? 1.2 : 1,
                      opacity: isPlusExpanded ? 0.6 : 0.4,
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-blue-300 to-blue-400 rounded-full blur-xl"
                  />
                  
                  {/* FAB Button */}
                  <motion.div
                    animate={{ rotate: isPlusExpanded ? 45 : 0 }}
                    className="relative w-16 h-16 bg-gradient-to-br from-white to-blue-100 rounded-full flex items-center justify-center shadow-2xl border-4 border-white dark:border-gray-900"
                  >
                    <Plus className="w-8 h-8 text-blue-500" />
                  </motion.div>
                </motion.button>
              </div>

              {/* Right nav items */}
              {navItems.slice(2, 3).map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPlusExpanded(false);
                      setIsMoreExpanded(false);
                    }}
                    style={{ touchAction: 'manipulation' }}
                    className={({ isActive }) =>
                      `flex items-center justify-center w-12 h-12 relative group ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.div
                            layoutId="active-pill"
                            className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-2xl -z-10"
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          />
                        )}
                        <Icon className={`w-6 h-6 transform ${isActive ? 'scale-110' : 'group-hover:scale-110'} transition-transform`} />
                      </>
                    )}
                  </NavLink>
                );
              })}

              {/* More Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMoreExpanded(!isMoreExpanded);
                  setIsPlusExpanded(false);
                }}
                style={{ touchAction: 'manipulation' }}
                className={`flex items-center justify-center w-12 h-12 relative group ${
                  isMoreExpanded ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                }`}
              >
                {isMoreExpanded && (
                  <motion.div
                    layoutId="active-pill"
                    className="absolute inset-0 bg-blue-100 dark:bg-blue-900/30 rounded-2xl -z-10"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <MoreHorizontal className={`w-6 h-6 transform ${isMoreExpanded ? 'scale-110' : 'group-hover:scale-110'} transition-transform`} />
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default FuturisticNav;
