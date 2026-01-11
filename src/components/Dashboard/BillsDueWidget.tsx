import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { FileText, AlertCircle, Clock, ArrowRight } from 'lucide-react';
import { format, isToday, isTomorrow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import DashboardWidget from './DashboardWidget';

interface Bill {
  id: string;
  title: string;
  amount: number;
  dueDate: Date;
  currency: string;
  status: string;
}

export default function BillsDueWidget() {
  const [bills, setBills] = useState<Bill[]>([]);
  const { currentUser } = useAuth();
  const { formatAmount } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;

    const billsRef = collection(db, 'users', currentUser.uid, 'bills');
    const q = query(
      billsRef,
      where('status', '==', 'pending'),
      orderBy('dueDate', 'asc'),
      limit(4)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const billData = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          dueDate: data.dueDate instanceof Timestamp ? data.dueDate.toDate() : new Date(data.dueDate),
        };
      }) as Bill[];

      setBills(billData);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const getBillStatus = (dueDate: Date) => {
    if (isToday(dueDate)) return { text: 'Due Today', color: 'text-red-600 dark:text-red-400', icon: AlertCircle };
    if (isTomorrow(dueDate)) return { text: 'Due Tomorrow', color: 'text-yellow-600 dark:text-yellow-400', icon: Clock };
    return { text: format(dueDate, 'MMM d'), color: 'text-gray-600 dark:text-gray-400', icon: Clock };
  };

  return (
    <DashboardWidget
      title="Upcoming Bills"
      icon={<FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
    >
      <div className="space-y-3">
        {bills.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            No upcoming bills
          </p>
        ) : (
          bills.map((bill) => {
            const status = getBillStatus(bill.dueDate);
            const StatusIcon = status.icon;

            return (
              <div
                key={bill.id}
                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                onClick={() => navigate(`/dashboard/bills?highlight=${bill.id}`)}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <StatusIcon className={`w-4 h-4 flex-shrink-0 ${status.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {bill.title}
                    </p>
                    <p className={`text-xs ${status.color}`}>{status.text}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white ml-2">
                  {formatAmount(bill.amount, bill.currency)}
                </p>
              </div>
            );
          })
        )}

        {bills.length > 0 && (
          <button
            onClick={() => navigate('/dashboard/bills')}
            className="w-full flex items-center justify-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 py-2 transition-colors"
          >
            View All Bills
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </DashboardWidget>
  );
}
