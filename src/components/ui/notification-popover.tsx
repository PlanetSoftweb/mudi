import React, { useState } from "react";
import { Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./button";
import { cn } from "../../lib/utils";

export type Notification = {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  read: boolean;
  type?: string;
  billId?: string;
};

interface NotificationItemProps {
  notification: Notification;
  index: number;
  onMarkAsRead: (id: string) => void;
  onNotificationClick?: (notification: Notification) => void;
  textColor?: string;
  hoverBgColor?: string;
  dotColor?: string;
}

const NotificationItem = ({
  notification,
  index,
  onMarkAsRead,
  onNotificationClick,
  textColor = "text-gray-900 dark:text-white",
  dotColor = "bg-blue-600 dark:bg-blue-500",
  hoverBgColor = "hover:bg-gray-50 dark:hover:bg-gray-700/50",
}: NotificationItemProps) => (
  <motion.div
    initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
    transition={{ duration: 0.3, delay: index * 0.1 }}
    key={notification.id}
    className={cn(`p-4 ${hoverBgColor} cursor-pointer transition-colors`)}
    onClick={() => {
      onMarkAsRead(notification.id);
      onNotificationClick?.(notification);
    }}
  >
    <div className="flex justify-between items-start">
      <div className="flex items-center gap-2">
        {!notification.read && (
          <span className={`h-2 w-2 rounded-full ${dotColor}`} />
        )}
        <h4 className={`text-sm font-medium ${textColor}`}>
          {notification.title}
        </h4>
      </div>

      <span className={`text-xs opacity-60 ${textColor}`}>
        {notification.timestamp.toLocaleDateString()}
      </span>
    </div>
    <p className={`text-xs opacity-70 mt-1 ${textColor} ml-4`}>
      {notification.description}
    </p>
  </motion.div>
);

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onNotificationClick?: (notification: Notification) => void;
  textColor?: string;
  hoverBgColor?: string;
  dividerColor?: string;
}

const NotificationList = ({
  notifications,
  onMarkAsRead,
  onNotificationClick,
  textColor,
  hoverBgColor,
  dividerColor = "divide-gray-200 dark:divide-gray-700",
}: NotificationListProps) => (
  <div className={`divide-y ${dividerColor}`}>
    {notifications.length === 0 ? (
      <div className="p-8 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No notifications
        </p>
      </div>
    ) : (
      notifications.map((notification, index) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          index={index}
          onMarkAsRead={onMarkAsRead}
          onNotificationClick={onNotificationClick}
          textColor={textColor}
          hoverBgColor={hoverBgColor}
        />
      ))
    )}
  </div>
);

interface NotificationPopoverProps {
  notifications?: Notification[];
  onNotificationsChange?: (notifications: Notification[]) => void;
  onNotificationClick?: (notification: Notification) => void;
  buttonClassName?: string;
  popoverClassName?: string;
  textColor?: string;
  hoverBgColor?: string;
  dividerColor?: string;
  headerBorderColor?: string;
}

export const NotificationPopover = ({
  notifications: initialNotifications = [],
  onNotificationsChange,
  onNotificationClick,
  buttonClassName = "w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700",
  popoverClassName = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
  textColor = "text-gray-900 dark:text-white",
  hoverBgColor = "hover:bg-gray-50 dark:hover:bg-gray-700/50",
  dividerColor = "divide-gray-200 dark:divide-gray-700",
  headerBorderColor = "border-gray-200 dark:border-gray-700",
}: NotificationPopoverProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  React.useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleOpen = () => setIsOpen(!isOpen);

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map((n) => ({
      ...n,
      read: true,
    }));
    setNotifications(updatedNotifications);
    onNotificationsChange?.(updatedNotifications);
  };

  const markAsRead = (id: string) => {
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    onNotificationsChange?.(updatedNotifications);
  };

  return (
    <div className={`relative ${textColor}`}>
      <Button
        onClick={toggleOpen}
        size="icon"
        variant="ghost"
        className={cn("relative", buttonClassName)}
      >
        <Bell size={18} className="text-gray-600 dark:text-gray-400" />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center text-xs text-white font-medium">
            {unreadCount}
          </div>
        )}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "absolute right-0 mt-2 w-80 max-h-[400px] overflow-y-auto rounded-xl shadow-lg z-40",
                popoverClassName
              )}
            >
              <div
                className={`p-4 border-b ${headerBorderColor} flex justify-between items-center sticky top-0 bg-white dark:bg-gray-800 z-10`}
              >
                <h3 className="text-sm font-semibold">Notifications</h3>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className={`text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors`}
                  >
                    Mark all as read
                  </button>
                )}
              </div>

              <NotificationList
                notifications={notifications}
                onMarkAsRead={markAsRead}
                onNotificationClick={(notification) => {
                  setIsOpen(false);
                  onNotificationClick?.(notification);
                }}
                textColor={textColor}
                hoverBgColor={hoverBgColor}
                dividerColor={dividerColor}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
