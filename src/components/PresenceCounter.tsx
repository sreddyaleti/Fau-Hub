import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Users } from 'lucide-react';

const PresenceCounter: React.FC = () => {
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    // Query users seen in the last 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const q = query(
      collection(db, 'presence'),
      where('lastSeen', '>=', Timestamp.fromDate(fiveMinutesAgo))
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOnlineCount(snapshot.size);
    }, (error) => {
      console.error('Presence error:', error);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest text-on-surface-variant text-xs font-bold tracking-tight shadow-sm">
      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
      <Users className="w-3 h-3" />
      <span>{onlineCount} active now</span>
    </div>
  );
};

export default PresenceCounter;
