"use client";

import { useChat } from "@/context/ChatContext";
import { useAuth } from "@/hooks/useAuth";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

export default function ChatWindow() {
  const { selectedChat, messages, loadingMessages } = useChat();
  const { user } = useAuth();

  // Get the other participant
  const otherParticipant = selectedChat?.participants.find(
    (p) => p._id !== user?._id
  );

  if (!selectedChat) {
    return (
      <div className="flex-1 flex flex-col bg-whatsapp-chat-bg h-full">
        {/* Empty State */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <svg
              className="mx-auto h-16 w-16 text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <p className="text-lg font-medium">No chat selected</p>
            <p className="text-sm mt-2">Select a chat from the sidebar to start messaging</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-whatsapp-chat-bg h-full">
      {/* Chat Header */}
      <div className="bg-whatsapp-sidebar border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold">
            {(otherParticipant?.name || otherParticipant?.phone || "U").charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-800">
              {otherParticipant?.name || otherParticipant?.phone || "Unknown"}
            </p>
            {otherParticipant?.phone && otherParticipant.name && (
              <p className="text-xs text-gray-500">{otherParticipant.phone}</p>
            )}
          </div>
        </div>
      </div>

      {/* Chat Messages Area */}
      {loadingMessages ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whatsapp-green"></div>
        </div>
      ) : (
        <MessageList messages={messages} />
      )}

      {/* Message Input */}
      <MessageInput chatId={selectedChat._id} disabled={loadingMessages} />
    </div>
  );
}

