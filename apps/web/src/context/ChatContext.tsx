"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ChatWithParticipants, MessageWithSender, User, MessageNewPayload, MessageReadReceiptPayload } from "@/types";
import { chatApi, userApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";

interface ChatContextType {
  chats: ChatWithParticipants[];
  selectedChat: ChatWithParticipants | null;
  messages: MessageWithSender[];
  contacts: User[];
  loading: boolean;
  loadingMessages: boolean;
  loadingContacts: boolean;
  selectChat: (chat: ChatWithParticipants | null) => void;
  loadChats: () => Promise<void>;
  loadMessages: (chatId: string) => Promise<void>;
  createChat: (userId: string) => Promise<ChatWithParticipants>;
  sendMessage: (chatId: string, content: string) => Promise<void>;
  addMessage: (message: MessageWithSender, chatId: string) => void;
  updateChatList: (chatId: string, lastMessage: MessageWithSender) => void;
  loadContacts: () => Promise<void>;
  searchContacts: (query: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { onMessage, onMessageRead, joinChat, leaveChat } = useSocket();
  const [chats, setChats] = useState<ChatWithParticipants[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatWithParticipants | null>(null);
  const [messages, setMessages] = useState<MessageWithSender[]>([]);
  const [contacts, setContacts] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);

  const loadChats = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoading(true);
      const fetchedChats = await chatApi.getChats();
      setChats(fetchedChats);
    } catch (error) {
      console.error("Error loading chats:", error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadMessages = useCallback(async (chatId: string) => {
    try {
      setLoadingMessages(true);
      const fetchedMessages = await chatApi.getMessages(chatId);
      setMessages(fetchedMessages);
    } catch (error) {
      console.error("Error loading messages:", error);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const selectChat = useCallback((chat: ChatWithParticipants | null) => {
    // Leave previous chat room
    if (selectedChat) {
      leaveChat(selectedChat._id);
    }
    
    setSelectedChat(chat);
    if (chat) {
      loadMessages(chat._id);
      // Join new chat room
      joinChat(chat._id);
    } else {
      setMessages([]);
    }
  }, [loadMessages, selectedChat, joinChat, leaveChat]);

  const createChat = useCallback(async (userId: string): Promise<ChatWithParticipants> => {
    const newChat = await chatApi.createChat(userId);
    
    // Check if chat already exists in list
    const existingChatIndex = chats.findIndex((c) => c._id === newChat._id);
    if (existingChatIndex >= 0) {
      // Update existing chat
      const updatedChats = [...chats];
      updatedChats[existingChatIndex] = newChat;
      setChats(updatedChats);
    } else {
      // Add new chat to beginning of list
      setChats([newChat, ...chats]);
    }
    
    return newChat;
  }, [chats]);

  const sendMessage = useCallback(async (chatId: string, content: string) => {
    // This will be handled by Socket.io, but we can add optimistic update here if needed
    // For now, we'll rely on Socket.io to update the UI
  }, []);

  const addMessage = useCallback((message: MessageWithSender, chatId: string) => {
    // Add message to current messages if it's for the selected chat
    if (selectedChat && selectedChat._id === chatId) {
      setMessages((prev) => [...prev, message]);
    }
    
    // Update chat list with new last message
    updateChatList(chatId, message);
  }, [selectedChat]);

  const updateChatList = useCallback((chatId: string, lastMessage: MessageWithSender) => {
    setChats((prevChats) => {
      const chatIndex = prevChats.findIndex((c) => c._id === chatId);
      if (chatIndex >= 0) {
        const updatedChats = [...prevChats];
        const updatedChat = {
          ...updatedChats[chatIndex],
          lastMessage,
          lastMessageAt: lastMessage.createdAt,
        };
        updatedChats[chatIndex] = updatedChat;
        
        // Move chat to top of list
        updatedChats.splice(chatIndex, 1);
        updatedChats.unshift(updatedChat);
        
        return updatedChats;
      }
      return prevChats;
    });
  }, []);

  const loadContacts = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      setLoadingContacts(true);
      const fetchedContacts = await userApi.getAllUsers();
      setContacts(fetchedContacts);
    } catch (error) {
      console.error("Error loading contacts:", error);
    } finally {
      setLoadingContacts(false);
    }
  }, [isAuthenticated]);

  const searchContacts = useCallback(async (query: string) => {
    if (!isAuthenticated) return;
    
    try {
      setLoadingContacts(true);
      const results = await userApi.searchUsers(query);
      setContacts(results);
    } catch (error) {
      console.error("Error searching contacts:", error);
    } finally {
      setLoadingContacts(false);
    }
  }, [isAuthenticated]);

  // Load chats when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadChats();
      loadContacts();
    }
  }, [isAuthenticated, loadChats, loadContacts]);

  // Listen to Socket.io events
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleNewMessage = (payload: MessageNewPayload) => {
      const { message, chatId } = payload;
      
      // Add message to current messages if it's for the selected chat
      if (selectedChat && selectedChat._id === chatId) {
        setMessages((prev) => {
          // Check if message already exists (avoid duplicates)
          if (prev.some((m) => m._id === message._id)) {
            return prev;
          }
          return [...prev, message];
        });
      }
      
      // Update chat list with new last message
      updateChatList(chatId, message);
    };

    const handleMessageRead = (payload: MessageReadReceiptPayload) => {
      const { messageId, chatId } = payload;
      
      // Update message read status in current messages
      if (selectedChat && selectedChat._id === chatId) {
        setMessages((prev) =>
          prev.map((msg) => {
            // Check if this message is already read by this user
            const isAlreadyRead = msg.readBy.some(
              (r) => r.userId === payload.readBy.userId
            );
            
            if (msg._id === messageId && !isAlreadyRead) {
              return {
                ...msg,
                readBy: [
                  ...msg.readBy,
                  {
                    userId: payload.readBy.userId,
                    readAt: payload.readBy.readAt instanceof Date 
                      ? payload.readBy.readAt.toISOString() 
                      : payload.readBy.readAt,
                  },
                ],
              };
            }
            return msg;
          })
        );
      }
    };

    // Register socket event listeners
    onMessage(handleNewMessage);
    onMessageRead(handleMessageRead);

    // Cleanup on unmount
    return () => {
      // Note: Socket event cleanup is handled by SocketContext
      // We don't need to manually remove listeners here
    };
  }, [selectedChat, onMessage, onMessageRead, updateChatList, isAuthenticated]);

  return (
    <ChatContext.Provider
      value={{
        chats,
        selectedChat,
        messages,
        contacts,
        loading,
        loadingMessages,
        loadingContacts,
        selectChat,
        loadChats,
        loadMessages,
        createChat,
        sendMessage,
        addMessage,
        updateChatList,
        loadContacts,
        searchContacts,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

