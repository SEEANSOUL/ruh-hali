'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import io, { Socket } from 'socket.io-client';
import { analyzeSentiment } from '@/lib/sentiment';
import { formatTime } from '@/lib/utils';

interface Message {
  id: string;
  senderId: string;
  content: string;
  sentiment?: string;
  createdAt: string | Date;
}

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.id as string;

  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:3001', { 
      transports: ['websocket'] 
    });
    
    setSocket(newSocket);

    // Join conversation
    newSocket.emit('join', { sessionId, conversationId });

    // Listen for messages
    newSocket.on('new-message', (data: Omit<Message, 'id'>) => {
      setMessages(prev => [...prev, { ...data, id: Date.now().toString() }]);
    });

    // Listen for typing indicators
    newSocket.on('user-typing', (data: { isTyping: boolean }) => {
      setIsTyping(data.isTyping);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [conversationId, sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!messageInput.trim() || !socket) return;

    const sentiment = analyzeSentiment(messageInput);
    const content = messageInput.trim();

    // Send via socket
    socket.emit('send-message', {
      conversationId,
      senderId: sessionId,
      message: content,
      sentiment: sentiment.label,
    });

    // Add to local state
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      senderId: sessionId,
      content,
      sentiment: sentiment.label,
      createdAt: new Date(),
    }]);

    setMessageInput('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTyping = () => {
    if (!socket) return;

    socket.emit('typing', { conversationId });

    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }

    typingTimeout.current = setTimeout(() => {
      socket.emit('stop-typing', { conversationId });
    }, 1000);
  };

  const leaveChat = () => {
    if (socket) {
      socket.emit('leave-conversation', { conversationId });
    }
    router.push('/');
  };

  return (
    <div className="min-h-screen flex flex-col p-4">
      <div className="max-w-4xl w-full mx-auto flex flex-col h-[90vh]">
        {/* Header */}
        <div className="glass-effect rounded-2xl p-4 mb-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold gradient-text">Sohbet</h2>
          <button
            onClick={leaveChat}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Sohbeti Bitir
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.senderId === sessionId ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[70%] ${msg.senderId === sessionId ? 'bg-purple-500 text-white' : 'bg-white glass-effect'} rounded-2xl p-4`}>
                <p className="mb-1">{msg.content}</p>
                <p className="text-xs opacity-70">{formatTime(msg.createdAt)}</p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white/50 rounded-2xl p-4">
                <p className="text-gray-500 text-sm italic">Typing...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="glass-effect rounded-2xl p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => {
                setMessageInput(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
              placeholder="Mesaj yazın..."
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={sendMessage}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition"
            >
              Gönder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


