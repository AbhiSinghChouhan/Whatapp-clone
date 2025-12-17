import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SocketProvider } from "@/context/SocketContext";
import { ChatProvider } from "@/context/ChatContext";

export const metadata: Metadata = {
  title: "WhatsApp Clone",
  description: "A WhatsApp Web clone built with Next.js and Socket.io",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <SocketProvider>
            <ChatProvider>{children}</ChatProvider>
          </SocketProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

