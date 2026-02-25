// src/components/ChatMessage.tsx

'use client';

import { ChatMessage as ChatMessageType } from '@/lib/types';

interface ChatMessageProps {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        ...styles.message,
        justifyContent: isUser ? 'flex-end' : 'flex-start',
      }}
    >
      <div
        style={{
          ...styles.bubble,
          ...(isUser ? styles.bubbleUser : styles.bubbleAi),
        }}
      >
        {message.content}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  message: {
    display: 'flex',
    width: '100%',
  },
  bubble: {
    maxWidth: '70%',
    padding: '14px 18px',
    borderRadius: '12px',
    fontSize: '14px',
    lineHeight: 1.6,
    wordWrap: 'break-word',
    whiteSpace: 'pre-wrap',
  },
  bubbleAi: {
    backgroundColor: '#F9F9F8',
    color: '#1A1A1A',
    border: '1px solid #E8E8E6',
  },
  bubbleUser: {
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
  },
};
