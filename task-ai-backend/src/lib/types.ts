// src/lib/types.ts

export type TaskStatus = '未着手' | '進行中' | '完了' | '保留';
export type TaskPriority = 'ガチ急ぎ' | '高め' | '普通' | '低め';

export interface Task {
  id: string;
  name: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  estimatedHours: number;
  memo: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIAction {
  type: 'create_task' | 'update_task' | 'get_tasks' | 'get_focus_task';
  data?: any;
}

export interface ChatResponse {
  reply: string;
  actions?: AIAction[];
}
