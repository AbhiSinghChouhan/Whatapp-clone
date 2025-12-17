"use client";

import { useState, FormEvent, KeyboardEvent } from "react";
import { useSocket } from "@/hooks/useSocket";
import { useChat } from "@/context/ChatContext";

interface MessageInputProps {
  chatId: string | null;
  disabled?: boolean;
}

export default function MessageInput({ chatId, disabled }: MessageInputProps) {
  const [content, setContent] = useState("");
  const { sendMessage: socketSendMessage } = useSocket();
  const { addMessage, updateChatList } = useChat();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!chatId || !content.trim() || disabled) return;

    const messageContent = content.trim();
    setContent("");

    try {
      // Send message via Socket.io
      socketSendMessage(chatId, messageContent);
      
      // Optimistic update will be handled by Socket.io response
      // For now, we'll wait for the socket event to update the UI
    } catch (error) {
      console.error("Error sending message:", error);
      // Restore content on error
      setContent(messageContent);
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.form;
      if (form) {
        form.requestSubmit();
      }
    }
  };

  return (
    <div className="bg-whatsapp-sidebar border-t border-gray-200 p-4">
      <form onSubmit={handleSubmit} className="flex items-end space-x-2">
        <div className="flex-1 bg-white rounded-lg px-4 py-2.5 flex items-center min-h-[44px]">
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              // Auto-resize textarea
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 100)}px`;
            }}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            disabled={disabled || !chatId}
            rows={1}
            className="w-full resize-none focus:outline-none text-sm leading-5 py-1"
            style={{ maxHeight: "100px", minHeight: "20px" }}
          />
        </div>
        <button
          type="submit"
          disabled={disabled || !chatId || !content.trim()}
          className="p-3 bg-whatsapp-green rounded-full text-white hover:bg-whatsapp-green-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </button>
      </form>
    </div>
  );
}

