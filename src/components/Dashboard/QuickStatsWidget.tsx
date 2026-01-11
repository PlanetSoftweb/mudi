import { TrendingUp, TrendingDown, Activity, Calendar } from 'lucide-react';
import DashboardWidget from './DashboardWidget';

interface QuickStatsWidgetProps {
  stats: {
    label: string;
    value: string;
    change?: number;
    icon: 'trending-up' | 'trending-down' | 'activity' | 'calendar';
  }[];
}

export default function QuickStatsWidget({ stats }: QuickStatsWidgetProps) {
  const getIcon = (iconName: string) => {
    const iconClass = "w-5 h-5";
    switch (iconName) {
      case 'trending-up':
        return <TrendingUp className={`${iconClass} text-green-600 dark:text-green-400`} />;
      case 'trending-down':
        return <TrendingDown className={`${iconClass} text-red-600 dark:text-red-400`} />;
      case 'activity':
        return <Activity className={`${iconClass} text-blue-600 dark:text-blue-400`} />;
      case 'calendar':
        return <Calendar className={`${iconClass} text-purple-600 dark:text-purple-400`} />;
      default:
        return <Activity className={`${iconClass} text-gray-600 dark:text-gray-400`} />;
    }
  };

  return (
    <DashboardWidget
      title="Quick Stats"
      icon={<Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
    >
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="p-3 rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50"
          >
            <div className="flex items-center gap-2 mb-2">
              {getIcon(stat.icon)}
              <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {stat.value}
            </p>
            {stat.change !== undefined && (
              <p
                className={`text-xs mt-1 ${
                  stat.change >= 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {stat.change >= 0 ? '+' : ''}
                {stat.change.toFixed(1)}%
              </p>
            )}
          </div>
        ))}
      </div>
    </DashboardWidget>
  );
}
