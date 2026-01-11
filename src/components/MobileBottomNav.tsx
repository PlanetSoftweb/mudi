import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CreditCard,
  FileText,
  Settings,
  MoreHorizontal,
  Calendar,
  TrendingUp,
  X,
  User,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function MobileBottomNav() {
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const { logout } = useAuth();

  const mainLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
    { to: '/dashboard/transactions', icon: CreditCard, label: 'Transactions' },
    { to: '/dashboard/bills', icon: FileText, label: 'Bills' },
    { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
  ];

  const moreLinks = [
    { to: '/dashboard/calendar', icon: Calendar, label: 'Calendar' },
    { to: '/dashboard/reports', icon: TrendingUp, label: 'Reports' },
    { to: '/dashboard/profile', icon: User, label: 'Profile' },
  ];

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 lg:hidden z-40">
        <div className="grid grid-cols-5 h-16">
          {mainLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''}`} />
                  <span className="text-xs font-medium">{label}</span>
                </>
              )}
            </NavLink>
          ))}
          
          <button
            onClick={() => setShowMoreMenu(true)}
            className="flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-400 transition-colors active:text-blue-600"
          >
            <MoreHorizontal className="w-6 h-6" />
            <span className="text-xs font-medium">More</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {showMoreMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden"
              onClick={() => setShowMoreMenu(false)}
            />
            
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl z-50 lg:hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">More Options</h3>
                  <button
                    onClick={() => setShowMoreMenu(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
                
                <div className="space-y-2">
                  {moreLinks.map(({ to, icon: Icon, label }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setShowMoreMenu(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-4 p-4 rounded-xl transition-colors ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`
                      }
                    >
                      <Icon className="w-6 h-6" />
                      <span className="font-medium">{label}</span>
                    </NavLink>
                  ))}
                  
                  {/* Logout Button */}
                  <button
                    onClick={() => {
                      setShowMoreMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400"
                  >
                    <LogOut className="w-6 h-6" />
                    <span className="font-medium">Logout</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
