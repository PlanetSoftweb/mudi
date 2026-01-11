import { useState, useEffect } from 'react';
import {
  DollarSign,
  CreditCard as CreditCardIcon,
  Plus,
  Wallet,
  Palette,
  Target,
  Calendar as CalendarIcon,
  Tag,
  Trash2,
  X,
  Settings as SettingsIcon,
  Bell,
  Globe
} from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import CreditCard from '../components/CreditCards/CreditCard';
import AddCardModal from '../components/CreditCards/AddCardModal';
import { detectCardType, type CardType } from '../utils/cardDetection';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
];

export default function Settings() {
  const { currency, setCurrency } = useCurrency();
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    billReminders: true,
    weeklyReports: true,
  });
  const [isChangingCurrency, setIsChangingCurrency] = useState(false);
  const [cards, setCards] = useState<Array<{
    id: string;
    cardNumber: string;
    cardholderName: string;
    expiryDate: string;
    cardType: CardType;
    nickname?: string;
    isPrimary: boolean;
  }>>([]);
  const [showAddCard, setShowAddCard] = useState(false);

  const [preferences, setPreferences] = useState({
    accentColor: 'indigo',
    decimalPlaces: 2,
    dateFormat: 'MM/DD/YYYY',
    monthlyBudget: 0,
  });
  const [customCategories, setCustomCategories] = useState<{
    income: Array<{ id: string; name: string; icon: string }>;
    expense: Array<{ id: string; name: string; icon: string }>;
  }>({
    income: [],
    expense: [],
  });
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryType, setNewCategoryType] = useState<'income' | 'expense'>('expense');

  useEffect(() => {
    if (currentUser) {
      loadUserSettings();
    }
  }, [currentUser]);

  const loadUserSettings = async () => {
    if (!currentUser) return;

    try {
      const cardsDoc = await getDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'cards')
      );
      if (cardsDoc.exists()) {
        const data = cardsDoc.data();
        if (data.cards) setCards(data.cards);
      }

      const preferencesDoc = await getDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences')
      );
      if (preferencesDoc.exists()) {
        const data = preferencesDoc.data();
        if (data.accentColor) setPreferences(prev => ({ ...prev, accentColor: data.accentColor }));
        if (data.decimalPlaces !== undefined) setPreferences(prev => ({ ...prev, decimalPlaces: data.decimalPlaces }));
        if (data.dateFormat) setPreferences(prev => ({ ...prev, dateFormat: data.dateFormat }));
        if (data.monthlyBudget !== undefined) setPreferences(prev => ({ ...prev, monthlyBudget: data.monthlyBudget }));
        if (data.customCategories) setCustomCategories(data.customCategories);
      }

      const notificationsDoc = await getDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'notifications')
      );
      if (notificationsDoc.exists()) {
        setNotifications(prev => ({ ...prev, ...notificationsDoc.data() }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleCurrencyChange = async (newCurrency: string) => {
    try {
      setIsChangingCurrency(true);
      await setCurrency(newCurrency);
      toast.success('Currency updated successfully');
    } catch (error) {
      toast.error('Failed to update currency');
    } finally {
      setIsChangingCurrency(false);
    }
  };

  const handleAddCard = async (cardData: {
    cardNumber: string;
    cardholderName: string;
    expiryDate: string;
    cvv: string;
    nickname?: string;
  }) => {
    if (!currentUser) return;

    try {
      const cardType = detectCardType(cardData.cardNumber);
      const maskedNumber = cardData.cardNumber.replace(/\s/g, '').replace(/^(\d{12})/, '************');
      
      const newCard = {
        id: `card_${Date.now()}`,
        cardNumber: maskedNumber,
        cardholderName: cardData.cardholderName,
        expiryDate: cardData.expiryDate,
        cardType,
        nickname: cardData.nickname,
        isPrimary: cards.length === 0,
      };

      const updatedCards = [...cards, newCard];
      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'cards'),
        { cards: updatedCards },
        { merge: true }
      );

      setCards(updatedCards);
      toast.success('Card added successfully');
    } catch (error) {
      console.error('Error adding card:', error);
      toast.error('Failed to add card');
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!currentUser) return;

    try {
      const updatedCards = cards.filter(card => card.id !== cardId);
      
      if (updatedCards.length > 0 && cards.find(c => c.id === cardId)?.isPrimary) {
        updatedCards[0].isPrimary = true;
      }

      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'cards'),
        { cards: updatedCards },
        { merge: true }
      );

      setCards(updatedCards);
      toast.success('Card deleted successfully');
    } catch (error) {
      console.error('Error deleting card:', error);
      toast.error('Failed to delete card');
    }
  };

  const handleSetPrimaryCard = async (cardId: string) => {
    if (!currentUser) return;

    try {
      const updatedCards = cards.map(card => ({
        ...card,
        isPrimary: card.id === cardId,
      }));

      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'cards'),
        { cards: updatedCards },
        { merge: true }
      );

      setCards(updatedCards);
      toast.success('Primary card updated');
    } catch (error) {
      console.error('Error setting primary card:', error);
      toast.error('Failed to update primary card');
    }
  };

  const handlePreferenceChange = async (key: string, value: any) => {
    if (!currentUser) return;

    try {
      const updatedPreferences = { ...preferences, [key]: value };
      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences'),
        { [key]: value },
        { merge: true }
      );
      setPreferences(updatedPreferences);
      toast.success('Preference updated');
    } catch (error) {
      console.error('Error updating preference:', error);
      toast.error('Failed to update preference');
    }
  };

  const handleNotificationChange = async (key: string, value: boolean) => {
    if (!currentUser) return;

    try {
      const updatedNotifications = { ...notifications, [key]: value };
      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'notifications'),
        { [key]: value },
        { merge: true }
      );
      setNotifications(updatedNotifications);
      toast.success('Notification settings updated');
    } catch (error) {
      console.error('Error updating notifications:', error);
      toast.error('Failed to update notification settings');
    }
  };

  const handleAddCustomCategory = async (formData: FormData) => {
    if (!currentUser) return;

    const categoryName = formData.get('name') as string;
    const categoryIcon = formData.get('icon') as string;

    if (!categoryName || !categoryIcon) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const newCategory = {
        id: categoryName.toLowerCase().replace(/\s+/g, '_'),
        name: categoryName,
        icon: categoryIcon,
      };

      const updatedCategories = {
        ...customCategories,
        [newCategoryType]: [...customCategories[newCategoryType], newCategory],
      };

      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences'),
        { customCategories: updatedCategories },
        { merge: true }
      );

      setCustomCategories(updatedCategories);
      setShowAddCategory(false);
      toast.success('Category added successfully');
    } catch (error) {
      console.error('Error adding category:', error);
      toast.error('Failed to add category');
    }
  };

  const handleDeleteCustomCategory = async (type: 'income' | 'expense', categoryId: string) => {
    if (!currentUser) return;

    try {
      const updatedCategories = {
        ...customCategories,
        [type]: customCategories[type].filter(cat => cat.id !== categoryId),
      };

      await setDoc(
        doc(db, 'users', currentUser.uid, 'settings', 'preferences'),
        { customCategories: updatedCategories },
        { merge: true }
      );

      setCustomCategories(updatedCategories);
      toast.success('Category deleted successfully');
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  const accentColors = [
    { name: 'Blue', value: 'blue', class: 'bg-blue-500' },
    { name: 'Indigo', value: 'indigo', class: 'bg-indigo-500' },
    { name: 'Cyan', value: 'cyan', class: 'bg-cyan-500' },
    { name: 'Green', value: 'green', class: 'bg-green-500' },
    { name: 'Red', value: 'red', class: 'bg-red-500' },
    { name: 'Sky', value: 'sky', class: 'bg-sky-500' },
    { name: 'Teal', value: 'teal', class: 'bg-teal-500' },
    { name: 'Orange', value: 'orange', class: 'bg-orange-500' },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
            <SettingsIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
            <p className="text-gray-600 dark:text-gray-400">Customize your experience</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            <span className="hidden sm:inline">General</span>
          </TabsTrigger>
          <TabsTrigger value="currency" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            <span className="hidden sm:inline">Currency</span>
          </TabsTrigger>
          <TabsTrigger value="cards" className="flex items-center gap-2">
            <Wallet className="w-4 h-4" />
            <span className="hidden sm:inline">Cards</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Palette className="w-5 h-5 text-indigo-500" />
              Appearance
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
                  Accent Color
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {accentColors.map((color) => (
                    <motion.button
                      key={color.value}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handlePreferenceChange('accentColor', color.value)}
                      className={`w-12 h-12 rounded-xl ${color.class} ${
                        preferences.accentColor === color.value
                          ? 'ring-4 ring-offset-2 ring-gray-400 dark:ring-gray-500 dark:ring-offset-gray-900'
                          : 'hover:scale-110'
                      } transition-all`}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-indigo-500" />
              Preferences
            </h3>

            <div className="space-y-6">
              <SettingItem
                icon={Target}
                label="Monthly Budget Goal"
                description="Set your target monthly spending limit"
              >
                <input
                  type="number"
                  value={preferences.monthlyBudget}
                  onChange={(e) => handlePreferenceChange('monthlyBudget', parseFloat(e.target.value) || 0)}
                  className="input max-w-xs"
                  placeholder="Enter budget"
                  min="0"
                  step="100"
                />
              </SettingItem>

              <SettingItem
                icon={Globe}
                label="Decimal Places"
                description="Number of decimal places for currency amounts"
              >
                <select
                  value={preferences.decimalPlaces}
                  onChange={(e) => handlePreferenceChange('decimalPlaces', parseInt(e.target.value))}
                  className="input max-w-xs"
                >
                  <option value="0">0 (1234)</option>
                  <option value="2">2 (1234.56)</option>
                  <option value="3">3 (1234.567)</option>
                </select>
              </SettingItem>

              <SettingItem
                icon={CalendarIcon}
                label="Date Format"
                description="Choose your preferred date format"
              >
                <select
                  value={preferences.dateFormat}
                  onChange={(e) => handlePreferenceChange('dateFormat', e.target.value)}
                  className="input max-w-xs"
                >
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </SettingItem>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <Tag className="w-5 h-5 text-indigo-500" />
                Custom Categories
              </h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddCategory(true)}
                className="btn btn-primary flex items-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" /> Add
              </motion.button>
            </div>

            {(customCategories.expense.length > 0 || customCategories.income.length > 0) ? (
              <div className="space-y-6">
                {customCategories.expense.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Expense Categories
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {customCategories.expense.map((category) => (
                        <CategoryBadge
                          key={category.id}
                          category={category}
                          onDelete={() => handleDeleteCustomCategory('expense', category.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {customCategories.income.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                      Income Categories
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {customCategories.income.map((category) => (
                        <CategoryBadge
                          key={category.id}
                          category={category}
                          onDelete={() => handleDeleteCustomCategory('income', category.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Tag className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No custom categories yet</p>
              </div>
            )}
          </motion.div>
        </TabsContent>

        {/* Currency Settings */}
        <TabsContent value="currency">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              Default Currency
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {currencies.map((curr) => (
                <motion.button
                  key={curr.code}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCurrencyChange(curr.code)}
                  disabled={isChangingCurrency}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    currency === curr.code
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  } disabled:opacity-50`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-lg">{curr.symbol}</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{curr.code}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{curr.name}</div>
                    </div>
                    {currency === curr.code && (
                      <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white" />
                      </div>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </TabsContent>

        {/* Payment Cards */}
        <TabsContent value="cards">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <Wallet className="w-5 h-5 text-blue-500" />
                Payment Cards
              </h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddCard(true)}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Card
              </motion.button>
            </div>

            {cards.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 flex items-center justify-center">
                  <CreditCardIcon className="w-10 h-10 text-blue-500" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">No cards yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                  Add your payment cards to track spending and manage payments easily
                </p>
                <button
                  onClick={() => setShowAddCard(true)}
                  className="btn btn-primary inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Your First Card
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {cards.map((card) => (
                    <CreditCard
                      key={card.id}
                      {...card}
                      onEdit={() => handleSetPrimaryCard(card.id)}
                      onDelete={() => handleDeleteCard(card.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            <AddCardModal
              isOpen={showAddCard}
              onClose={() => setShowAddCard(false)}
              onSave={handleAddCard}
            />
          </motion.div>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-yellow-500" />
              Notification Preferences
            </h3>

            <div className="space-y-4">
              <ToggleSetting
                label="Email Notifications"
                description="Receive important updates via email"
                enabled={notifications.email}
                onToggle={(val) => handleNotificationChange('email', val)}
              />
              <ToggleSetting
                label="Push Notifications"
                description="Get real-time updates on your device"
                enabled={notifications.push}
                onToggle={(val) => handleNotificationChange('push', val)}
              />
              <ToggleSetting
                label="Bill Reminders"
                description="Remind me before bills are due"
                enabled={notifications.billReminders}
                onToggle={(val) => handleNotificationChange('billReminders', val)}
              />
              <ToggleSetting
                label="Weekly Reports"
                description="Get a summary of your spending every week"
                enabled={notifications.weeklyReports}
                onToggle={(val) => handleNotificationChange('weeklyReports', val)}
              />
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Add Category Modal */}
      <AnimatePresence>
        {showAddCategory && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Add Custom Category</h3>
                <button
                  onClick={() => setShowAddCategory(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddCustomCategory(new FormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium mb-2">Category Type</label>
                  <select
                    value={newCategoryType}
                    onChange={(e) => setNewCategoryType(e.target.value as 'income' | 'expense')}
                    className="input w-full"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Category Name</label>
                  <input
                    name="name"
                    type="text"
                    required
                    className="input w-full"
                    placeholder="e.g., Coffee, Gym"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Emoji Icon</label>
                  <input
                    name="icon"
                    type="text"
                    required
                    className="input w-full text-2xl"
                    placeholder="☕"
                    maxLength={2}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(false)}
                    className="flex-1 btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn btn-primary">
                    Add Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SettingItem({ icon: Icon, label, description, children }: any) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-gray-200 dark:border-gray-700 last:border-0 last:pb-0">
      <div className="flex items-start gap-3 flex-1">
        <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
          <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="flex-1">
          <h4 className="font-medium text-gray-900 dark:text-white">{label}</h4>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="sm:ml-auto">{children}</div>
    </div>
  );
}

function ToggleSetting({ label, description, enabled, onToggle }: { label: string; description: string; enabled: boolean; onToggle: (value: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
      <div>
        <h4 className="font-medium text-gray-900 dark:text-white">{label}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

function CategoryBadge({ category, onDelete }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group flex items-center justify-between p-3 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-800/50 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <span className="text-xl">{category.icon}</span>
        <span className="text-sm font-medium truncate">{category.name}</span>
      </div>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-red-500 transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
