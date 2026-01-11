import { useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  CreditCard,
  TrendingUp,
  FileText,
  Settings,
  User,
  LogOut,
  Plus,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatedSidebar } from './AnimatedSidebar';
import AddExpenseModal from './AddExpenseModal';
import NotificationsDropdown from './NotificationsDropdown';
import FuturisticNav from './ui/futuristic-nav';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useBillNotifications } from '../hooks/useBillNotifications';
import { PlasticButton } from './ui/plastic-button';
import Logo from './Logo';

export default function Layout() {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  
  useBillNotifications();

  const links = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      label: 'Calendar',
      href: '/dashboard/calendar',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      label: 'Transactions',
      href: '/dashboard/transactions',
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      label: 'Reports',
      href: '/dashboard/reports',
      icon: <TrendingUp className="w-5 h-5" />,
    },
    {
      label: 'Bills',
      href: '/dashboard/bills',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      label: 'Settings',
      href: '/dashboard/settings',
      icon: <Settings className="w-5 h-5" />,
    },
    {
      label: 'Profile',
      href: '/dashboard/profile',
      icon: <User className="w-5 h-5" />,
    },
    {
      label: 'Logout',
      href: '/',
      icon: <LogOut className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100 dark:from-gray-900 dark:via-blue-900/20 dark:to-gray-900">
      {/* Animated Background Blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      
      <AnimatedSidebar
        links={links.map(link => ({
          ...link,
          href: link.label === 'Logout' ? '#' : link.href,
        }))}
        userName={currentUser?.email?.split('@')[0] || 'User'}
      >
        {/* Top Navbar */}
        <div className="fixed top-0 left-0 right-0 z-20 backdrop-blur-md transition-all duration-300">
          <div className="flex items-center justify-between px-4 py-3 lg:px-6 lg:py-4">
            {/* Mobile Logo - Left Side */}
            <div className="md:hidden">
              <Link to="/dashboard">
                <Logo variant="full" />
              </Link>
            </div>

            {/* Spacer for desktop */}
            <div className="hidden md:block"></div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 lg:gap-3">
              <PlasticButton
                onClick={() => {
                  setTransactionType('income');
                  setIsAddExpenseOpen(true);
                }}
                variant="success"
                size="sm"
                className="hidden sm:flex"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Income</span>
              </PlasticButton>

              <PlasticButton
                onClick={() => {
                  setTransactionType('expense');
                  setIsAddExpenseOpen(true);
                }}
                variant="danger"
                size="sm"
                className="hidden sm:flex"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Expense</span>
              </PlasticButton>

              <button
                onClick={toggleTheme}
                className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>

              <NotificationsDropdown />

              {/* Desktop Logout */}
              <button
                onClick={logout}
                className="hidden lg:flex p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                aria-label="Logout"
              >
                <LogOut className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>

              {/* Mobile Profile Icon */}
              <Link
                to="/dashboard/profile"
                className="lg:hidden p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium">
                  {currentUser?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="p-4 pb-28 pt-20 lg:p-8 lg:pb-8 lg:pt-24">
          <div className="w-full">
            <AnimatePresence mode="wait">
              <Outlet key={location.pathname} />
            </AnimatePresence>
          </div>
        </main>

        <AddExpenseModal
          isOpen={isAddExpenseOpen}
          onClose={() => setIsAddExpenseOpen(false)}
          initialType={transactionType}
        />
      </AnimatedSidebar>
      
      {/* Mobile Bottom Navigation */}
      <FuturisticNav
        onAddExpense={() => {
          setTransactionType('expense');
          setIsAddExpenseOpen(true);
        }}
        onAddIncome={() => {
          setTransactionType('income');
          setIsAddExpenseOpen(true);
        }}
      />
    </div>
  );
}
