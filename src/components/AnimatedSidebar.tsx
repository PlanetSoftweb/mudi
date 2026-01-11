import { useState, createContext, useContext, ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from './Logo';

interface SidebarLink {
  label: string;
  href: string;
  icon: ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within SidebarProvider');
  }
  return context;
};

export function AnimatedSidebar({ 
  children, 
  links,
  userName,
  userAvatar,
}: { 
  children: ReactNode;
  links: SidebarLink[];
  userName?: string;
  userAvatar?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      <div className="flex flex-col md:flex-row w-full flex-1">
        {/* Desktop Sidebar */}
        <motion.div
          className="hidden md:flex md:flex-col backdrop-blur-md flex-shrink-0 h-screen fixed top-0 left-0 z-30"
          animate={{
            width: open ? '240px' : '80px',
          }}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <div className="flex flex-col h-full px-4 py-6">
            {/* Logo */}
            <Link to="/dashboard" className="mb-8">
              {open ? <Logo variant="full" /> : <Logo variant="icon" />}
            </Link>

            {/* Links */}
            <div className="flex-1 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLinkItem key={idx} link={link} />
              ))}
            </div>

            {/* User */}
            {(userName || userAvatar) && (
              <div className="mt-auto pt-4">
                <SidebarLinkItem
                  link={{
                    label: userName || 'User',
                    href: '/dashboard/profile',
                    icon: userAvatar ? (
                      <img
                        src={userAvatar}
                        className="h-8 w-8 flex-shrink-0 rounded-full object-cover"
                        alt="Avatar"
                      />
                    ) : (
                      <div className="h-8 w-8 flex-shrink-0 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 font-medium">
                        {userName?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    ),
                  }}
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* Mobile Header - Hidden */}
        {/* Mobile Sidebar - Hidden */}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 md:ml-20">
          {children}
        </div>
      </div>
    </SidebarContext.Provider>
  );
}

function SidebarLinkItem({ link, onClick }: { link: SidebarLink; onClick?: () => void }) {
  const { open } = useSidebar();
  const location = useLocation();
  const isActive = location.pathname === link.href || 
                   (link.href !== '/dashboard' && location.pathname.startsWith(link.href));

  return (
    <Link
      to={link.href}
      onClick={onClick}
      className={`
        flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200
        ${isActive 
          ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400' 
          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }
      `}
    >
      <div className="flex-shrink-0">
        {link.icon}
      </div>
      <motion.span
        animate={{
          opacity: open ? 1 : 0,
          display: open ? 'inline-block' : 'none',
        }}
        className="font-medium text-sm whitespace-nowrap"
      >
        {link.label}
      </motion.span>
    </Link>
  );
}
