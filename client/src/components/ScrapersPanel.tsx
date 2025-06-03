import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Target, GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function ScrapersPanel() {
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
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="bg-white border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900">Active Scrapers</CardTitle>
          <Button variant="ghost" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All
          </Button>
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
          ) : scrapers && scrapers.length > 0 ? (
            scrapers.slice(0, 3).map((scraper: any) => {
              const Icon = getScraperIcon(scraper.name);
              const statusColor = getStatusColor(scraper.status);
              const statusBgColor = getStatusBgColor(scraper.status);
              
              return (
                <div key={scraper.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-600/10 rounded-lg flex items-center justify-center">
                      <Icon className="text-blue-600 h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">{scraper.name}</h4>
                      <p className="text-sm text-slate-600">
                        {scraper.targetUrls?.slice(0, 2).join(', ') || 'No targets configured'}
                        {scraper.targetUrls?.length > 2 && ` +${scraper.targetUrls.length - 2} more`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">
                        {scraper.itemsCollected?.toLocaleString() || 0} items
                      </p>
                      <p className="text-xs text-slate-500">
                        Last run: {formatTimeAgo(scraper.lastRun)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 ${statusBgColor} rounded-full`}></span>
                      <span className={`text-sm capitalize ${statusColor}`}>
                        {scraper.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <Globe className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No scrapers yet</h3>
              <p className="text-slate-600 mb-4">Create your first scraper to start collecting data</p>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Create Scraper
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
