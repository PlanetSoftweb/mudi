import { useState, useEffect } from 'react';
import { X, ArrowLeft, ArrowUpRight, Wallet, Plus } from 'lucide-react';
import { collection, addDoc, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { toast } from 'sonner';
import { PlasticButton } from './ui/plastic-button';
import { TRANSACTION_CATEGORIES } from '../constants/transactions';

interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  categoryName?: string;
  amount: number;
  description: string;
  date: Date;
  paymentMethod?: string;
  currency: string;
}

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType?: 'income' | 'expense';
  editTransaction?: Transaction | null;
}

interface CategoryItem {
  id: string;
  name: string;
  icon: string;
}

const defaultCategories = {
  income: [...TRANSACTION_CATEGORIES.income],
  expense: [...TRANSACTION_CATEGORIES.expense],
};

export default function AddExpenseModal({ isOpen, onClose, initialType = 'expense', editTransaction = null }: AddExpenseModalProps) {
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>(initialType);
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const { currentUser } = useAuth();
  const { currency } = useCurrency();
  const [categories, setCategories] = useState<{
    income: CategoryItem[];
    expense: CategoryItem[];
  }>(defaultCategories);

  // Load edit transaction data
  useEffect(() => {
    if (editTransaction && isOpen) {
      setAmount(editTransaction.amount.toString());
      setType(editTransaction.type);
      setDescription(editTransaction.description);
      setPaymentMethod(editTransaction.paymentMethod || 'CASH');
      setSelectedDate(editTransaction.date);
      
      const allCategories = [...(categories[editTransaction.type] || [])];
      const foundCategory = allCategories.find(cat => 
        cat.id === editTransaction.category || cat.name === editTransaction.category
      );
      if (foundCategory) {
        setSelectedCategory(foundCategory);
      } else if (editTransaction.categoryName) {
        setSelectedCategory({
          id: editTransaction.category,
          name: editTransaction.categoryName,
          icon: '📊'
        });
      }
    }
  }, [editTransaction, isOpen, categories]);

  // Load custom categories from Firestore
  useEffect(() => {
    if (currentUser && isOpen) {
      loadCustomCategories();
    }
  }, [currentUser, isOpen]);

  const loadCustomCategories = async () => {
    if (!currentUser) return;

    try {
      const preferencesDoc = await getDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences')
      );

      if (preferencesDoc.exists()) {
        const data = preferencesDoc.data();
        if (data.customCategories) {
          // Merge default categories with custom categories
          const customIncome = data.customCategories.income || [];
          const customExpense = data.customCategories.expense || [];

          setCategories({
            income: [...defaultCategories.income, ...customIncome],
            expense: [...defaultCategories.expense, ...customExpense],
          });
        }
      }
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const paymentMethods = ['CASH', 'CARD', 'UPI', 'BANK'];

  const resetForm = () => {
    setAmount('');
    setSelectedCategory(null);
    setDescription('');
    setType(initialType);
    setPaymentMethod('CASH');
    setSelectedDate(new Date());
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    return now.toLocaleDateString('en-US', options).replace(',', ', ');
  };

  async function handleSubmit(saveAndAddAnother = false) {
    if (!currentUser) return;

    try {
      setLoading(true);
      const numericAmount = parseFloat(amount);
      
      if (isNaN(numericAmount) || numericAmount <= 0) {
        toast.error('Please enter a valid amount greater than 0');
        return;
      }

      if (!selectedCategory) {
        toast.error('Please select a category');
        return;
      }

      const transactionData = {
        amount: numericAmount,
        type,
        category: selectedCategory.id,
        categoryName: selectedCategory.name,
        description: description || `${type === 'income' ? 'Income' : 'Expense'} via ${paymentMethod}`,
        paymentMethod,
        date: selectedDate,
        currency,
        lastUpdated: new Date(),
        userId: currentUser.uid
      };

      if (editTransaction) {
        // Update existing transaction
        await updateDoc(doc(db, 'users', currentUser.uid, 'transactions', editTransaction.id), transactionData);
        toast.success('Transaction updated successfully!');
      } else {
        // Add new transaction
        const transactionRef = collection(db, 'users', currentUser.uid, 'transactions');
        await addDoc(transactionRef, { ...transactionData, createdAt: new Date() });
        toast.success(`${type === 'income' ? 'Income' : 'Expense'} added successfully!`);
      }
      
      if (saveAndAddAnother && !editTransaction) {
        resetForm();
      } else {
        resetForm();
        onClose();
      }
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error(`Failed to save ${type}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }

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
              }} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
            <h2 className="text-base font-medium text-gray-900 dark:text-gray-100">{editTransaction ? 'Edit transaction' : 'Add a transaction'}</h2>
            <button 
              onClick={() => {
                resetForm();
                onClose();
              }} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex gap-2">
              <PlasticButton
                type="button"
                variant={type === 'expense' ? 'danger' : 'secondary'}
                onClick={() => setType('expense')}
                className="flex-1"
                size="sm"
              >
                Spend
              </PlasticButton>
              <PlasticButton
                type="button"
                variant={type === 'income' ? 'success' : 'secondary'}
                onClick={() => setType('income')}
                className="flex-1"
                size="sm"
              >
                Income
              </PlasticButton>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700">
              <label className="block text-xs text-gray-600 dark:text-gray-400 mb-2">
                Amount {type === 'expense' ? 'spent' : 'received'}
              </label>
              <div className="flex items-center gap-2">
                <span className="text-base text-gray-700 dark:text-gray-300">{currency}</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 outline-none"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700">
              <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                Description
              </label>
              <input
                type="text"
                className="w-full bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 outline-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a note (optional)"
              />
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 border border-gray-200 dark:border-gray-700">
              <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                Date & Time
              </label>
              <input
                type="datetime-local"
                className="w-full bg-transparent text-sm text-gray-900 dark:text-white outline-none cursor-pointer"
                value={selectedDate.toISOString().slice(0, 16)}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
              />
            </div>

            <div className="flex gap-2">
              <div className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700">
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-transparent text-sm text-gray-900 dark:text-white outline-none cursor-pointer"
                >
                  {paymentMethods.map((method) => (
                    <option key={method} value={method} className="bg-white dark:bg-gray-800">
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowCategoryModal(true)}
              className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl p-3 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{selectedCategory?.icon || '📊'}</span>
                <span className="text-sm text-gray-900 dark:text-gray-200">
                  {selectedCategory?.name || 'Select Category'}
                </span>
              </div>
              <Plus className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          <div className="p-3 border-t border-gray-200 dark:border-gray-700 space-y-2 bg-white dark:bg-gray-900 flex-shrink-0 md:rounded-b-3xl">
            <PlasticButton
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={loading || !amount}
              loading={loading}
              variant="primary"
              fullWidth
              size="sm"
            >
              Save
            </PlasticButton>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={loading || !amount}
              className="w-full text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 py-1"
            >
              Save & add another
            </button>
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
              {categories[type].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setShowCategoryModal(false);
                  }}
                  className={`p-4 rounded-xl text-left transition-colors ${
                    selectedCategory?.id === cat.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-750'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{cat.icon}</span>
                    <span className="font-medium">{cat.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
