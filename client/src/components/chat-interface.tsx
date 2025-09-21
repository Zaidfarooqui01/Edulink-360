import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Video, Phone, Info, Paperclip, Smile, Send, Users } from "lucide-react";
import type { User } from "@shared/schema";

interface ChatInterfaceProps {
  conversation: any;
  messages: any[];
  onSendMessage: (messageData: any) => void;
  currentUser: User;
}

export default function ChatInterface({ conversation, messages, onSendMessage, currentUser }: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const messageData = {
      senderId: currentUser.id,
      content: newMessage,
      type: "text" as const,
      ...(conversation.isGroup 
        ? { groupId: conversation.id } 
        : { recipientId: conversation.id }
      )
    };

    onSendMessage(messageData);
    setNewMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  return (
    <div className="flex flex-col h-full" data-testid="chat-interface">
      {/* Chat Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {conversation.isGroup ? (
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
              <Users className="text-primary" size={20} />
            </div>
          ) : (
            <Avatar>
              <AvatarImage src={conversation.profilePicture} />
              <AvatarFallback>
                {conversation.name.split(" ").map((n: string) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
          )}
          <div>
            <h3 className="font-semibold" data-testid="chat-title">
              {conversation.name}
            </h3>
            <p className="text-xs text-muted-foreground" data-testid="chat-subtitle">
              {conversation.isGroup 
                ? `${conversation.members?.length || 0} members • ${conversation.onlineCount || 0} online`
                : conversation.isOnline ? "Online" : "Last seen recently"
              }
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" data-testid="video-call-button">
            <Video size={18} />
          </Button>
          <Button variant="ghost" size="sm" data-testid="voice-call-button">
            <Phone size={18} />
          </Button>
          <Button variant="ghost" size="sm" data-testid="chat-info-button">
            <Info size={18} />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4" data-testid="messages-container">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message: any, index: number) => (
              <div
                key={message.id || index}
                className={`flex items-start space-x-3 ${
                  message.senderId === currentUser.id ? "justify-end" : ""
                }`}
                data-testid={`message-${index}`}
              >
                {message.senderId !== currentUser.id && (
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs">
                      {message.senderName?.split(" ").map((n: string) => n[0]).join("") || "U"}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className="message-bubble">
                  <div
                    className={`p-3 rounded-lg ${
                      message.senderId === currentUser.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {message.senderId !== currentUser.id && conversation.isGroup && (
                      <p className="text-xs text-muted-foreground mb-1">
                        {message.senderName || "Unknown User"}
                      </p>
                    )}
                    <p className="text-sm">{message.content}</p>
                  </div>
                  <p
                    className={`text-xs text-muted-foreground mt-1 ${
                      message.senderId === currentUser.id ? "text-right mr-3" : "ml-3"
                    }`}
                  >
                    {message.createdAt ? formatTime(message.createdAt) : "Now"}
                  </p>
                </div>
              </div>
            ))
          )}
          
          {/* Typing Indicator */}
          <div className="flex items-center space-x-3" data-testid="typing-indicator">
            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-muted-foreground rounded-full animate-pulse"></div>
                <div className="w-1 h-1 bg-muted-foreground rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-1 h-1 bg-muted-foreground rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Someone is typing...</p>
          </div>
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" data-testid="attach-button">
            <Paperclip size={18} />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 rounded-full"
            data-testid="message-input"
          />
          <Button variant="ghost" size="sm" data-testid="emoji-button">
            <Smile size={18} />
          </Button>
          <Button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            size="sm"
            className="rounded-full"
            data-testid="send-button"
          >
            <Send size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
