import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../../../types/chat';
import { MacroResultCard } from './MacroResultCard';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-none">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 animate-in fade-in duration-1000">
            <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl">
              🥗
            </div>
            <div className="space-y-1">
              <h1 className="text-zinc-100 text-xl font-semibold">How can I help you eat better?</h1>
              <p className="text-zinc-500 text-sm">Tell me what you ate today.</p>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`max-w-[85%] ${message.role === 'user' ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-100'} rounded-2xl px-4 py-2.5 text-sm shadow-sm`}>
              <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
              
              {message.data?.success && (
                <MacroResultCard summary={message.data.summary} />
              )}
              
              {message.data?.error && (
                <div className="mt-2 text-red-400 text-xs italic">
                  Note: {message.data.error.message}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-zinc-900 rounded-2xl px-5 py-3 space-y-1">
              <div className="flex gap-1.5 h-2 items-center">
                <div className="w-1 h-1 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1 h-1 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1 h-1 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
