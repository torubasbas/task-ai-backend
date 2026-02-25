// src/components/Header.tsx

'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/lib/types';

interface HeaderProps {
  focusTask: Task | null;
}

export default function Header({ focusTask }: HeaderProps) {
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDate(
        now.toLocaleDateString('ja-JP', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      );
      setCurrentTime(
        now.toLocaleTimeString('ja-JP', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <h1 style={styles.logo}>TaskAI</h1>
      </div>

      <div style={styles.center}>
        {focusTask ? (
          <div style={styles.focusTask}>
            🎯 今フォーカス中：<strong>{focusTask.name}</strong>　
            残り <span>{focusTask.estimatedHours}h</span>　
            期限{' '}
            <span>
              {focusTask.dueDate
                ? new Date(focusTask.dueDate).toLocaleDateString('ja-JP')
                : '未設定'}
            </span>
          </div>
        ) : (
          <div style={styles.focusTask}>
            🎯 フォーカスタスクを設定しましょう
          </div>
        )}
      </div>

      <div style={styles.right}>
        <div style={styles.datetime}>
          <span>{currentDate}</span>
          <span>{currentTime}</span>
        </div>
      </div>
    </header>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #E8E8E6',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  left: {},
  logo: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1A1A1A',
  },
  center: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    padding: '0 24px',
  },
  focusTask: {
    backgroundColor: '#000000',
    color: '#FFFFFF',
    padding: '8px 20px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  right: {},
  datetime: {
    fontSize: '13px',
    color: '#6B6B6B',
    display: 'flex',
    gap: '12px',
  },
};
