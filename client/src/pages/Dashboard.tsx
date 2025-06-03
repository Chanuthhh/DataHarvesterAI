import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatsOverview from "@/components/StatsOverview";
import CoursesPanel from "@/components/CoursesPanel";
import DataQualityPanel from "@/components/DataQualityPanel";
import ChatAssistant from "@/components/ChatAssistant";
import QuickActions from "@/components/QuickActions";
import RecentActivity from "@/components/RecentActivity";
import InitializeSampleData from "@/components/InitializeSampleData";
import UserProfileCard from "@/components/UserProfileCard";
import AchievementBadges from "@/components/AchievementBadges";
import StudyBuddy from "@/components/StudyBuddy";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-auto p-6">
          <StatsOverview />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">
              <InitializeSampleData />
              <CoursesPanel />
              <DataQualityPanel />
            </div>

            {/* Sidebar Content */}
            <div className="space-y-6">
              <UserProfileCard />
              <AchievementBadges />
              <StudyBuddy />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
