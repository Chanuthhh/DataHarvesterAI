import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

interface Activity {
  id: number;
  type: string;
  description: string;
  createdAt: string;
}

export default function RecentActivity() {
  const { data: activities, isLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'course_started':
        return 'bg-blue-600';
      case 'course_completed':
        return 'bg-green-600';
      case 'skill_assessment':
        return 'bg-purple-600';
      case 'ai_query':
        return 'bg-purple-600';
      case 'learning_path_created':
        return 'bg-orange-600';
      default:
        return 'bg-green-600';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="font-semibold text-slate-900">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-3">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center space-x-3">
                <Skeleton className="w-2 h-2 rounded-full" />
                <div className="flex-1 min-w-0">
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))
          ) : activities && activities.length > 0 ? (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3">
                <div className={`w-2 h-2 ${getActivityColor(activity.type)} rounded-full flex-shrink-0`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-900 truncate">{activity.description}</p>
                  <p className="text-xs text-slate-500">{formatTimeAgo(activity.createdAt)}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-slate-600">No recent activity</p>
            </div>
          )}
        </div>
        
        {activities && activities.length > 0 && (
          <Link href="/progress">
            <Button variant="ghost" className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium">
              View All Activity
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
