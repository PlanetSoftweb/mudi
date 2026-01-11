import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  orderBy, 
  Timestamp, 
  addDoc, 
  updateDoc, 
  doc, 
  getDocs,
  deleteDoc,
  DocumentReference
} from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { toast } from 'sonner';
import { playNotificationSound } from './playNotificationSound';
import type { Notification } from '../components/Notifications/types';

const firebaseConfig = {
  apiKey: "AIzaSyAVUZwM655wE0jtiF4uiZNGyeWfRECAK1g",
  authDomain: "expense-tracker-81a37.firebaseapp.com",
  projectId: "expense-tracker-81a37",
  storageBucket: "expense-tracker-81a37.firebasestorage.app",
  messagingSenderId: "329138414472",
  appId: "1:329138414472:web:85e2c8fb80b9db6101503d",
  measurementId: "G-K7LKZNMTYK"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

let analytics = null;
isSupported().then(supported => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

interface Bill {
  id: string;
  title: string;
  amount: number;
  currency: string;
  dueDate: Date | Timestamp;
  status: 'paid' | 'pending' | 'overdue';
}

let lastNotificationTime: { [key: string]: number } = {};

// Helper function to check if a bill needs notification
const shouldNotifyForBill = (bill: Bill) => {
  // Don't notify for paid bills
  if (bill.status === 'paid') return false;

  const dueDate = bill.dueDate instanceof Timestamp ? bill.dueDate.toDate() : new Date(bill.dueDate);
  const today = new Date();
  const daysDiff = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

  // Notify for bills:
  // 1. Due tomorrow
  // 2. Due today
  // 3. Overdue
  return daysDiff <= 1 || daysDiff < 0;
};

// Helper function to create bill notifications
export const createBillNotification = async (userId: string, bill: Bill) => {
  try {
    if (!shouldNotifyForBill(bill)) return;

    const notificationsRef = collection(db, 'users', userId, 'notifications');
    const dueDate = bill.dueDate instanceof Timestamp ? bill.dueDate.toDate() : new Date(bill.dueDate);
    const today = new Date();
    const daysDiff = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    // Check if we've shown a notification for this bill recently (within 12 hours)
    const now = Date.now();
    const lastTime = lastNotificationTime[bill.id] || 0;
    if (now - lastTime < 12 * 60 * 60 * 1000) {
      return;
    }

    let notification = null;

    // Create notification for bills due tomorrow
    if (daysDiff === 1 && bill.status === 'pending') {
      notification = {
        title: 'Bill Due Tomorrow',
        message: `${bill.title} is due tomorrow (${bill.amount} ${bill.currency})`,
        type: 'warning' as const,
        read: false,
        createdAt: new Date(),
        billId: bill.id,
        dueDate: bill.dueDate,
        requiresConfirmation: true,
        category: 'bill',
        priority: 'medium'
      };
    }

    // Create notification for bills due today
    else if (daysDiff === 0 && bill.status === 'pending') {
      notification = {
        title: 'Bill Due Today',
        message: `${bill.title} is due today (${bill.amount} ${bill.currency})`,
        type: 'error' as const,
        read: false,
        createdAt: new Date(),
        billId: bill.id,
        dueDate: bill.dueDate,
        requiresConfirmation: true,
        category: 'bill',
        priority: 'high'
      };
    }

    // Create notification for overdue bills
    else if (daysDiff < 0 && bill.status === 'pending') {
      notification = {
        title: 'Overdue Bill',
        message: `${bill.title} was due ${Math.abs(daysDiff)} day${Math.abs(daysDiff) === 1 ? '' : 's'} ago`,
        type: 'error' as const,
        read: false,
        createdAt: new Date(),
        billId: bill.id,
        dueDate: bill.dueDate,
        requiresConfirmation: true,
        category: 'bill',
        priority: 'high'
      };
    }

    if (notification) {
      // Check if an identical notification for this bill already exists
      const existingQuery = query(
        notificationsRef,
        where('billId', '==', bill.id),
        where('read', '==', false),
        where('title', '==', notification.title)
      );
      
      const existingDocs = await getDocs(existingQuery);
      
      // If exact same notification already exists, don't create a duplicate
      if (!existingDocs.empty) {
        return;
      }
      
      // Delete any OTHER unread notifications for this bill (different type)
      const otherNotificationsQuery = query(
        notificationsRef,
        where('billId', '==', bill.id),
        where('read', '==', false)
      );
      
      const otherDocs = await getDocs(otherNotificationsQuery);
      if (!otherDocs.empty) {
        const deletePromises = otherDocs.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
      
      // Create the new notification
      await addDoc(notificationsRef, notification);
      lastNotificationTime[bill.id] = now;
      
      // Play sound and show toast for new notification
      playNotificationSound();
      
      toast(notification.message, {
        duration: 5000,
        icon: notification.type === 'warning' ? '⚠️' : '🚨'
      });
    }
  } catch (error) {
    console.error('Error creating bill notification:', error);
  }
};

// Helper function to check and update bill notifications
export const checkBillNotifications = async (userId: string) => {
  try {
    const billsRef = collection(db, 'users', userId, 'bills');
    const billsQuery = query(
      billsRef,
      where('status', '!=', 'paid'),
      orderBy('status'),
      orderBy('dueDate')
    );

    const snapshot = await getDocs(billsQuery);
    const bills = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Bill[];

    // Create notifications sequentially to avoid race conditions
    for (const bill of bills) {
      await createBillNotification(userId, bill);
    }
  } catch (error) {
    console.error('Error checking bill notifications:', error);
  }
};

// Helper function to mark notification as read and confirmed
export const confirmNotification = async (userId: string, notificationId: string, billId?: string) => {
  try {
    const notificationRef = doc(db, 'users', userId, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      read: true,
      confirmed: true,
      confirmedAt: new Date()
    });

    // Update the bill to mark it as acknowledged
    if (billId) {
      const billRef = doc(db, 'users', userId, 'bills', billId);
      await updateDoc(billRef, {
        lastNotificationAcknowledged: true,
        lastAcknowledgedAt: new Date()
      });
    }
  } catch (error) {
    console.error('Error confirming notification:', error);
    throw error;
  }
};

// Helper function to clean up duplicate notifications
export const cleanupDuplicateNotifications = async (userId: string) => {
  try {
    const notificationsRef = collection(db, 'users', userId, 'notifications');
    const q = query(notificationsRef, where('read', '==', false));
    
    const snapshot = await getDocs(q);
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ref: doc.ref,
      ...doc.data()
    })) as Array<Notification & { ref: DocumentReference }>;

    // Group notifications by billId
    const notificationsByBill = new Map();
    
    for (const notif of notifications) {
      if (notif.billId) {
        if (!notificationsByBill.has(notif.billId)) {
          notificationsByBill.set(notif.billId, []);
        }
        notificationsByBill.get(notif.billId).push(notif);
      }
    }

    // For each bill, keep only the most recent notification and delete the rest
    for (const [_billId, notifs] of notificationsByBill.entries()) {
      if (notifs.length > 1) {
        // Sort by creation time, newest first
        notifs.sort((a: Notification & { ref: DocumentReference }, b: Notification & { ref: DocumentReference }) => {
          const aTime = a.createdAt instanceof Timestamp ? a.createdAt.toDate() : new Date(a.createdAt);
          const bTime = b.createdAt instanceof Timestamp ? b.createdAt.toDate() : new Date(b.createdAt);
          return bTime.getTime() - aTime.getTime();
        });

        // Delete all except the first (most recent) one
        const toDelete = notifs.slice(1);
        for (const notif of toDelete) {
          await deleteDoc(notif.ref);
        }
      }
    }
  } catch (error) {
    console.error('Error cleaning up duplicate notifications:', error);
  }
};

export { analytics };