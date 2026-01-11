import { useState, useEffect } from 'react';
import { X, ArrowLeft, ArrowUpRight, Calendar, Receipt, Plus, Repeat } from 'lucide-react';
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { BILL_STATUS, BILL_CATEGORIES, BILL_FREQUENCIES } from '../constants/bills';
import { toast } from 'sonner';
import { PlasticButton } from './ui/plastic-button';

interface Bill {
  id: string;
  title: string;
  amount: number;
  category: string;
  dueDate: Date;
  status: keyof typeof BILL_STATUS;
  currency: string;
  frequency?: string;
}

interface AddBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  editBill?: Bill | null;
  onEditComplete?: () => void;
}

export default function AddBillModal({ isOpen, onClose, editBill, onEditComplete }: AddBillModalProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showFrequencyModal, setShowFrequencyModal] = useState(false);
  const [showDateModal, setShowDateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { currentUser } = useAuth();
  const { currency } = useCurrency();

  useEffect(() => {
    if (editBill) {
      setTitle(editBill.title);
      setAmount(editBill.amount.toString());
      setCategory(editBill.category);
      setDueDate(editBill.dueDate.toISOString().split('T')[0]);
      setFrequency(editBill.frequency || 'monthly');
    }
  }, [editBill]);

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('');
    setDueDate('');
    setFrequency('monthly');
  };

  const handleSubmit = async (saveAndAddAnother = false) => {
    if (!currentUser) return;

    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!title.trim()) {
      toast.error('Please enter a bill title');
      return;
    }

    if (!category) {
      toast.error('Please select a category');
      return;
    }

    if (!dueDate) {
      toast.error('Please select a due date');
      return;
    }

    setLoading(true);

    const billData = {
      title,
      amount: numericAmount,
      category,
      dueDate: new Date(dueDate),
      frequency,
      status: BILL_STATUS.PENDING,
      currency,
      lastUpdated: new Date(),
      userId: currentUser.uid
    };

    if (editBill) {
      const billRef = doc(db, 'users', currentUser.uid, 'bills', editBill.id);
      toast.promise(
        updateDoc(billRef, billData),
        {
          loading: 'Updating bill...',
          success: () => {
            onEditComplete?.();
            resetForm();
            onClose();
            setLoading(false);
            return 'Bill updated successfully!';
          },
          error: (error) => {
            console.error('Error updating bill:', error);
            setLoading(false);
            return 'Failed to update bill';
          },
        }
      );
    } else {
      const billsRef = collection(db, 'users', currentUser.uid, 'bills');
      toast.promise(
        addDoc(billsRef, {
          ...billData,
          createdAt: new Date(),
        }),
        {
          loading: 'Adding bill...',
          success: () => {
            if (saveAndAddAnother) {
              resetForm();
            } else {
              resetForm();
              onClose();
            }
            setLoading(false);
            return 'Bill added successfully!';
          },
          error: (error) => {
            console.error('Error adding bill:', error);
            setLoading(false);
            return 'Failed to add bill';
          },
        }
      );
    }
  };

  const getCategoryName = () => {
    const cat = BILL_CATEGORIES.find(c => c.id === category);
    return cat ? `${cat.icon} ${cat.name}` : 'Category';
  };

  const getFrequencyName = () => {
    const freq = BILL_FREQUENCIES.find(f => f.id === frequency);
    return freq ? freq.name : 'Monthly';
  };

  const formatDueDate = () => {
    if (!dueDate) return 'Select due date';
    const date = new Date(dueDate);
    const options: Intl.DateTimeFormatOptions = {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
  };

  const generateCalendarDays = () => {
    const today = new Date();
    const currentMonth = selectedDate ? selectedDate.getMonth() : today.getMonth();
    const currentYear = selectedDate ? selectedDate.getFullYear() : today.getFullYear();
    
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: (number | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return { days, currentMonth, currentYear };
  };

  const handleDateSelect = (day: number) => {
    const { currentMonth, currentYear } = generateCalendarDays();
    const selected = new Date(currentYear, currentMonth, day);
    setSelectedDate(selected);
    setDueDate(selected.toISOString().split('T')[0]);
    setShowDateModal(false);
  };

  const changeMonth = (direction: number) => {
    const today = new Date();
    const currentMonth = selectedDate ? selectedDate.getMonth() : today.getMonth();
    const currentYear = selectedDate ? selectedDate.getFullYear() : today.getFullYear();
    const newDate = new Date(currentYear, currentMonth + direction, 1);
    setSelectedDate(newDate);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-0 md:p-4">
        <div className="bg-white dark:bg-gray-900 w-full h-full md:h-auto md:max-h-[85vh] md:max-w-lg md:rounded-3xl md:shadow-2xl flex flex-col md:border md:border-gray-200 md:dark:border-gray-700">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
            <button 
              onClick={() => {
                resetForm();
                onClose();
                if (editBill) onEditComplete?.();
              }} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
            <h2 className="text-base font-medium text-gray-900 dark:text-gray-100">
              {editBill ? 'Edit Bill' : 'Add a bill'}
            </h2>
            <button 
              onClick={() => {
                resetForm();
                onClose();
                if (editBill) onEditComplete?.();
              }} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-4">
                Bill title
              </label>
              <div className="flex items-center gap-3">
                <Receipt className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  required
                  className="flex-1 bg-transparent text-gray-900 dark:text-white text-lg placeholder-gray-400 dark:placeholder-gray-500 outline-none"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Electricity bill"
                />
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-4">
                Amount
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xl text-gray-700 dark:text-gray-300">{currency}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="flex-1 bg-transparent text-gray-900 dark:text-white text-lg placeholder-gray-400 dark:placeholder-gray-500 outline-none"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
                <ArrowUpRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowDateModal(true)}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="text-gray-900 dark:text-gray-200">
                    {formatDueDate()}
                  </span>
                </div>
                <Plus className="w-5 h-5 text-gray-400" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors border border-gray-200 dark:border-gray-700"
            >
              <span className="text-gray-900 dark:text-gray-200">
                {getCategoryName()}
              </span>
              <Plus className="w-5 h-5 text-gray-400" />
            </button>

            <button
              type="button"
              onClick={() => setShowFrequencyModal(true)}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-3">
                <Repeat className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span className="text-gray-900 dark:text-gray-200">
                  {getFrequencyName()}
                </span>
              </div>
              <Plus className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-3 bg-white dark:bg-gray-900 flex-shrink-0 md:rounded-b-3xl">
            {!editBill && (
              <PlasticButton
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={loading || !amount || !title}
                variant="secondary"
                fullWidth
              >
                Save & add another
              </PlasticButton>
            )}
            <PlasticButton
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={loading || !amount || !title}
              loading={loading}
              variant="primary"
              fullWidth
            >
              {editBill ? 'Update Bill' : 'Save'}
            </PlasticButton>
          </div>
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-[150] flex items-end md:items-center justify-center md:p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-full md:max-w-md rounded-t-3xl md:rounded-3xl p-6 max-h-[80vh] overflow-y-auto animate-slide-up md:border md:border-gray-200 md:dark:border-gray-700 md:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Select Category</h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 pb-6">
              {BILL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setCategory(cat.id);
                    setShowCategoryModal(false);
                  }}
                  className={`p-4 rounded-xl text-left transition-colors ${
                    category === cat.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-750'
                  }`}
                >
                  <div className="text-2xl mb-1">{cat.icon}</div>
                  <div className="text-sm font-medium">{cat.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showFrequencyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-[150] flex items-end md:items-center justify-center md:p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-full md:max-w-md rounded-t-3xl md:rounded-3xl p-6 max-h-[80vh] overflow-y-auto animate-slide-up md:border md:border-gray-200 md:dark:border-gray-700 md:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Select Frequency</h3>
              <button
                onClick={() => setShowFrequencyModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
            <div className="space-y-2 pb-6">
              {BILL_FREQUENCIES.map((freq) => (
                <button
                  key={freq.id}
                  onClick={() => {
                    setFrequency(freq.id);
                    setShowFrequencyModal(false);
                  }}
                  className={`w-full p-4 rounded-xl text-left transition-colors ${
                    frequency === freq.id
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-750'
                  }`}
                >
                  {freq.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showDateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-[150] flex items-end md:items-center justify-center md:p-4">
          <div className="bg-white dark:bg-gray-900 w-full max-w-full md:max-w-md rounded-t-3xl md:rounded-3xl p-6 max-h-[80vh] overflow-y-auto animate-slide-up md:border md:border-gray-200 md:dark:border-gray-700 md:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Select Due Date</h3>
              <button
                onClick={() => setShowDateModal(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </button>
            </div>
            
            <div className="pb-6">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h4 className="text-base font-medium text-gray-900 dark:text-gray-100">
                  {new Date(
                    selectedDate || new Date()
                  ).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h4>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                >
                  <ArrowUpRight className="w-5 h-5 rotate-90" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {generateCalendarDays().days.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} />;
                  }
                  
                  const { currentMonth, currentYear } = generateCalendarDays();
                  const dateObj = new Date(currentYear, currentMonth, day);
                  const isSelected = dueDate === dateObj.toISOString().split('T')[0];
                  const isToday = new Date().toDateString() === dateObj.toDateString();
                  
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDateSelect(day)}
                      className={`aspect-square rounded-lg p-2 text-sm font-medium transition-colors ${
                        isSelected
                          ? 'bg-blue-500 text-white'
                          : isToday
                          ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-200'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
