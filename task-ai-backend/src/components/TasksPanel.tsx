// src/components/TasksPanel.tsx

'use client';

import { useState } from 'react';
import { Task } from '@/lib/types';
import TaskCard from './TaskCard';

interface TasksPanelProps {
  tasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
}

export default function TasksPanel({
  tasks,
  selectedTaskId,
  onSelectTask,
}: TasksPanelProps) {
  const [activeFilter, setActiveFilter] = useState('すべて');

  const filters = ['すべて', '今日', '進行中', '完了'];

  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === 'すべて') return true;
    if (activeFilter === '今日') {
      const today = new Date().toISOString().split('T')[0];
      return task.dueDate === today;
    }
    if (activeFilter === '進行中') return task.status === '進行中';
    if (activeFilter === '完了') return task.status === '完了';
    return true;
  });

  return (
    <aside style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.title}>
          タスク <span style={styles.count}>{filteredTasks.length}</span>
        </h2>
      </div>

      <div style={styles.filterTabs}>
        {filters.map((filter) => (
          <button
            key={filter}
            style={{
              ...styles.tabButton,
              ...(activeFilter === filter ? styles.tabButtonActive : {}),
            }}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div style={styles.tasksList}>
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isActive={task.id === selectedTaskId}
            onClick={() => onSelectTask(task.id)}
          />
        ))}

        {filteredTasks.length === 0 && (
          <div style={styles.emptyState}>
            <p>タスクがありません</p>
          </div>
        )}
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    borderRight: '1px solid #E8E8E6',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '24px 24px 16px',
    borderBottom: '1px solid #E8E8E6',
  },
  title: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#1A1A1A',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  count: {
    backgroundColor: '#F0F0F0',
    color: '#6B6B6B',
    fontSize: '13px',
    fontWeight: 500,
    padding: '2px 8px',
    borderRadius: '12px',
  },
  filterTabs: {
    display: 'flex',
    gap: '8px',
    padding: '16px 24px',
    borderBottom: '1px solid #E8E8E6',
  },
  tabButton: {
    backgroundColor: 'transparent',
    border: '1px solid #E8E8E6',
    color: '#6B6B6B',
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tabButtonActive: {
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    borderColor: '#1A1A1A',
  },
  tasksList: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#6B6B6B',
    fontSize: '14px',
  },
};
