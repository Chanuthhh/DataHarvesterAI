import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Target, GraduationCap, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function InitializeSampleData() {
  const [isInitialized, setIsInitialized] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const initializeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/initialize-sample-data", {});
      return response.json();
    },
    onSuccess: (data) => {
      setIsInitialized(true);
      toast({
        title: "Success",
        description: data.message || "Sample data has been added to your learning platform",
      });
      
      // Refresh all relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-paths"] });
      queryClient.invalidateQueries({ queryKey: ["/api/skill-assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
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
        description: "Failed to initialize sample data",
        variant: "destructive",
      });
    },
  });

  if (isInitialized) {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-green-900 mb-1">Platform Ready!</h3>
            <p className="text-sm text-green-700">
              Your learning platform has been populated with sample courses, learning paths, and skill assessments.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardHeader>
        <CardTitle className="text-blue-900">Get Started with Sample Content</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-blue-700 mb-4">
          Add comprehensive IT courses, career paths, and skill assessments to explore the platform's features.
        </p>
        
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center mx-auto mb-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-xs text-blue-700">6 IT Courses</p>
            <p className="text-xs text-blue-500">Python, Java, AI, AWS</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Target className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-xs text-blue-700">3 Career Paths</p>
            <p className="text-xs text-blue-500">Developer, AI, DevOps</p>
          </div>
          <div className="text-center">
            <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center mx-auto mb-2">
              <GraduationCap className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-xs text-blue-700">5 Skill Tests</p>
            <p className="text-xs text-blue-500">Tech & Security</p>
          </div>
        </div>

        <Button 
          onClick={() => initializeMutation.mutate()}
          disabled={initializeMutation.isPending}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {initializeMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Adding Sample Data...
            </>
          ) : (
            "Add Sample Learning Content"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}