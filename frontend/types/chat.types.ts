export type MessageType = "TEXT" | "IMAGE" | "PRODUCT_LINK";

export interface ChatMessage {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  senderRole: "CUSTOMER" | "ADMIN";
  messageType: MessageType;
  content: string;
  metadata?: string;
  createdAt: string;
}

export interface Conversation {
  id: number;
  customerId: number;
  customerName: string;
  customerAvatar?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount?: number;
}

