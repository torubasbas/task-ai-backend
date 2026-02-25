// src/components/TaskCard.tsx

'use client';

import { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  isActive: boolean;
  onClick: () => void;
}

export default function TaskCard({ task, isActive, onClick }: TaskCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'ガチ急ぎ':
        return { bg: '#FFE8E8', color: '#FF4444' };
      case '高め':
        return { bg: '#FFF3E0', color: '#FF8C00' };
      case '普通':
        return { bg: '#F0F0F0', color: '#888888' };
      case '低め':
        return { bg: '#F5F5F5', color: '#CCCCCC' };
      default:
        return { bg: '#F0F0F0', color: '#888888' };
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case '進行中':
        return { bg: '#E3F2FD', color: '#1976D2' };
      case '完了':
        return { bg: '#E8F5E9', color: '#4CAF50' };
      default:
        return { bg: '#F0F0F0', color: '#6B6B6B' };
    }
  };

  const priorityStyle = getPriorityColor(task.priority);
  const statusStyle = getStatusColor(task.status);

  return (
    <div
      style={{
        ...styles.card,
        ...(isActive ? styles.cardActive : {}),
      }}
      onClick={onClick}
    >
      <div style={styles.header}>
        <h3 style={styles.name}>{task.name}</h3>
        <span
          style={{
            ...styles.priorityBadge,
            backgroundColor: priorityStyle.bg,
            color: priorityStyle.color,
          }}
        >
          {task.priority}
        </span>
      </div>

      <div style={styles.meta}>
        <span
          style={{
            ...styles.statusBadge,
            backgroundColor: statusStyle.bg,
            color: statusStyle.color,
          }}
        >
          {task.status}
        </span>
        <span style={styles.metaItem}>
          📅{' '}
          {task.dueDate
            ? new Date(task.dueDate).toLocaleDateString('ja-JP')
            : '未設定'}
        </span>
        <span style={styles.metaItem}>⏱️ {task.estimatedHours}h</span>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #E8E8E6',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  cardActive: {
    borderColor: '#1A1A1A',
    backgroundColor: '#FAFAFA',
    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '10px',
  },
  name: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#1A1A1A',
    lineHeight: 1.4,
    flex: 1,
  },
  priorityBadge: {
    fontSize: '11px',
    fontWeight: 600,
    padding: '3px 8px',
    borderRadius: '4px',
    whiteSpace: 'nowrap',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  statusBadge: {
    fontSize: '11px',
    fontWeight: 500,
    padding: '3px 8px',
    borderRadius: '4px',
  },
  metaItem: {
    fontSize: '12px',
    color: '#6B6B6B',
  },
};
