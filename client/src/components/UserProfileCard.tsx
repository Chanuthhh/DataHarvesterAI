import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { User, Trophy, Flame, Star } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { UserProfile } from "@shared/schema";

export default function UserProfileCard() {
  const { user } = useAuth();

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  if (isLoading || !profile) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-2 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const level = profile.level || 1;
  const totalXP = profile.totalXP || 0;
  const xpForNextLevel = level * 100;
  const xpProgress = (totalXP % 100);

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg">{user?.firstName || user?.email || "Learner"}</CardTitle>
            <p className="text-sm text-blue-600">Level {profile.level}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>XP Progress</span>
            <span>{profile.totalXP} XP</span>
          </div>
          <Progress value={xpProgress} className="h-2" />
          <p className="text-xs text-gray-500 mt-1">
            {100 - xpProgress} XP to level {profile.level + 1}
          </p>
        </div>
        
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-2 bg-white rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Trophy className="h-4 w-4 text-yellow-500" />
            </div>
            <p className="text-xs text-gray-500">Level</p>
            <p className="font-semibold">{profile.level}</p>
          </div>
          <div className="p-2 bg-white rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
            <p className="text-xs text-gray-500">Streak</p>
            <p className="font-semibold">{profile.streakDays || 0} days</p>
          </div>
          <div className="p-2 bg-white rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Star className="h-4 w-4 text-purple-500" />
            </div>
            <p className="text-xs text-gray-500">Total XP</p>
            <p className="font-semibold">{profile.totalXP || 0}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}