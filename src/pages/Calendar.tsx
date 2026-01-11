import { useState, useEffect } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  addDays, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: 'income' | 'expense';
  date: Date;
  description?: string;
}

interface Bill {
  id: string;
  title: string;
  amount: number;
  dueDate: Date;
  status: string;
}

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) return;

    const transactionsQuery = query(
      collection(db, 'users', currentUser.uid, 'transactions'),
      orderBy('date', 'desc')
    );

    const billsQuery = query(
      collection(db, 'users', currentUser.uid, 'bills'),
      orderBy('dueDate', 'asc')
    );

    const unsubTransactions = onSnapshot(transactionsQuery, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate?.() || new Date(doc.data().date),
      })) as Transaction[];
      setTransactions(data);
    });

    const unsubBills = onSnapshot(billsQuery, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        dueDate: doc.data().dueDate?.toDate?.() || new Date(doc.data().dueDate),
      })) as Bill[];
      setBills(data);
    });

    return () => {
      unsubTransactions();
      unsubBills();
    };
  }, [currentUser]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const today = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  const renderHeader = () => {
    const currentYear = currentMonth.getFullYear();
    const currentMonthNum = currentMonth.getMonth();
    const years = Array.from({ length: 150 }, (_, i) => currentYear - 50 + i);
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return (
      <div className="mb-3 md:mb-6">
        {/* Mobile Layout */}
        <div className="md:hidden space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <select
                value={currentMonthNum}
                onChange={(e) => setCurrentMonth(new Date(currentYear, parseInt(e.target.value), 1))}
                className="px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {shortMonths.map((month, index) => (
                  <option key={month} value={index}>{month}</option>
                ))}
              </select>
              
              <select
                value={currentYear}
                onChange={(e) => setCurrentMonth(new Date(parseInt(e.target.value), currentMonthNum, 1))}
                className="px-2 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                {years.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <button 
              onClick={() => setShowSidebar(true)}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ChevronLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ChevronRight className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <button
              onClick={today}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md"
            >
              Today
            </button>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between">
          <div className="flex items-center gap-3">
            <select
              value={currentMonthNum}
              onChange={(e) => setCurrentMonth(new Date(currentYear, parseInt(e.target.value), 1))}
              className="px-3 py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              {months.map((month, index) => (
                <option key={month} value={index}>{month}</option>
              ))}
            </select>
            
            <select
              value={currentYear}
              onChange={(e) => setCurrentMonth(new Date(parseInt(e.target.value), currentMonthNum, 1))}
              className="px-3 py-2 text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>

            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            
            <button
              onClick={today}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md"
            >
              Today
            </button>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">Create</span>
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const mobileDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    return (
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
        {days.map((day, index) => (
          <div
            key={day}
            className="py-2 md:py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
          >
            <span className="hidden md:inline">{day}</span>
            <span className="md:hidden">{mobileDays[index]}</span>
          </div>
        ))}
      </div>
    );
  };

  const getExpensesForDay = (day: Date) => {
    const dayTransactions = transactions.filter((t) => isSameDay(t.date, day));
    const dayBills = bills.filter((b) => isSameDay(b.dueDate, day));
    return { transactions: dayTransactions, bills: dayBills };
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const { transactions: dayTransactions, bills: dayBills } = getExpensesForDay(cloneDay);
        const totalExpense = dayTransactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        const totalIncome = dayTransactions
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        const totalBills = dayBills.reduce((sum, b) => sum + b.amount, 0);

        const isSelected = selectedDate && isSameDay(day, selectedDate);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isTodayDate = isToday(day);

        days.push(
          <div
            key={day.toString()}
            onClick={() => {
              setSelectedDate(cloneDay);
              setShowSidebar(true);
            }}
            className={`min-h-[60px] md:min-h-[120px] border-r border-b border-gray-200 dark:border-gray-700 p-1 md:p-2 cursor-pointer transition-colors ${
              !isCurrentMonth ? 'bg-gray-50 dark:bg-gray-900/50' : 'bg-white dark:bg-gray-900'
            } ${isSelected ? 'ring-2 ring-blue-500 ring-inset' : ''} hover:bg-gray-50 dark:hover:bg-gray-800/50`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-xs md:text-sm font-medium ${
                  isTodayDate
                    ? 'bg-blue-600 text-white w-5 h-5 md:w-7 md:h-7 rounded-full flex items-center justify-center'
                    : !isCurrentMonth
                    ? 'text-gray-400 dark:text-gray-600'
                    : 'text-gray-900 dark:text-white'
                }`}
              >
                {format(day, 'd')}
              </span>
            </div>
            <div className="space-y-0.5 md:space-y-1">
              {totalExpense > 0 && (
                <div className="text-[10px] md:text-xs px-1 md:px-2 py-0.5 md:py-1 rounded bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 truncate">
                  <span className="hidden md:inline">-</span>${totalExpense.toFixed(0)}
                </div>
              )}
              {totalIncome > 0 && (
                <div className="text-[10px] md:text-xs px-1 md:px-2 py-0.5 md:py-1 rounded bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 truncate">
                  <span className="hidden md:inline">+</span>${totalIncome.toFixed(0)}
                </div>
              )}
              {totalBills > 0 && (
                <div className="hidden md:block text-xs px-2 py-1 rounded bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 truncate">
                  Bill ${totalBills.toFixed(0)}
                </div>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div>{rows}</div>;
  };

  const renderSelectedDayDetails = () => {
    if (!selectedDate) return null;

    const { transactions: dayTransactions, bills: dayBills } = getExpensesForDay(selectedDate);

    if (dayTransactions.length === 0 && dayBills.length === 0) {
      return (
        <div className="text-center py-12 text-gray-400 dark:text-gray-600">
          No expenses or bills on this day
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </h3>
        
        {dayTransactions.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Transactions</h4>
            <div className="space-y-2">
              {dayTransactions.map((transaction) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {transaction.category}
                    </p>
                    {transaction.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {transaction.description}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      transaction.type === 'income'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {dayBills.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bills Due</h4>
            <div className="space-y-2">
              {dayBills.map((bill) => (
                <motion.div
                  key={bill.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {bill.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {bill.status}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                    ${bill.amount.toFixed(2)}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-gray-900">
      <div className="flex-1 flex overflow-hidden">
        {/* Main Calendar */}
        <div className="flex-1 flex flex-col p-3 md:p-6 overflow-auto">
          {renderHeader()}
          <div className="flex-1 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            {renderDays()}
            {renderCells()}
          </div>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-80 border-l border-gray-200 dark:border-gray-700 p-6 overflow-auto bg-gray-50 dark:bg-gray-900/50">
          <AnimatePresence mode="wait">
            {renderSelectedDayDetails()}
          </AnimatePresence>
        </div>

        {/* Mobile Sidebar */}
        {showSidebar && (
          <div className="lg:hidden fixed inset-0 bg-black/50 z-50" onClick={() => setShowSidebar(false)}>
            <div 
              className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-2xl p-6 max-h-[80vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Details</h2>
                <button 
                  onClick={() => setShowSidebar(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <AnimatePresence mode="wait">
                {renderSelectedDayDetails()}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
