import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Flame, Star, Trophy, Award, Target } from "lucide-react";
import { Achievement } from "@shared/schema";

const iconMap = {
  BookOpen,
  Flame,
  Star,
  Trophy,
  Award,
  Target,
};

export default function AchievementBadges() {
  const { data: achievements = [], isLoading } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (achievements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Trophy className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No achievements yet</p>
            <p className="text-sm text-gray-400">Complete courses and activities to earn badges!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Achievements ({achievements.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {achievements.map((achievement) => {
            const IconComponent = iconMap[achievement.iconName as keyof typeof iconMap] || Trophy;
            
            return (
              <div
                key={achievement.id}
                className="flex items-center gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200"
              >
                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                  <IconComponent className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-yellow-900">{achievement.title}</h4>
                  <p className="text-sm text-yellow-700">{achievement.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs bg-yellow-200 text-yellow-800">
                      +{achievement.xpAwarded} XP
                    </Badge>
                    <span className="text-xs text-yellow-600">
                      {achievement.unlockedAt ? new Date(achievement.unlockedAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {achievements.length >= 3 && (
          <div className="mt-4 text-center">
            <Badge variant="outline" className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border-purple-300">
              Achievement Master! 🏆
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}