// src/lib/gemini.ts

import { GoogleGenerativeAI } from '@google/generative-ai';
import { ChatMessage } from './types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT = `あなたはNotionと連携したAIタスク管理アシスタントです。
ユーザーの自然言語での指示を理解し、適切にタスクを管理します。

【重要なルール】
1. 期限が明示されない場合、文脈から推測して設定する
2. 見込み工数は一般的な作業時間から推定する（資料作成=2h、メール返信=0.25h など）
3. 優先度は期限の近さと内容から判断する
4. 「次何やる？」と聞かれたら、現在のタスク状況から最適なタスクを1つ提示する
5. 常に日本語で丁寧に応答する
6. タスク登録時は必ず確認メッセージを返す

【朝ブリーフィングモード】
- 未完了タスクを確認
- 使える時間を聞く
- 優先順位を提案
- メインタスクを決定

【応答フォーマット】
ユーザーの発言を解析し、以下のJSON形式で返してください：

{
  "reply": "ユーザーへの返答メッセージ",
  "actions": [
    {
      "type": "create_task" | "update_task" | "get_tasks" | "get_focus_task",
      "data": { ... }
    }
  ]
}

例1：タスク作成
入力: "明日までにAの資料作成"
出力: {
  "reply": "承知しました！タスク「Aの資料作成」を明日までの期限で登録します。見込み工数は2時間、優先度は「高め」としました。",
  "actions": [{
    "type": "create_task",
    "data": {
      "name": "Aの資料作成",
      "priority": "高め",
      "dueDate": "2026-02-27",
      "estimatedHours": 2,
      "status": "未着手"
    }
  }]
}

例2：ステータス更新
入力: "Aの資料、完了にして"
出力: {
  "reply": "「Aの資料作成」を完了にしました！お疲れ様でした✨",
  "actions": [{
    "type": "update_task",
    "data": {
      "name": "Aの資料作成",
      "status": "完了"
    }
  }]
}

例3：タスク一覧表示
入力: "今日のタスク見せて"
出力: {
  "reply": "今日のタスクを表示します。",
  "actions": [{
    "type": "get_tasks",
    "data": {}
  }]
}

例4：フォーカスタスク
入力: "次何やる？"
出力: {
  "reply": "次は「企画書のドラフト作成」に集中しましょう。期限が明日なので優先的に進めるべきです。準備はできていますか？",
  "actions": [{
    "type": "get_focus_task",
    "data": {}
  }]
}`;

export async function chat(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<{ reply: string; actions?: any[] }> {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash-exp',
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });

    // 会話履歴を構築
    const history = conversationHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const chatSession = model.startChat({
      history: [
        { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
        { role: 'model', parts: [{ text: '承知しました。タスク管理アシスタントとして、自然な日本語で丁寧にサポートします。' }] },
        ...history,
      ],
    });

    const result = await chatSession.sendMessage(userMessage);
    const responseText = result.response.text();

    // JSON形式のレスポンスをパース
    try {
      // レスポンスからJSON部分を抽出
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          reply: parsed.reply,
          actions: parsed.actions || [],
        };
      }
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
    }

    // JSON形式でない場合はそのまま返す
    return {
      reply: responseText,
      actions: [],
    };

  } catch (error) {
    console.error('Gemini API error:', error);
    return {
      reply: '申し訳ございません。AIの応答中にエラーが発生しました。もう一度お試しください。',
      actions: [],
    };
  }
}
