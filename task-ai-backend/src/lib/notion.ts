// src/lib/notion.ts

import { Client } from '@notionhq/client';
import { Task, TaskStatus, TaskPriority } from './types';

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const databaseId = process.env.NOTION_DATABASE_ID!;

// Notion のプロパティから Task 型に変換
function pageToTask(page: any): Task {
  const props = page.properties;
  
  return {
    id: page.id,
    name: props['タスク名']?.title?.[0]?.text?.content || '無題',
    status: props['ステータス']?.select?.name || '未着手',
    priority: props['優先度']?.select?.name || '普通',
    dueDate: props['いつまでに']?.date?.start || null,
    estimatedHours: props['見込み工数']?.number || 0,
    memo: '', // ページ本文は別途取得が必要
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

// タスク一覧を取得
export async function getTasks(
  status?: TaskStatus,
  priority?: TaskPriority
): Promise<Task[]> {
  const filter: any = { and: [] };

  if (status) {
    filter.and.push({
      property: 'ステータス',
      select: { equals: status },
    });
  }

  if (priority) {
    filter.and.push({
      property: '優先度',
      select: { equals: priority },
    });
  }

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: filter.and.length > 0 ? filter : undefined,
    sorts: [
      { property: '優先度', direction: 'ascending' },
      { property: 'いつまでに', direction: 'ascending' },
    ],
  });

  return response.results.map(pageToTask);
}

// タスクを1件取得
export async function getTask(taskId: string): Promise<Task> {
  const page = await notion.pages.retrieve({ page_id: taskId });
  const task = pageToTask(page);

  // ページ本文（メモ）を取得
  const blocks = await notion.blocks.children.list({ block_id: taskId });
  const memoBlocks = blocks.results
    .filter((block: any) => block.type === 'paragraph')
    .map((block: any) => 
      block.paragraph?.rich_text?.map((rt: any) => rt.plain_text).join('') || ''
    );
  
  task.memo = memoBlocks.join('\n');
  return task;
}

// タスクを作成
export async function createTask(data: {
  name: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  estimatedHours?: number;
  memo?: string;
}): Promise<Task> {
  const properties: any = {
    'タスク名': {
      title: [{ text: { content: data.name } }],
    },
  };

  if (data.status) {
    properties['ステータス'] = { select: { name: data.status } };
  }

  if (data.priority) {
    properties['優先度'] = { select: { name: data.priority } };
  }

  if (data.dueDate) {
    properties['いつまでに'] = { date: { start: data.dueDate } };
  }

  if (data.estimatedHours !== undefined) {
    properties['見込み工数'] = { number: data.estimatedHours };
  }

  const page = await notion.pages.create({
    parent: { database_id: databaseId },
    properties,
  });

  // メモがあればページ本文に追加
  if (data.memo) {
    await notion.blocks.children.append({
      block_id: page.id,
      children: [
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content: data.memo } }],
          },
        },
      ],
    });
  }

  return getTask(page.id);
}

// タスクを更新
export async function updateTask(
  taskId: string,
  data: {
    name?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string;
    estimatedHours?: number;
    memo?: string;
  }
): Promise<Task> {
  const properties: any = {};

  if (data.name) {
    properties['タスク名'] = { title: [{ text: { content: data.name } }] };
  }

  if (data.status) {
    properties['ステータス'] = { select: { name: data.status } };
  }

  if (data.priority) {
    properties['優先度'] = { select: { name: data.priority } };
  }

  if (data.dueDate !== undefined) {
    properties['いつまでに'] = data.dueDate 
      ? { date: { start: data.dueDate } }
      : { date: null };
  }

  if (data.estimatedHours !== undefined) {
    properties['見込み工数'] = { number: data.estimatedHours };
  }

  await notion.pages.update({
    page_id: taskId,
    properties,
  });

  // メモの更新がある場合
  if (data.memo !== undefined) {
    // 既存のブロックを取得して削除
    const blocks = await notion.blocks.children.list({ block_id: taskId });
    for (const block of blocks.results) {
      await notion.blocks.delete({ block_id: block.id });
    }

    // 新しいメモを追加
    if (data.memo) {
      await notion.blocks.children.append({
        block_id: taskId,
        children: [
          {
            object: 'block',
            type: 'paragraph',
            paragraph: {
              rich_text: [{ type: 'text', text: { content: data.memo } }],
            },
          },
        ],
      });
    }
  }

  return getTask(taskId);
}

// タスクを削除（アーカイブ）
export async function deleteTask(taskId: string): Promise<void> {
  await notion.pages.update({
    page_id: taskId,
    archived: true,
  });
}
