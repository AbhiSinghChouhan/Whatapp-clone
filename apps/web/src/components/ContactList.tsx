"use client";

import { useState, useEffect, useMemo } from "react";
import { useChat } from "@/context/ChatContext";
import { User } from "@/types";

interface ContactListProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectContact: (contact: User) => void;
}

export default function ContactList({ isOpen, onClose, onSelectContact }: ContactListProps) {
  const { contacts, loadingContacts, searchContacts, loadContacts } = useChat();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen) {
      loadContacts();
    }
  }, [isOpen, loadContacts]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const timeoutId = setTimeout(() => {
        searchContacts(searchQuery);
      }, 300);
      return () => clearTimeout(timeoutId);
    } else {
      loadContacts();
    }
  }, [searchQuery, searchContacts, loadContacts]);

  // Group contacts alphabetically
  const groupedContacts = useMemo(() => {
    const groups: Record<string, User[]> = {};
    
    contacts.forEach((contact) => {
      const firstLetter = (contact.name || contact.phone).charAt(0).toUpperCase();
      if (!groups[firstLetter]) {
        groups[firstLetter] = [];
      }
      groups[firstLetter].push(contact);
    });

    // Sort groups and contacts within groups
    const sortedGroups: Record<string, User[]> = {};
    Object.keys(groups)
      .sort()
      .forEach((letter) => {
        sortedGroups[letter] = groups[letter].sort((a, b) => {
          const nameA = (a.name || a.phone).toLowerCase();
          const nameB = (b.name || b.phone).toLowerCase();
          return nameA.localeCompare(nameB);
        });
      });

    return sortedGroups;
  }, [contacts]);

  const handleContactClick = (contact: User) => {
    onSelectContact(contact);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-whatsapp-sidebar w-full max-w-md h-[80vh] flex flex-col rounded-lg shadow-2xl">
        {/* Header */}
        <div className="bg-whatsapp-green-dark text-white p-4 flex items-center space-x-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-green-700 rounded transition-colors"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h2 className="text-xl font-semibold flex-1">New chat</h2>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <input
              type="text"
              placeholder="Search name or number"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-whatsapp-green border border-whatsapp-green"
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

        {/* New Conversation Options (Placeholders) */}
        <div className="px-4 py-2 border-b border-gray-200">
          <div className="flex items-center space-x-4 p-2 hover:bg-gray-100 rounded cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-whatsapp-green flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span className="text-whatsapp-green font-medium">New group</span>
          </div>
          <div className="flex items-center space-x-4 p-2 hover:bg-gray-100 rounded cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-whatsapp-green flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <span className="text-whatsapp-green font-medium">New contact</span>
          </div>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {loadingContacts ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-whatsapp-green"></div>
            </div>
          ) : contacts.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <p>No contacts found</p>
            </div>
          ) : (
            <div>
              <div className="px-4 py-2 text-xs text-gray-500 font-semibold bg-gray-50">
                Contacts on WhatsApp
              </div>
              {Object.entries(groupedContacts).map(([letter, letterContacts]) => (
                <div key={letter}>
                  <div className="px-4 py-1 text-xs text-gray-500 font-semibold bg-gray-50 sticky top-0">
                    {letter}
                  </div>
                  {letterContacts.map((contact) => (
                    <div
                      key={contact._id}
                      onClick={() => handleContactClick(contact)}
                      className="px-4 py-3 hover:bg-gray-100 cursor-pointer flex items-center space-x-3"
                    >
                      <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 font-semibold">
                        {(contact.name || contact.phone).charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {contact.name || contact.phone}
                        </p>
                        {contact.name && (
                          <p className="text-xs text-gray-500 truncate">{contact.phone}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

