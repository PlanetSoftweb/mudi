import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { BILL_CATEGORIES, BILL_STATUS } from '../constants/bills';
import { format, isAfter, isToday, differenceInDays, startOfMonth, endOfMonth } from 'date-fns';
import {
  AlertCircle,
  Check,
  Clock,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  DollarSign,
  CheckCircle2,
  Download,
  Search,
  List,
  BarChart3,
} from 'lucide-react';
import { toast } from 'sonner';
import AddBillModal from '../components/AddBillModal';
import { ConfirmDialog } from '../components/ui/confirm-dialog';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface Bill {
  id: string;
  title: string;
  amount: number;
  category: string;
  dueDate: Date;
  status: typeof BILL_STATUS[keyof typeof BILL_STATUS];
  currency: string;
  recurring?: boolean;
  notes?: string;
  frequency?: string;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  paid: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400', border: 'border-green-200 dark:border-green-800' },
  pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-600 dark:text-yellow-400', border: 'border-yellow-200 dark:border-yellow-800' },
  overdue: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-800' },
};

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Bills() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'queue' | 'reports'>('queue');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [billToDelete, setBillToDelete] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const { formatAmount } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightedBillRef = useRef<HTMLDivElement>(null);

  const highlightedBillId = searchParams.get('highlight');

  useEffect(() => {
    if (!currentUser) return;

    const billsRef = collection(db, 'users', currentUser.uid, 'bills');
    const q = query(billsRef, orderBy('dueDate', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const billData = snapshot.docs.map((doc) => {
        const data = doc.data();
        const dueDate = data.dueDate instanceof Timestamp 
          ? data.dueDate.toDate() 
          : new Date(data.dueDate);

        let status = data.status;
        if (isAfter(new Date(), dueDate) && status === 'pending') {
          status = 'overdue';
        }

        return {
          id: doc.id,
          ...data,
          dueDate,
          status,
        };
      }) as Bill[];

      setBills(billData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching bills:', error);
      toast.error('Failed to load bills');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    if (highlightedBillId) {
      setActiveTab('queue');
      setFilter('all');
      
      setTimeout(() => {
        if (highlightedBillRef.current) {
          highlightedBillRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      
      setTimeout(() => {
        setSearchParams({});
      }, 3000);
    }
  }, [highlightedBillId, setSearchParams]);

  const handleStatusChange = async (billId: string, newStatus: string) => {
    if (!currentUser) return;

    try {
      const billRef = doc(db, 'users', currentUser.uid, 'bills', billId);
      await updateDoc(billRef, { 
        status: newStatus,
        lastUpdated: new Date()
      });
      
      toast.success(`Bill marked as ${newStatus}`);
    } catch (error) {
      console.error('Error updating bill status:', error);
      toast.error('Failed to update bill status');
    }
  };

  const handleDeleteBill = (billId: string) => {
    setBillToDelete(billId);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteBill = async () => {
    if (!currentUser || !billToDelete) return;

    try {
      const billRef = doc(db, 'users', currentUser.uid, 'bills', billToDelete);
      await deleteDoc(billRef);
      toast.success('Bill deleted successfully');
    } catch (error) {
      console.error('Error deleting bill:', error);
      toast.error('Failed to delete bill');
    }
    setBillToDelete(null);
  };

  const getBillCategory = (categoryId: string) => {
    return BILL_CATEGORIES.find((cat) => cat.id === categoryId) || {
      name: 'Other',
      icon: '📝',
    };
  };

  const currentMonth = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  
  const monthlyBills = bills.filter(b => 
    b.dueDate >= currentMonth && b.dueDate <= monthEnd
  );

  const totalDue = monthlyBills
    .filter(b => b.status !== 'paid')
    .reduce((sum, b) => sum + b.amount, 0);

  const totalPaid = monthlyBills
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.amount, 0);

  const overdueBills = bills.filter(b => b.status === 'overdue');
  const pendingBills = bills.filter(b => b.status === 'pending');
  const paidBills = monthlyBills.filter(b => b.status === 'paid');

  const categoryBreakdown = monthlyBills.reduce((acc: { [key: string]: number }, bill) => {
    acc[bill.category] = (acc[bill.category] || 0) + bill.amount;
    return acc;
  }, {});

  const categoryData = Object.entries(categoryBreakdown).map(([category, amount]) => {
    const categoryInfo = getBillCategory(category);
    return {
      name: categoryInfo.name,
      value: amount,
      icon: categoryInfo.icon,
    };
  });

  const upcomingBills = bills
    .filter(b => b.status === 'pending')
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
    .slice(0, 5);

  const filteredBills = bills.filter(bill => {
    const matchesFilter = filter === 'all' || bill.status === filter;
    const matchesSearch = bill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         getBillCategory(bill.category).name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Bill</span>
        </button>
        <button className="hidden md:flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg transition-colors">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Due</span>
            <DollarSign className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatAmount(totalDue)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{pendingBills.length} pending bills</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Paid This Month</span>
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatAmount(totalPaid)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{paidBills.length} bills paid</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Overdue</span>
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overdueBills.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {overdueBills.length > 0 ? 'Needs attention' : 'All clear!'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Total Bills</span>
            <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{monthlyBills.length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">This month</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex">
            <button
              onClick={() => setActiveTab('queue')}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors ${
                activeTab === 'queue'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="font-medium">Bills Queue</span>
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-colors ${
                activeTab === 'reports'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="font-medium">Reports & Details</span>
            </button>
          </div>
        </div>

        {activeTab === 'queue' && (
          <div className="p-4 md:p-6 space-y-4">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    filter === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    filter === 'pending'
                      ? 'bg-yellow-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  Pending
                </button>
                <button
                  onClick={() => setFilter('paid')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    filter === 'paid'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  Paid
                </button>
                <button
                  onClick={() => setFilter('overdue')}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    filter === 'overdue'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  Overdue
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {filteredBills.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-12">No bills found</p>
              ) : (
                filteredBills.map((bill) => {
                  const categoryInfo = getBillCategory(bill.category);
                  const daysUntil = differenceInDays(bill.dueDate, new Date());
                  const statusColor = STATUS_COLORS[bill.status];
                  const isHighlighted = bill.id === highlightedBillId;

                  return (
                    <div
                      key={bill.id}
                      ref={isHighlighted ? highlightedBillRef : null}
                      className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                        isHighlighted
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg animate-pulse'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start gap-3 md:gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <span className="text-2xl md:text-3xl flex-shrink-0">{categoryInfo.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h3 className="font-semibold text-gray-900 dark:text-white">{bill.title}</h3>
                              {bill.recurring && (
                                <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded flex-shrink-0">
                                  Recurring
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs md:text-sm text-gray-500 dark:text-gray-400">
                              <span>{categoryInfo.name}</span>
                              <span className="hidden sm:inline">•</span>
                              <span className="whitespace-nowrap">{format(bill.dueDate, 'MMM d, yyyy')}</span>
                              <span className="hidden sm:inline">•</span>
                              <span className={`whitespace-nowrap ${daysUntil < 0 ? 'text-red-600 dark:text-red-400' : ''}`}>
                                {daysUntil >= 0 
                                  ? isToday(bill.dueDate) 
                                    ? 'Due today' 
                                    : `In ${daysUntil} days`
                                  : `${Math.abs(daysUntil)} days ago`
                                }
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between md:justify-end gap-3 md:gap-4">
                          <div>
                            <p className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                              {formatAmount(bill.amount)}
                            </p>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.text}`}>
                              {bill.status === 'paid' && <Check className="w-3 h-3 mr-1" />}
                              {bill.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                              {bill.status === 'overdue' && <AlertCircle className="w-3 h-3 mr-1" />}
                              {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                            </span>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row gap-2">
                            <select
                              value={bill.status}
                              onChange={(e) => handleStatusChange(bill.id, e.target.value)}
                              className={`px-2 md:px-3 py-1.5 text-xs md:text-sm rounded-lg border-2 font-medium transition-colors ${statusColor.bg} ${statusColor.text} ${statusColor.border}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="paid">Paid</option>
                              <option value="overdue">Overdue</option>
                            </select>
                            
                            <div className="flex gap-1">
                              <button
                                onClick={() => setEditingBill(bill)}
                                className="p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteBill(bill.id)}
                                className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {bill.notes && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-sm text-gray-600 dark:text-gray-400">{bill.notes}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bills by Category</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {categoryData.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatAmount(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Bills</h3>
                <div className="space-y-3">
                  {upcomingBills.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">No upcoming bills</p>
                  ) : (
                    upcomingBills.map((bill) => {
                      const daysUntil = differenceInDays(bill.dueDate, new Date());
                      const categoryInfo = getBillCategory(bill.category);
                      const isUrgent = daysUntil <= 3;

                      return (
                        <div
                          key={bill.id}
                          className={`flex items-center justify-between p-3 rounded-lg ${
                            isUrgent 
                              ? 'bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                              : 'bg-white dark:bg-gray-800'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{categoryInfo.icon}</span>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white text-sm">{bill.title}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {isToday(bill.dueDate) ? 'Due today' : `Due in ${daysUntil} days`} • {format(bill.dueDate, 'MMM d')}
                              </p>
                            </div>
                          </div>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {formatAmount(bill.amount)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Detailed Bills List</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-white dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Bill</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Due Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {bills.map((bill) => {
                      const categoryInfo = getBillCategory(bill.category);
                      const statusColor = STATUS_COLORS[bill.status];

                      return (
                        <tr key={bill.id} className="bg-white dark:bg-gray-800">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{categoryInfo.icon}</span>
                              <span className="font-medium text-gray-900 dark:text-white">{bill.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{categoryInfo.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {format(bill.dueDate, 'MMM d, yyyy')}
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                            {formatAmount(bill.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor.bg} ${statusColor.text}`}>
                              {bill.status.charAt(0).toUpperCase() + bill.status.slice(1)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={confirmDeleteBill}
        title="Delete Bill"
        message="Are you sure you want to delete this bill? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      {isAddModalOpen && (
        <AddBillModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}

      {editingBill && (
        <AddBillModal
          isOpen={!!editingBill}
          onClose={() => setEditingBill(null)}
          editBill={editingBill}
        />
      )}
    </div>
  );
}
