import { LogMealResponseDto } from '../../shared/types/dto/chat.dto';

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  data?: LogMealResponseDto; // Metadata for macro result card
}
