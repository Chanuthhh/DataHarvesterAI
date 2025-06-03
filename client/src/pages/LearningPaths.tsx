import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, CheckCircle, Clock } from "lucide-react";

export default function LearningPaths() {
  const { data: learningPaths, isLoading } = useQuery({
    queryKey: ["/api/learning-paths"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Learning Paths</h1>
          <p className="text-slate-600">Structured learning journeys</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-slate-200 rounded mb-4"></div>
                <div className="h-8 bg-slate-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Learning Paths</h1>
          <p className="text-slate-600">Follow structured learning journeys tailored to your goals</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Target className="h-4 w-4 mr-2" />
          Create Custom Path
        </Button>
      </div>

      {learningPaths && learningPaths.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {learningPaths.map((path: any) => (
            <Card key={path.id} className="hover:shadow-lg transition-shadow border-slate-200">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl font-semibold text-slate-900">
                      {path.title}
                    </CardTitle>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {path.difficulty}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {path.estimatedDuration || "4-6"} weeks
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center text-green-600">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">
                  {path.description || "A comprehensive learning path to master essential skills."}
                </p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <div className="flex items-center">
                      <CheckCircle className="h-4 w-4 mr-1 text-green-600" />
                      {Math.round(Math.random() * 5 + 3)} courses
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {Math.round(Math.random() * 20 + 10)} hours
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Overall Progress</span>
                      <span>{Math.round((path.progress || 0) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${Math.round((path.progress || 0) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button 
                      className="flex-1" 
                      variant={path.progress > 0 ? "default" : "outline"}
                    >
                      {path.progress > 0 ? "Continue Path" : "Start Learning"}
                    </Button>
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Target className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No learning paths yet</h3>
          <p className="text-slate-600 mb-6">Create a structured learning journey to achieve your goals</p>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Target className="h-4 w-4 mr-2" />
            Explore Learning Paths
          </Button>
        </div>
      )}
    </div>
  );
}