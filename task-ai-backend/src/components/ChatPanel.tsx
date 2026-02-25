// src/components/ChatPanel.tsx

'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatMessage as ChatMessageType } from '@/lib/types';
import ChatMessage from './ChatMessage';

interface ChatPanelProps {
  onSendMessage: (message: string, history: ChatMessageType[]) => Promise<void>;
}

export default function ChatPanel({ onSendMessage }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      role: 'assistant',
      content:
        'おはようございます！今日も頑張りましょう💪\nタスクを追加したり、質問があればお気軽にどうぞ。',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // メッセージ追加時にスクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessageType = {
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      await onSendMessage(input, messages);
    } catch (error) {
      console.error('Send message error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: '申し訳ございません。エラーが発生しました。',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <section style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.title}>AIアシスタント</h2>
      </div>

      <div style={styles.messages}>
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} message={msg} />
        ))}
        {isLoading && (
          <div style={styles.loading}>
            <div style={styles.loadingDots}>
              <span>●</span>
              <span>●</span>
              <span>●</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputArea}>
        <input
          type="text"
          style={styles.input}
          placeholder="タスクを追加・更新・質問..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
        />
        <button
          style={{
            ...styles.sendButton,
            ...(isLoading ? styles.sendButtonDisabled : {}),
          }}
          onClick={handleSend}
          disabled={isLoading}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </section>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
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
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  loading: {
    display: 'flex',
    justifyContent: 'flex-start',
  },
  loadingDots: {
    backgroundColor: '#F9F9F8',
    border: '1px solid #E8E8E6',
    padding: '14px 18px',
    borderRadius: '12px',
    display: 'flex',
    gap: '4px',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  inputArea: {
    borderTop: '1px solid #E8E8E6',
    padding: '20px 24px',
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    border: '1px solid #E8E8E6',
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '14px',
    fontFamily: 'inherit',
    color: '#1A1A1A',
    backgroundColor: '#FAFAFA',
    transition: 'all 0.2s',
    outline: 'none',
  },
  sendButton: {
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    width: '44px',
    height: '44px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  sendButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};
