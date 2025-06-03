import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Target, GraduationCap, TrendingUp } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function QuickActions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/export", { format: 'json' });
      return response.blob();
    },
    onSuccess: (blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `data-export-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Success",
        description: "Data export completed successfully",
      });
      
      // Refresh activities
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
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
        description: "Failed to export data",
        variant: "destructive",
      });
    },
  });

  const quickActions = [
    {
      icon: BookOpen,
      label: "Browse Courses",
      color: "text-blue-600",
      bgColor: "bg-blue-600/5",
      hoverColor: "hover:bg-blue-600/10",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Course browser is being developed",
        });
      },
    },
    {
      icon: Target,
      label: "Take Assessment",
      color: "text-green-600",
      bgColor: "bg-green-600/5",
      hoverColor: "hover:bg-green-600/10",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Skill assessments are being developed",
        });
      },
    },
    {
      icon: GraduationCap,
      label: "View Progress",
      color: "text-orange-600",
      bgColor: "bg-orange-600/5",
      hoverColor: "hover:bg-orange-600/10",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Progress tracking is being developed",
        });
      },
    },
    {
      icon: TrendingUp,
      label: "Learning Goals",
      color: "text-purple-600",
      bgColor: "bg-purple-600/5",
      hoverColor: "hover:bg-purple-600/10",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Goal setting feature is being developed",
        });
      },
    },
  ];

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="font-semibold text-slate-900">Learning Actions</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Button
              key={index}
              variant="ghost"
              onClick={action.action}
              disabled={action.label === "Export Data" && exportDataMutation.isPending}
              className={`w-full justify-start space-x-3 p-3 ${action.bgColor} ${action.hoverColor} transition-colors text-left h-auto`}
            >
              <Icon className={`${action.color} h-5 w-5`} />
              <span className="text-sm font-medium text-slate-900">
                {action.label === "Export Data" && exportDataMutation.isPending 
                  ? "Exporting..." 
                  : action.label}
              </span>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
