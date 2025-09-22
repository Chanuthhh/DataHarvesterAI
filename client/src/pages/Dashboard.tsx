import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import StatsOverview from "@/components/StatsOverview";
import CoursesPanel from "@/components/CoursesPanel";
import DataQualityPanel from "@/components/DataQualityPanel";
import UserProfileCard from "@/components/UserProfileCard";
import AchievementBadges from "@/components/AchievementBadges";
import StudyBuddy from "@/components/StudyBuddy";
import FocusAreasPanel from "@/components/FocusAreasPanel";

export default function Dashboard() {
  const { toast } = useToast();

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
              <FocusAreasPanel />
              <AchievementBadges />
              <StudyBuddy />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}