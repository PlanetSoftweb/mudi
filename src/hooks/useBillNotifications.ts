import { useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkBillNotifications, cleanupDuplicateNotifications } from '../lib/firebase';

export function useBillNotifications() {
  const { currentUser } = useAuth();
  const hasCleanedUp = useRef(false);

  useEffect(() => {
    if (!currentUser) return;

    // Clean up duplicates once on mount
    if (!hasCleanedUp.current) {
      cleanupDuplicateNotifications(currentUser.uid).then(() => {
        // Then check for new notifications
        checkBillNotifications(currentUser.uid);
      });
      hasCleanedUp.current = true;
    }

    // Set up interval to check notifications every 12 hours
    const interval = setInterval(() => {
      checkBillNotifications(currentUser.uid);
    }, 12 * 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [currentUser]);
}