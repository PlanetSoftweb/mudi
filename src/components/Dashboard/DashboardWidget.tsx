import { motion } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import { ReactNode } from 'react';

interface DashboardWidgetProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  isDraggable?: boolean;
}

export default function DashboardWidget({
  title,
  icon,
  children,
  onDragStart,
  onDragEnd,
  isDraggable = true,
}: DashboardWidgetProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      drag={isDraggable}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.1}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      whileHover={{ scale: isDraggable ? 1.01 : 1 }}
      className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/20 dark:border-gray-700/30 hover:shadow-2xl transition-all hover:-translate-y-1"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 flex items-center justify-center">
              {icon}
            </div>
          )}
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">
            {title}
          </h3>
        </div>
        {isDraggable && (
          <div className="cursor-grab active:cursor-grabbing text-gray-400 dark:text-gray-500">
            <GripVertical className="w-5 h-5" />
          </div>
        )}
      </div>
      <div>{children}</div>
    </motion.div>
  );
}
