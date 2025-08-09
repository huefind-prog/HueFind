import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWebSocket } from "@/hooks/use-websocket";
import { useQuery } from "@tanstack/react-query";
import { ChatMessageWithUser } from "@shared/schema";
import { MessageCircle, X, Send } from "lucide-react";

interface ChatInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatInterface({ isOpen, onClose }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessageWithUser[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { sendMessage, isConnected } = useWebSocket('/ws', (data) => {
    if (data.type === 'chat_message') {
      setMessages(prev => [...prev, data.data]);
    }
  });

  const { data: initialMessages } = useQuery<ChatMessageWithUser[]>({
    queryKey: ['/api/chat/messages'],
    enabled: isOpen,
  });

  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (message.trim() && isConnected) {
      sendMessage({
        type: 'chat_message',
        message: message.trim(),
      });
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInitials = (username: string) => {
    return username.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (username: string) => {
    const colors = ['bg-secondary', 'bg-accent', 'bg-primary', 'bg-blue-500', 'bg-green-500', 'bg-purple-500'];
    const index = username.length % colors.length;
    return colors[index];
  };

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!isOpen) return null;

  return (
    <Card className="fixed bottom-4 right-4 w-80 bg-white shadow-xl border border-gray-200 z-50">
      {/* Chat Header */}
      <CardHeader className="bg-primary text-white p-4 rounded-t-lg flex flex-row items-center justify-between">
        <div className="flex items-center">
          <MessageCircle size={16} className="mr-2" />
          <h3 className="font-semibold">Community Chat</h3>
        </div>
        <Button 
          variant="ghost" 
          size="sm"
          className="text-white hover:text-gray-200 p-0"
          onClick={onClose}
          data-testid="button-close-chat"
        >
          <X size={16} />
        </Button>
      </CardHeader>

      <CardContent className="p-0">
        {/* Chat Messages */}
        <div className="h-64 overflow-y-auto p-4 bg-gray-50">
          {!isConnected && (
            <div className="text-center text-sm text-gray-500 mb-4">
              Connecting to chat...
            </div>
          )}
          
          <div className="space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start space-x-2">
                <div className={`w-6 h-6 ${getAvatarColor(msg.username)} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white text-xs font-semibold">
                    {getInitials(msg.username)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="bg-white rounded-lg p-2 shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-neutral-dark">
                        {msg.username}
                      </span>
                      <span className="text-xs text-neutral-medium">
                        {formatTime(msg.createdAt!.toString())}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-dark" data-testid={`chat-message-${msg.id}`}>
                      {msg.message}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-2">
            <Input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!isConnected}
              className="flex-1 text-sm"
              data-testid="input-chat-message"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!message.trim() || !isConnected}
              className="bg-primary hover:bg-blue-700"
              data-testid="button-send-message"
            >
              <Send size={16} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
