import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, Book, Brain, ArrowRight, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

interface FocusAreasData {
  hasFocusAreas: boolean;
  focusAreas: string[];
  strongAreas: string[];
  subject: string;
  overallScore: number;
  recommendations: {
    suggestedCourses: string[];
    focusAreas: string[];
    difficulty: string;
    estimatedLearningPath: string;
  } | null;
  completedAt: string;
}

export default function FocusAreasPanel() {
  const [, setLocation] = useLocation();
  const { data: focusData, isLoading } = useQuery<FocusAreasData>({
    queryKey: ["/api/diagnostic-quiz/focus-areas"],
  });

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-600" />
            <Skeleton className="h-6 w-32" />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-8 w-20" />
        </CardContent>
      </Card>
    );
  }

  if (!focusData?.hasFocusAreas) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            Personalized Learning
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-600 mb-4">
            Take a diagnostic quiz to get personalized learning recommendations and focus areas.
          </p>
          <Button 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => setLocation("/diagnostic-quiz")}
            data-testid="button-take-quiz"
          >
            <Brain className="h-4 w-4 mr-2" />
            Take Diagnostic Quiz
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { focusAreas, strongAreas, subject, overallScore, recommendations, completedAt } = focusData;
  const completedDate = completedAt ? new Date(completedAt).toLocaleDateString() : 'Recently';

  return (
    <div className="space-y-4">
      {/* Recommended Courses - Most Prominent */}
      {recommendations && recommendations.suggestedCourses.length > 0 && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Book className="h-5 w-5 text-blue-600" />
              Recommended Courses for You
            </CardTitle>
            <p className="text-sm text-slate-600">
              Based on your assessment, start with these courses
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-3">
              {recommendations.suggestedCourses.map((course, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-400 transition-colors cursor-pointer"
                  data-testid={`course-recommendation-${index}`}
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Book className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900" data-testid={`text-course-suggestion-${index}`}>
                      {course}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {recommendations.difficulty} Level • Recommended for {subject ? subject.replace('_', ' ') : 'you'}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-blue-500 mt-1" />
                </div>
              ))}
            </div>
            
            <div className="pt-2 border-t border-blue-200">
              <p className="text-sm text-slate-600 mb-2">
                <strong>Learning Path:</strong> {recommendations.estimatedLearningPath}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Focus Areas Card */}
      <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-orange-600" />
            Your Focus Areas
          </CardTitle>
          <p className="text-sm text-slate-600">
            Based on your {subject ? subject.replace('_', ' ') : 'latest'} assessment • {completedDate}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-700">
              Assessment Score: <span className="text-orange-600 font-bold">{overallScore}%</span>
            </span>
            <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
              {recommendations?.difficulty || 'Intermediate'} Level
            </Badge>
          </div>

          {focusAreas.length > 0 ? (
            <div>
              <h4 className="font-medium text-slate-700 mb-2">Areas to improve:</h4>
              <div className="flex flex-wrap gap-2 mb-4">
                {focusAreas.slice(0, 4).map((area, index) => (
                  <Badge 
                    key={index} 
                    variant="outline" 
                    className="bg-orange-100 text-orange-700 border-orange-300"
                    data-testid={`badge-focus-area-${index}`}
                  >
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-slate-600">Great job! No major focus areas identified.</p>
          )}

          {strongAreas.length > 0 && (
            <div>
              <h4 className="font-medium text-slate-700 mb-2">Your strengths:</h4>
              <div className="flex flex-wrap gap-2">
                {strongAreas.slice(0, 3).map((area, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="bg-green-100 text-green-700"
                    data-testid={`badge-strong-area-${index}`}
                  >
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-orange-200">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3 w-3" />
              <span>Updated {completedDate}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setLocation("/diagnostic-quiz")}
              data-testid="button-retake-quiz"
            >
              Retake Quiz
              <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}