import { apiClient } from "./apiClient";
import { ApiResponse } from "@/types/api.types";
import { Conversation, ChatMessage } from "@/types/chat.types";

export const chatService = {
  getConversationHistory: async (conversationId: number): Promise<ApiResponse<ChatMessage[]>> => {
    return apiClient<ApiResponse<ChatMessage[]>>(`/api/v1/conversations/${conversationId}/messages`, {
      method: "GET",
    });
  },

  getMyConversation: async (): Promise<ApiResponse<Conversation>> => {
    return apiClient<ApiResponse<Conversation>>(`/api/v1/conversations/me`, {
      method: "GET",
    });
  },

  uploadChatImage: async (file: File): Promise<ApiResponse<{ imageUrl: string }>> => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient<ApiResponse<{ imageUrl: string }>>(`/api/v1/chat/upload-image`, {
      method: "POST",
      body: formData,
      headers: {},
    });
  },
};

