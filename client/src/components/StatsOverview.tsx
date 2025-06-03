import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, GraduationCap, Clock, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatsOverview() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const statCards = [
    {
      title: "Active Courses",
      value: stats?.activeCourses || 0,
      change: "+2 this week",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
    },
    {
      title: "Completed Courses",
      value: stats?.completedCourses || 0,
      change: "+1 this month",
      icon: GraduationCap,
      color: "text-green-600",
      bgColor: "bg-green-600/10",
    },
    {
      title: "Learning Hours",
      value: `${stats?.totalLearningHours || 0}h`,
      change: "+5h this week",
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-600/10",
    },
    {
      title: "Progress",
      value: `${Math.round(stats?.averageProgress || 0)}%`,
      change: "+12% this month",
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-600/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="bg-white border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16 mt-2" />
                  ) : (
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
                  )}
                  <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`${stat.color} h-6 w-6`} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
