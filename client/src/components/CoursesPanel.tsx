import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Target, GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function CoursesPanel() {
  const { data: courses, isLoading } = useQuery({
    queryKey: ["/api/courses"],
  });

  const getCourseIcon = (category: string) => {
    if (category?.toLowerCase().includes('skill') || category?.toLowerCase().includes('assessment')) {
      return Target;
    }
    if (category?.toLowerCase().includes('certification') || category?.toLowerCase().includes('graduate')) {
      return GraduationCap;
    }
    return BookOpen;
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 50) return 'text-blue-600';
    if (progress >= 20) return 'text-orange-600';
    return 'text-slate-600';
  };

  const getProgressBgColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-600';
    if (progress >= 50) return 'bg-blue-600';
    if (progress >= 20) return 'bg-orange-600';
    return 'bg-slate-600';
  };

  const formatTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900">Active Courses</CardTitle>
          <Link href="/courses">
            <Button variant="ghost" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div>
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              </div>
            ))
          ) : courses && courses.length > 0 ? (
            courses.slice(0, 3).map((course: any) => {
              const Icon = getCourseIcon(course.category);
              const progress = Math.round((course.completionRate || 0) * 100);
              const progressColor = getProgressColor(progress);
              const progressBgColor = getProgressBgColor(progress);
              
              return (
                <div key={course.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center">
                      <Icon className="text-blue-600 h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">{course.title}</h4>
                      <p className="text-sm text-slate-600">
                        {course.category} • {course.difficulty}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className={`text-sm font-medium ${progressColor}`}>
                        {progress}% Complete
                      </p>
                      <p className="text-xs text-slate-500">
                        Last accessed: {formatTimeAgo(course.updatedAt)}
                      </p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${progressBgColor}`}></div>
                  </div>
                </div>
              );
            })
          ) : (
            // No courses state
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No active courses</h3>
              <p className="text-slate-600 mb-4">Start learning by enrolling in your first course</p>
              <Link href="/courses">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Browse Courses
                </Button>
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}