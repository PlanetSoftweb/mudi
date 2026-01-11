import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';
import DashboardWidget from './DashboardWidget';

interface BalanceWidgetProps {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  trend?: number;
}

export default function BalanceWidget({
  balance,
  totalIncome,
  totalExpenses,
  trend = 0,
}: BalanceWidgetProps) {
  const { formatAmount } = useCurrency();
  const isPositiveTrend = trend >= 0;

  return (
    <DashboardWidget
      title="Current Balance"
      icon={<Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
    >
      <div className="space-y-4">
        <div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {formatAmount(balance)}
          </p>
          {trend !== 0 && (
            <div
              className={`flex items-center gap-1 mt-2 text-sm ${
                isPositiveTrend
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {isPositiveTrend ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span className="font-medium">
                {Math.abs(trend).toFixed(1)}% vs last month
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Income</p>
            <p className="text-lg font-semibold text-green-600 dark:text-green-400">
              {formatAmount(totalIncome)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Expenses</p>
            <p className="text-lg font-semibold text-red-600 dark:text-red-400">
              {formatAmount(totalExpenses)}
            </p>
          </div>
        </div>
      </div>
    </DashboardWidget>
  );
}
