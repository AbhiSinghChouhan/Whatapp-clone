"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useChat } from "@/context/ChatContext";
import ContactList from "./ContactList";
import { User } from "@/types";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { chats, selectedChat, selectChat, createChat, loading } = useChat();
  const [isContactListOpen, setIsContactListOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleNewChat = () => {
    setIsContactListOpen(true);
  };

  const handleSelectContact = async (contact: User) => {
    try {
      const chat = await createChat(contact._id);
      selectChat(chat);
    } catch (error) {
      console.error("Error creating chat:", error);
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      return `${displayHours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  const getOtherParticipant = (chat: typeof chats[0]) => {
    return chat.participants.find((p) => p._id !== user?._id);
  };

  const filteredChats = chats.filter((chat) => {
    if (!searchQuery.trim()) return true;
    const otherParticipant = getOtherParticipant(chat);
    const searchLower = searchQuery.toLowerCase();
    return (
      (otherParticipant?.name || "").toLowerCase().includes(searchLower) ||
      (otherParticipant?.phone || "").toLowerCase().includes(searchLower) ||
      (chat.lastMessage?.content || "").toLowerCase().includes(searchLower)
    );
  });

  return (
    <>
      <div className="w-80 bg-whatsapp-sidebar border-r border-gray-200 flex flex-col h-full">
        {/* User Profile Section */}
        <div className="p-4 bg-whatsapp-green-dark text-white flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-whatsapp-green-dark font-semibold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || user?.phone?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{user?.name || "User"}</p>
              <p className="text-xs text-green-100 truncate">{user?.phone}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 flex-shrink-0">
            <button
              onClick={handleNewChat}
              className="p-2 hover:bg-green-700 rounded transition-colors"
              title="New chat"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-green-700 rounded transition-colors"
              title="Logout"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 bg-whatsapp-sidebar border-b border-gray-200">
          <div className="relative">
            <input
              type="text"
              placeholder="Search or start new chat"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-whatsapp-green"
            />
            <svg
              className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whatsapp-green"></div>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              <p>{searchQuery ? "No chats found" : "No chats yet"}</p>
              <p className="text-xs mt-1">
                {searchQuery ? "Try a different search" : "Start a new conversation"}
              </p>
            </div>
          ) : (
            <div>
              {filteredChats.map((chat) => {
                const otherParticipant = getOtherParticipant(chat);
                const isSelected = selectedChat?._id === chat._id;
                
                return (
                  <div
                    key={chat._id}
                    onClick={() => selectChat(chat)}
                    className={`px-4 py-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 ${
                      isSelected ? "bg-gray-100" : ""
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold flex-shrink-0">
                        {(otherParticipant?.name || otherParticipant?.phone || "U").charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold text-gray-900 truncate">
                            {otherParticipant?.name || otherParticipant?.phone || "Unknown"}
                          </p>
                          {chat.lastMessageAt && (
                            <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                              {formatTime(chat.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        {chat.lastMessage && (
                          <p className="text-sm text-gray-600 truncate">
                            {chat.lastMessage.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ContactList
        isOpen={isContactListOpen}
        onClose={() => setIsContactListOpen(false)}
        onSelectContact={handleSelectContact}
      />
    </>
  );
}

