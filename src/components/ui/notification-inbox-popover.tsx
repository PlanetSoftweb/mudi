import { useState } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { Tabs, TabsList, TabsTrigger } from "./tabs";
import {
  Bell,
  DollarSign,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Calendar,
  CreditCard,
  type LucideIcon,
} from "lucide-react";

interface Notification {
  id: number;
  user: string;
  action: string;
  target: string;
  timestamp: string;
  unread: boolean;
  icon: LucideIcon;
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    user: "Budget Alert",
    action: "exceeded",
    target: "Monthly budget limit by 15%",
    timestamp: "10 minutes ago",
    unread: true,
    icon: AlertCircle,
  },
  {
    id: 2,
    user: "Income",
    action: "received",
    target: "Salary payment - $3,500",
    timestamp: "2 hours ago",
    unread: true,
    icon: TrendingUp,
  },
  {
    id: 3,
    user: "Expense",
    action: "added",
    target: "Grocery shopping - $85",
    timestamp: "5 hours ago",
    unread: false,
    icon: TrendingDown,
  },
  {
    id: 4,
    user: "Bill Due",
    action: "reminder",
    target: "Internet bill - Due in 2 days",
    timestamp: "1 day ago",
    unread: false,
    icon: Calendar,
  },
  {
    id: 5,
    user: "Payment",
    action: "processed",
    target: "Credit card payment successful",
    timestamp: "2 days ago",
    unread: false,
    icon: CreditCard,
  },
  {
    id: 6,
    user: "Transaction",
    action: "completed",
    target: "Online purchase - $129",
    timestamp: "3 days ago",
    unread: false,
    icon: DollarSign,
  },
];

export function NotificationInboxPopover() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const [tab, setTab] = useState("all");

  const filtered = tab === "unread" ? notifications.filter((n) => n.unread) : notifications;

  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon" variant="outline" className="relative" aria-label="Open notifications">
          <Bell size={16} strokeWidth={2} aria-hidden="true" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 left-full min-w-5 -translate-x-1/2 px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0">
        <Tabs value={tab} onValueChange={setTab}>
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-3 py-2">
            <TabsList className="bg-transparent">
              <TabsTrigger value="all" className="text-sm">All</TabsTrigger>
              <TabsTrigger value="unread" className="text-sm">
                Unread {unreadCount > 0 && <Badge className="ml-1">{unreadCount}</Badge>}
              </TabsTrigger>
            </TabsList>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs font-medium text-gray-600 dark:text-gray-400 hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
                No notifications
              </div>
            ) : (
              filtered.map((n) => {
                const Icon = n.icon;
                return (
                  <button
                    key={n.id}
                    onClick={() => markAsRead(n.id)}
                    className="flex w-full items-start gap-3 border-b border-gray-200 dark:border-gray-700 px-3 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="mt-1 text-gray-600 dark:text-gray-400">
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p
                        className={`text-sm ${
                          n.unread ? "font-semibold text-gray-900 dark:text-gray-100" : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {n.user} {n.action}{" "}
                        <span className="font-medium">{n.target}</span>
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{n.timestamp}</p>
                    </div>
                    {n.unread && (
                      <span className="mt-1 inline-block size-2 rounded-full bg-blue-600 dark:bg-blue-500" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </Tabs>

        <div className="px-3 py-2 text-center border-t border-gray-200 dark:border-gray-700">
          <Button variant="ghost" size="sm" className="w-full">
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
