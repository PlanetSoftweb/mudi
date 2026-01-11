import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExpenseAnalyzer, AIInsight } from '../../lib/ai/expenseAnalyzer';
import InsightCard from './InsightCard';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useAuth } from '../../contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Sparkles } from 'lucide-react';

interface InsightsPanelProps {
  transactions: any[];
}

export default function InsightsPanel({ transactions }: InsightsPanelProps) {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const { formatAmount } = useCurrency();
  const { currentUser } = useAuth();
  const [monthlyBudget, setMonthlyBudget] = useState(0);

  useEffect(() => {
    if (currentUser) {
      loadMonthlyBudget();
    }
  }, [currentUser]);

  useEffect(() => {
    if (transactions.length === 0) {
      setLoading(false);
      return;
    }

    generateInsights();
  }, [transactions, monthlyBudget]);

  const loadMonthlyBudget = async () => {
    if (!currentUser) return;

    try {
      const preferencesDoc = await getDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences')
      );
      if (preferencesDoc.exists()) {
        const data = preferencesDoc.data();
        if (data.monthlyBudget !== undefined) {
          setMonthlyBudget(data.monthlyBudget);
        }
      }
    } catch (error) {
      console.error('Error loading monthly budget:', error);
    }
  };

  const generateInsights = async () => {
    try {
      const analyzer = new ExpenseAnalyzer(transactions, monthlyBudget);
      const allInsights = analyzer.generateAllInsights();
      setInsights(allInsights);
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        ))}
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/20 dark:to-purple-900/20 flex items-center justify-center">
          <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Building Your Insights</h3>
        <p className="text-gray-500 dark:text-gray-400">
          Add more transactions to unlock personalized AI-powered insights and recommendations.
        </p>
      </motion.div>
    );
  }

  const getPriorityClass = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'insight-high';
      case 'medium':
        return 'insight-medium';
      case 'low':
        return 'insight-low';
      default:
        return '';
    }
  };

  const getTypeClass = (type: 'success' | 'warning' | 'info' | 'error') => {
    switch (type) {
      case 'success':
        return 'insight-success';
      case 'warning':
        return 'insight-medium';
      case 'error':
        return 'insight-high';
      default:
        return 'insight-low';
    }
  };

  return (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {insights.map((insight, index) => (
          <motion.div
            key={`${insight.title}-${index}`}
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 20, scale: 0.95 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 30,
              delay: index * 0.05,
            }}
            layout
          >
            <InsightCard {...insight} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}