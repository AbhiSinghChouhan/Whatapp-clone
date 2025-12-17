"use client";

import { MessageWithSender } from "@/types";
import { useAuth } from "@/hooks/useAuth";

interface MessageBubbleProps {
  message: MessageWithSender;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const { user } = useAuth();
  const isSent = message.sender._id === user?._id;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
  };

  // Check if message is read by the other participant (not the sender)
  const isRead = isSent && message.readBy.some((r) => r.userId !== message.sender._id);

  return (
    <div className={`flex ${isSent ? "justify-end" : "justify-start"} mb-2 px-4`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
          isSent
            ? "bg-whatsapp-green-light text-gray-900"
            : "bg-white text-gray-900"
        }`}
      >
        {!isSent && (
          <p className="text-xs font-semibold text-whatsapp-green-dark mb-1">
            {message.sender.name || message.sender.phone}
          </p>
        )}
        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        <div className={`flex items-center justify-end space-x-1 mt-1 ${isSent ? "text-gray-600" : "text-gray-500"}`}>
          <span className="text-xs">{formatTime(message.createdAt)}</span>
          {isSent && (
            <div className="flex items-center -ml-1">
              {isRead ? (
                // Double checkmark (read) - blue
                <svg
                  className="w-4 h-4 text-blue-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  <path d="M15.707 4.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 11.586l7.293-7.293a1 1 0 011.414 0z" />
                </svg>
              ) : (
                // Single checkmark (sent) - gray
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

