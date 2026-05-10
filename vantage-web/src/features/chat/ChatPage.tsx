import React from 'react';
import { useChatStore } from '../../store/chat.store';
import { ChatMessageList } from './components/ChatMessageList';
import { ChatInput } from './components/ChatInput';
import { OrchestrationClient } from '../../api/orchestration.client';
import { ChatMessage } from '../../types/chat';

export const ChatPage: React.FC = () => {
  const { messages, isLoading, addMessage, setLoading } = useChatStore();
  
  // Static user ID for MVP
  const USER_ID = 'mvp-user-123';

  const handleSendMessage = async (text: string) => {
    // 1. Add User Message
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);

    // 2. Set Loading
    setLoading(true);

    try {
      // 3. Call Orchestration API
      const result = await OrchestrationClient.sendMealLog(text, USER_ID);

      // 4. Create Assistant Response
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.success 
          ? "I've logged that for you. Here's the breakdown:" 
          : "I had some trouble processing that. Could you try being more specific?",
        timestamp: new Date().toISOString(),
        data: result,
      };

      addMessage(assistantMessage);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please try again later.",
        timestamp: new Date().toISOString(),
      };
      addMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 font-sans selection:bg-zinc-100 selection:text-zinc-950">
      {/* Header */}
      <header className="px-6 py-4 border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-sm z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-zinc-100 to-zinc-400 flex items-center justify-center text-zinc-950 font-bold shadow-[0_0_15px_rgba(255,255,255,0.1)]">
              V
            </div>
            <h1 className="text-zinc-100 font-semibold tracking-tight">Vantage</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Active</span>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <ChatMessageList messages={messages} isLoading={isLoading} />

      {/* Input Area */}
      <ChatInput onSend={handleSendMessage} disabled={isLoading} />
    </div>
  );
};
