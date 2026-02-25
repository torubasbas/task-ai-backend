// src/app/api/chat/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/gemini';
import { getTasks, createTask, updateTask } from '@/lib/notion';

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory } = await request.json();

    // Gemini APIで会話処理
    const aiResponse = await chat(message, conversationHistory || []);

    // アクションを実行
    if (aiResponse.actions && aiResponse.actions.length > 0) {
      for (const action of aiResponse.actions) {
        switch (action.type) {
          case 'create_task':
            await createTask(action.data);
            break;
          
          case 'update_task':
            // タスク名からIDを検索して更新
            const tasks = await getTasks();
            const targetTask = tasks.find(t => t.name.includes(action.data.name));
            if (targetTask) {
              await updateTask(targetTask.id, action.data);
            }
            break;
          
          case 'get_tasks':
            const allTasks = await getTasks(action.data?.status, action.data?.priority);
            // タスク一覧を返信に含める（フロントエンドで表示）
            break;
          
          case 'get_focus_task':
            // フォーカスタスクの選定ロジック（Phase 2で実装）
            const focusTasks = await getTasks();
            // 優先度と期限から最適なタスクを選ぶ
            break;
        }
      }
    }

    return NextResponse.json({
      reply: aiResponse.reply,
      actions: aiResponse.actions,
    });

  } catch (error) {
    console.error('POST /api/chat error:', error);
    return NextResponse.json(
      { error: 'チャット処理中にエラーが発生しました' },
      { status: 500 }
    );
  }
}
