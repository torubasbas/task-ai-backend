// src/app/page.tsx

'use client';

import { useEffect, useState, useCallback } from 'react';
import Header from '@/components/Header';
import TasksPanel from '@/components/TasksPanel';
import ChatPanel from '@/components/ChatPanel';
import { Task, ChatMessage } from '@/lib/types';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [focusTask, setFocusTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // タスク一覧を取得
  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch('/api/tasks');
      const data = await response.json();
      setTasks(data.tasks || []);
      
      // 進行中のタスクをフォーカスタスクとして設定
      const inProgressTask = data.tasks?.find(
        (t: Task) => t.status === '進行中'
      );
      if (inProgressTask) {
        setFocusTask(inProgressTask);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 初回ロード
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // チャットメッセージ送信
  const handleSendMessage = async (
    message: string,
    history: ChatMessage[]
  ) => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          conversationHistory: history,
        }),
      });

      const data = await response.json();

      // タスクが更新された可能性があるので再取得
      if (data.actions && data.actions.length > 0) {
        await fetchTasks();
      }

      return data;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  };

  if (isLoading) {
    return (
      <div style={styles.loading}>
        <div>読み込み中...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <Header focusTask={focusTask} />
      
      <main style={styles.main}>
        <TasksPanel
          tasks={tasks}
          selectedTaskId={selectedTaskId}
          onSelectTask={setSelectedTaskId}
        />
        
        <ChatPanel onSendMessage={handleSendMessage} />
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  main: {
    display: 'flex',
    flex: 1,
    marginTop: '60px',
    overflow: 'hidden',
  },
  loading: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    color: '#6B6B6B',
  },
};
