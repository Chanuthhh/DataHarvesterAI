import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatsOverview from "@/components/StatsOverview";
import CoursesPanel from "@/components/CoursesPanel";
import DataQualityPanel from "@/components/DataQualityPanel";
import ChatAssistant from "@/components/ChatAssistant";
import QuickActions from "@/components/QuickActions";
import RecentActivity from "@/components/RecentActivity";

import UserProfileCard from "@/components/UserProfileCard";
import AchievementBadges from "@/components/AchievementBadges";
import StudyBuddy from "@/components/StudyBuddy";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Check if user has completed diagnostic quiz and redirect if not
  const { data: quizStatus, isLoading: quizLoading } = useQuery({
    queryKey: ['/api/diagnostic-quiz/status'],
    enabled: false, // Disable automatic quiz status checking for now
    retry: false,
  });

  useEffect(() => {
    if (!quizLoading && quizStatus && !quizStatus.hasCompletedQuiz) {
      // Redirect to diagnostic quiz if not completed
      window.location.href = "/diagnostic";
    }
  }, [quizStatus, quizLoading]);

  if (isLoading || quizLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Don't render dashboard if quiz not completed (will redirect)
  if (!quizStatus?.hasCompletedQuiz) {
    return null;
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
