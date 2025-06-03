import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, Lightbulb, Heart, BookOpen } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { StudyBuddyChat } from "@shared/schema";

export default function StudyBuddy() {
  const [message, setMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: chats = [], isLoading } = useQuery<StudyBuddyChat[]>({
    queryKey: ["/api/study-buddy/chats"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest("POST", "/api/study-buddy/chat", {
        message: messageText,
        chatType: "general"
      });
      return response.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/study-buddy/chats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      
      toast({
        title: "Message sent!",
        description: "Your study buddy has responded. Keep learning!",
      });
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
        description: "Failed to send message to study buddy",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  const quickQuestions = [
    "How can I improve my study habits?",
    "What's the best way to learn programming?",
    "I'm feeling unmotivated, help me!",
    "Give me some learning tips"
  ];

  return (
    <Card className="h-[500px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <Bot className="h-4 w-4 text-white" />
          </div>
          AI Study Buddy
          <Badge variant="secondary" className="ml-auto">
            +5 XP per chat
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="h-12 w-12 text-blue-300 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">Hi! I'm your AI study buddy.</p>
              <p className="text-sm text-gray-500 mb-6">Ask me about study strategies, learning tips, or motivation!</p>
              
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-600 mb-2">Quick questions:</p>
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="w-full text-left justify-start text-xs"
                    onClick={() => setMessage(question)}
                  >
                    <Lightbulb className="h-3 w-3 mr-2" />
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-4">
              {chats.map((chat) => (
                <div key={chat.id} className="space-y-3">
                  {/* User message */}
                  <div className="flex justify-end">
                    <div className="bg-blue-500 text-white rounded-lg px-3 py-2 max-w-[80%]">
                      <p className="text-sm">{chat.message}</p>
                    </div>
                  </div>
                  
                  {/* AI response */}
                  <div className="flex gap-2">
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="h-3 w-3 text-white" />
                    </div>
                    <div className="bg-gray-100 rounded-lg px-3 py-2 max-w-[80%]">
                      <p className="text-sm text-gray-800">{chat.response}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <Heart className="h-3 w-3 text-red-400" />
                        <span className="text-xs text-gray-500">Study buddy</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="p-6 pt-3 border-t">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask your study buddy anything..."
              disabled={sendMessageMutation.isPending}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={!message.trim() || sendMessageMutation.isPending}
              size="icon"
            >
              {sendMessageMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
          
          <div className="flex items-center gap-2 mt-2">
            <BookOpen className="h-3 w-3 text-blue-500" />
            <span className="text-xs text-gray-500">Get personalized learning tips and motivation</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}