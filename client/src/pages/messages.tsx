import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import ChatInterface from "@/components/chat-interface";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, MessageCircle, Users } from "lucide-react";
import { useWebSocket } from "@/lib/websocket";

export default function Messages() {
  const { user } = useAuth();
  const { socket, isConnected, sendMessage } = useWebSocket();
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: conversations } = useQuery({
    queryKey: ["/api/conversations"],
  });

  const { data: messages } = useQuery({
    queryKey: ["/api/messages", selectedConversation?.id],
    enabled: !!selectedConversation,
  });

  if (!user) return null;

  const filteredConversations = conversations?.filter((conv: any) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const formatTime = (date: string | Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background" data-testid="messages-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-4">
        <Card className="elevation-2 chat-container">
          <div className="flex h-full">
            
            {/* Chat Sidebar */}
            <div className="w-80 border-r border-border flex flex-col" data-testid="chat-sidebar">
              {/* Chat Header */}
              <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-semibold">Messages</h2>
                  <div className="flex items-center space-x-2">
                    <div 
                      className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success' : 'bg-destructive'}`}
                      title={isConnected ? 'Connected' : 'Disconnected'}
                    />
                    <MessageCircle size={20} className="text-muted-foreground" />
                  </div>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-conversations"
                  />
                </div>
              </div>
              
              {/* Chat List */}
              <div className="flex-1 overflow-y-auto">
                {filteredConversations.length === 0 ? (
                  <div className="p-4 text-center">
                    <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No conversations</h3>
                    <p className="text-muted-foreground text-sm">
                      Start connecting with people to begin messaging.
                    </p>
                  </div>
                ) : (
                  filteredConversations.map((conversation: any) => (
                    <div
                      key={conversation.id}
                      className={`p-3 hover:bg-muted/50 cursor-pointer border-l-4 transition-all ${
                        selectedConversation?.id === conversation.id
                          ? 'border-primary bg-muted/30'
                          : 'border-transparent'
                      }`}
                      onClick={() => setSelectedConversation(conversation)}
                      data-testid={`conversation-${conversation.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative">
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
                          {!conversation.isGroup && (
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-card"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{conversation.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {conversation.lastMessage || "No messages yet"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {conversation.time ? formatTime(conversation.time) : ""}
                          </p>
                        </div>
                        {conversation.unreadCount && (
                          <Badge variant="secondary" className="text-xs">
                            {conversation.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat Content */}
            <div className="flex-1 flex flex-col">
              {selectedConversation ? (
                <ChatInterface
                  conversation={selectedConversation}
                  messages={messages || []}
                  onSendMessage={sendMessage}
                  currentUser={user}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                    <p className="text-muted-foreground">
                      Choose a conversation from the sidebar to start messaging.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
