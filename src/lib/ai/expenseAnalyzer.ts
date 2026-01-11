import * as tf from '@tensorflow/tfjs';
import regression from 'regression';
import { Transaction } from '../../types';

export interface AIInsight {
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info' | 'error';
  priority: 'high' | 'medium' | 'low';
  action?: {
    label: string;
    onClick: () => void;
  };
}

export class ExpenseAnalyzer {
  private transactions: Transaction[];
  private monthlyBudget: number;

  constructor(transactions: Transaction[], monthlyBudget: number = 0) {
    this.transactions = transactions;
    this.monthlyBudget = monthlyBudget;
  }

  // Predict future expenses based on historical data
  async predictFutureExpenses(daysAhead: number = 30): Promise<number> {
    const expenseData = this.transactions
      .filter(t => t.type === 'expense')
      .map((t, i) => [i, t.amount]);

    const result = regression.linear(expenseData);
    return result.predict(expenseData.length + daysAhead)[1];
  }

  // Analyze spending patterns
  analyzeSpendingPatterns() {
    const categoryTotals = this.transactions.reduce((acc, t) => {
      if (t.type === 'expense') {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
      }
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
    
    return Object.entries(categoryTotals).map(([category, amount]) => ({
      category,
      amount,
      percentage: (amount / total) * 100,
      isHighSpending: (amount / total) > 0.3 // Flag if category takes >30% of spending
    }));
  }

  // Detect unusual transactions
  detectAnomalies(): Transaction[] {
    const amounts = this.transactions.map(t => t.amount);
    const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const stdDev = Math.sqrt(
      amounts.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / amounts.length
    );

    return this.transactions.filter(t => 
      Math.abs(t.amount - mean) > 2 * stdDev // Flag transactions > 2 standard deviations
    );
  }

  // Generate savings recommendations
  generateSavingsRecommendations() {
    const patterns = this.analyzeSpendingPatterns();
    const recommendations = [];

    // Analyze high-spending categories
    patterns.forEach(({ category, percentage }) => {
      if (percentage > 30) {
        recommendations.push({
          category,
          message: `Consider reducing spending in ${category} as it represents ${percentage.toFixed(1)}% of your expenses`,
          priority: 'high'
        });
      }
    });

    // Analyze transaction frequency
    const frequentSmallTransactions = this.transactions.filter(t => 
      t.type === 'expense' && t.amount < 10
    ).length;

    if (frequentSmallTransactions > this.transactions.length * 0.2) {
      recommendations.push({
        category: 'Small Expenses',
        message: 'You have many small transactions. Consider bundling purchases to reduce impulse spending.',
        priority: 'medium'
      });
    }

    return recommendations;
  }

  // Analyze income stability
  analyzeIncomeStability() {
    const incomes = this.transactions
      .filter(t => t.type === 'income')
      .map(t => t.amount);

    if (incomes.length < 2) return null;

    const variability = this.calculateCoeffientOfVariation(incomes);
    
    return {
      stable: variability < 0.15,
      variability: variability * 100,
      trend: this.calculateTrend(incomes)
    };
  }

  private calculateCoeffientOfVariation(values: number[]) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(
      values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length
    );
    return stdDev / mean;
  }

  private calculateTrend(values: number[]) {
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstHalfAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    const percentageChange = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
    
    if (percentageChange > 5) return 'increasing';
    if (percentageChange < -5) return 'decreasing';
    return 'stable';
  }

  getCurrentMonthExpenses(): number {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return this.transactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return (
          t.type === 'expense' &&
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }

  getCurrentMonthIncome(): number {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return this.transactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return (
          t.type === 'income' &&
          transactionDate.getMonth() === currentMonth &&
          transactionDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }

  checkBudgetStatus(): AIInsight | null {
    if (this.monthlyBudget <= 0) return null;

    const currentExpenses = this.getCurrentMonthExpenses();
    const budgetUsedPercentage = (currentExpenses / this.monthlyBudget) * 100;

    if (budgetUsedPercentage >= 100) {
      return {
        title: 'Budget Exceeded!',
        message: `You've exceeded your monthly budget by ${((currentExpenses - this.monthlyBudget) / this.monthlyBudget * 100).toFixed(1)}%. Consider reviewing your spending.`,
        type: 'error',
        priority: 'high',
      };
    } else if (budgetUsedPercentage >= 80) {
      return {
        title: 'Budget Warning',
        message: `You've used ${budgetUsedPercentage.toFixed(1)}% of your monthly budget. Only $${(this.monthlyBudget - currentExpenses).toFixed(2)} remaining.`,
        type: 'warning',
        priority: 'high',
      };
    } else if (budgetUsedPercentage >= 50) {
      return {
        title: 'Budget Progress',
        message: `You've used ${budgetUsedPercentage.toFixed(1)}% of your monthly budget. You're on track!`,
        type: 'info',
        priority: 'medium',
      };
    }

    return null;
  }

  compareSpendingToPrevious(): AIInsight[] {
    const insights: AIInsight[] = [];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const currentMonthByCategory = this.transactions
      .filter(t => {
        const d = new Date(t.date);
        return t.type === 'expense' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const lastMonthByCategory = this.transactions
      .filter(t => {
        const d = new Date(t.date);
        return t.type === 'expense' && d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
      })
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    Object.entries(currentMonthByCategory).forEach(([category, amount]) => {
      const lastMonthAmount = lastMonthByCategory[category] || 0;
      if (lastMonthAmount > 0) {
        const percentageChange = ((amount - lastMonthAmount) / lastMonthAmount) * 100;
        
        if (Math.abs(percentageChange) > 30) {
          insights.push({
            title: percentageChange > 0 ? `Spending Up in ${category}` : `Spending Down in ${category}`,
            message: `You're spending ${Math.abs(percentageChange).toFixed(1)}% ${percentageChange > 0 ? 'more' : 'less'} on ${category} compared to last month ($${Math.abs(amount - lastMonthAmount).toFixed(2)} ${percentageChange > 0 ? 'increase' : 'decrease'}).`,
            type: percentageChange > 0 ? 'warning' : 'success',
            priority: Math.abs(percentageChange) > 50 ? 'high' : 'medium',
          });
        }
      }
    });

    return insights;
  }

  detectPositiveHabits(): AIInsight[] {
    const insights: AIInsight[] = [];
    const currentMonthExpenses = this.getCurrentMonthExpenses();
    const currentMonthIncome = this.getCurrentMonthIncome();
    const savingsThisMonth = currentMonthIncome - currentMonthExpenses;

    if (savingsThisMonth > 0) {
      insights.push({
        title: 'Great Savings!',
        message: `Excellent work! You've saved $${savingsThisMonth.toFixed(2)} this month. Keep it up!`,
        type: 'success',
        priority: 'low',
      });
    }

    const patterns = this.analyzeSpendingPatterns();
    const wellBalancedSpending = patterns.every(p => p.percentage < 40);
    
    if (wellBalancedSpending && patterns.length > 3) {
      insights.push({
        title: 'Well-Balanced Budget',
        message: 'Your spending is well-distributed across categories. This shows good financial discipline!',
        type: 'success',
        priority: 'low',
      });
    }

    const incomeStability = this.analyzeIncomeStability();
    if (incomeStability && incomeStability.stable && incomeStability.trend === 'increasing') {
      insights.push({
        title: 'Income Growing!',
        message: 'Your income is stable and growing. Great progress on your financial journey!',
        type: 'success',
        priority: 'low',
      });
    }

    return insights;
  }

  generateActionableRecommendations(): AIInsight[] {
    const insights: AIInsight[] = [];
    const patterns = this.analyzeSpendingPatterns();
    const currentExpenses = this.getCurrentMonthExpenses();

    patterns
      .filter(p => p.percentage > 25)
      .forEach(({ category, amount, percentage }) => {
        const potentialSavings = amount * 0.2;
        insights.push({
          title: `Optimize ${category} Spending`,
          message: `${category} represents ${percentage.toFixed(1)}% of your expenses. Consider reducing by 20% to save $${potentialSavings.toFixed(2)}/month.`,
          type: 'info',
          priority: percentage > 35 ? 'high' : 'medium',
        });
      });

    const smallTransactions = this.transactions.filter(
      t => t.type === 'expense' && t.amount < 15
    );
    const smallTransactionTotal = smallTransactions.reduce((sum, t) => sum + t.amount, 0);

    if (smallTransactions.length > 20 && smallTransactionTotal > currentExpenses * 0.15) {
      insights.push({
        title: 'Small Purchases Add Up',
        message: `You have ${smallTransactions.length} small transactions totaling $${smallTransactionTotal.toFixed(2)}. Consider planning purchases to reduce impulse spending.`,
        type: 'info',
        priority: 'medium',
      });
    }

    if (this.monthlyBudget > 0) {
      const budgetRemaining = this.monthlyBudget - currentExpenses;
      if (budgetRemaining > 0) {
        insights.push({
          title: 'Budget Recommendation',
          message: `You have $${budgetRemaining.toFixed(2)} left in your budget. Consider allocating it to savings or investments.`,
          type: 'info',
          priority: 'low',
        });
      }
    }

    return insights;
  }

  generateAllInsights(): AIInsight[] {
    const allInsights: AIInsight[] = [];

    const budgetStatus = this.checkBudgetStatus();
    if (budgetStatus) allInsights.push(budgetStatus);

    allInsights.push(...this.compareSpendingToPrevious());
    allInsights.push(...this.detectPositiveHabits());
    allInsights.push(...this.generateActionableRecommendations());

    const anomalies = this.detectAnomalies();
    if (anomalies.length > 0) {
      allInsights.push({
        title: 'Unusual Transactions',
        message: `Found ${anomalies.length} unusual transaction${anomalies.length > 1 ? 's' : ''} that are significantly higher than your typical spending.`,
        type: 'warning',
        priority: 'medium',
      });
    }

    return allInsights.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }
}