import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, MessageSquare, Lightbulb, Target } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

interface ChatMessage {
  id: number;
  message: string;
  response: string;
  createdAt: string;
}

export default function AITutor() {
  const [inputMessage, setInputMessage] = useState("");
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
      console.error("Error sending message:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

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

  const quickQuestions = [
    "What skills should I focus on next?",
    "How can I improve my learning efficiency?",
    "What learning path fits my goals?",
    "How do I track my progress effectively?"
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">AI Learning Tutor</h1>
        <p className="text-slate-600">Get personalized learning guidance and recommendations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b border-slate-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600/10 rounded-lg flex items-center justify-center">
                  <Bot className="text-blue-600 h-5 w-5" />
                </div>
                <CardTitle className="font-semibold text-slate-900">AI Learning Assistant</CardTitle>
                <Badge variant="secondary" className="bg-green-100 text-green-800">Online</Badge>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col p-0">
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Welcome message */}
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="text-blue-600 h-4 w-4" />
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4 flex-1">
                    <p className="text-sm text-slate-700">
                      Hello! I'm your AI learning tutor. I can help you with personalized learning recommendations, 
                      skill gap analysis, and creating effective study plans. What would you like to learn about today?
                    </p>
                  </div>
                </div>

                {/* Chat history */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : messages && messages.length > 0 ? (
                  messages.slice(-10).map((msg) => (
                    <div key={msg.id} className="space-y-3">
                      {/* User message */}
                      <div className="flex items-start space-x-3 justify-end">
                        <div className="bg-blue-600 rounded-lg p-3 text-white max-w-sm">
                          <p className="text-sm">{msg.message}</p>
                        </div>
                      </div>
                      
                      {/* AI response */}
                      {msg.response && (
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <Bot className="text-blue-600 h-4 w-4" />
                          </div>
                          <div className="bg-slate-50 rounded-lg p-4 flex-1">
                            <p className="text-sm text-slate-700">{msg.response}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : null}

                {/* Pending message */}
                {sendMessageMutation.isPending && (
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="text-blue-600 h-4 w-4" />
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 flex-1">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="border-t border-slate-200 p-4">
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    placeholder="Ask me about your learning journey..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={sendMessageMutation.isPending}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Suggestions */}
        <div className="space-y-6">
          {/* Quick Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Quick Questions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {quickQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full text-left justify-start h-auto p-3"
                  onClick={() => setInputMessage(question)}
                >
                  <span className="text-xs">{question}</span>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Learning Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5" />
                <span>Learning Tips</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 text-sm">Spaced Repetition</h4>
                <p className="text-xs text-blue-700 mt-1">Review material at increasing intervals for better retention.</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-900 text-sm">Active Learning</h4>
                <p className="text-xs text-green-700 mt-1">Engage with material through practice and application.</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <h4 className="font-medium text-purple-900 text-sm">Goal Setting</h4>
                <p className="text-xs text-purple-700 mt-1">Set specific, measurable learning objectives.</p>
              </div>
            </CardContent>
          </Card>

          {/* Recommended Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Recommended Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                Take a skill assessment
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                Review learning paths
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                Set weekly goals
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
        </main>
      </div>
    </div>
  );
}