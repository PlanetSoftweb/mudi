import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardWidget from './DashboardWidget';

interface Insight {
  id: string;
  type: 'tip' | 'warning' | 'success';
  message: string;
  icon: typeof Lightbulb;
}

interface AIInsightsWidgetProps {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactionCount: number;
}

export default function AIInsightsWidget({
  totalIncome,
  totalExpenses,
  balance,
  transactionCount,
}: AIInsightsWidgetProps) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const generatedInsights: Insight[] = [];

    if (totalExpenses > totalIncome && totalIncome > 0) {
      generatedInsights.push({
        id: '1',
        type: 'warning',
        message: `You're spending ${((totalExpenses / totalIncome) * 100).toFixed(0)}% more than your income. Consider reducing expenses.`,
        icon: AlertTriangle,
      });
    }

    if (balance > 0 && transactionCount > 10) {
      const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
      if (savingsRate > 20) {
        generatedInsights.push({
          id: '2',
          type: 'success',
          message: `Great job! You're saving ${savingsRate.toFixed(0)}% of your income.`,
          icon: TrendingUp,
        });
      }
    }

    if (transactionCount < 5) {
      generatedInsights.push({
        id: '3',
        type: 'tip',
        message: 'Track more transactions to get personalized insights and better financial planning.',
        icon: Lightbulb,
      });
    }

    if (totalExpenses > 0 && transactionCount >= 5) {
      generatedInsights.push({
        id: '4',
        type: 'tip',
        message: 'Set up bill reminders to never miss a payment and avoid late fees.',
        icon: Lightbulb,
      });
    }

    setInsights(generatedInsights.length > 0 ? generatedInsights : [
      {
        id: 'default',
        type: 'tip',
        message: 'Start adding transactions to unlock personalized AI insights.',
        icon: Sparkles,
      },
    ]);
  }, [totalIncome, totalExpenses, balance, transactionCount]);

  useEffect(() => {
    if (insights.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % insights.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [insights.length]);

  const currentInsight = insights[currentIndex];
  const InsightIcon = currentInsight?.icon || Sparkles;

  const getColorClass = (type: string) => {
    switch (type) {
      case 'warning':
        return 'from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 text-red-700 dark:text-red-400';
      case 'success':
        return 'from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 text-green-700 dark:text-green-400';
      default:
        return 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-700 dark:text-blue-400';
    }
  };

  return (
    <DashboardWidget
      title="AI Insights"
      icon={<Sparkles className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />}
    >
      <div className="space-y-3">
        <AnimatePresence mode="wait">
          {currentInsight && (
            <motion.div
              key={currentInsight.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className={`p-4 rounded-lg bg-gradient-to-br ${getColorClass(currentInsight.type)}`}
            >
              <div className="flex items-start gap-3">
                <InsightIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed">{currentInsight.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {insights.length > 1 && (
          <div className="flex items-center justify-center gap-1.5">
            {insights.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentIndex
                    ? 'w-6 bg-blue-600 dark:bg-blue-400'
                    : 'w-1.5 bg-gray-300 dark:bg-gray-600'
                }`}
                aria-label={`View insight ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardWidget>
  );
}
