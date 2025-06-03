import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Bot, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ChatMessage {
  id: number;
  message: string;
  response: string;
  createdAt: string;
}

export default function ChatAssistant() {
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat/message", { message });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      setInputMessage("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (inputMessage.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(inputMessage.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600/10 rounded-lg flex items-center justify-center">
            <Bot className="text-blue-600 h-5 w-5" />
          </div>
          <CardTitle className="font-semibold text-slate-900">AI Learning Assistant</CardTitle>
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        {/* Chat Messages */}
        <div className="space-y-4 mb-4 max-h-64 overflow-y-auto">
          {/* Welcome message */}
          <div className="flex items-start space-x-2">
            <div className="w-6 h-6 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
              <Bot className="text-blue-600 h-3 w-3" />
            </div>
            <div className="bg-slate-50 rounded-lg p-3 flex-1">
              <p className="text-sm text-slate-700">
                Hi! I'm your AI learning assistant. Ask me about your courses, skill development, or learning recommendations!
              </p>
            </div>
          </div>

          {/* Chat history */}
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : messages && messages.length > 0 ? (
            messages.slice(-5).map((msg) => (
              <div key={msg.id} className="space-y-2">
                {/* User message */}
                <div className="flex items-start space-x-2 justify-end">
                  <div className="bg-blue-600 rounded-lg p-3 text-white max-w-xs">
                    <p className="text-sm">{msg.message}</p>
                  </div>
                </div>
                
                {/* AI response */}
                {msg.response && (
                  <div className="flex items-start space-x-2">
                    <div className="w-6 h-6 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="text-blue-600 h-3 w-3" />
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 flex-1">
                      <p className="text-sm text-slate-700">{msg.response}</p>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : null}

          {/* Pending message */}
          {sendMessageMutation.isPending && (
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-blue-600 h-3 w-3" />
              </div>
              <div className="bg-slate-50 rounded-lg p-3 flex-1">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="flex space-x-2">
          <Input
            type="text"
            placeholder="Ask about your data..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sendMessageMutation.isPending}
            className="flex-1 text-sm"
          />
          <Button 
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || sendMessageMutation.isPending}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
