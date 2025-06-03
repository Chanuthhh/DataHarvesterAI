import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, Target, TrendingUp, Award } from "lucide-react";

export default function SkillAssessment() {
  const { data: assessments, isLoading } = useQuery({
    queryKey: ["/api/skill-assessments"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Skill Assessment</h1>
          <p className="text-slate-600">Track your skill development</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-slate-200 rounded"></div>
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
          <h1 className="text-3xl font-bold text-slate-900">Skill Assessment</h1>
          <p className="text-slate-600">Evaluate your skills and identify areas for improvement</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Target className="h-4 w-4 mr-2" />
          Take New Assessment
        </Button>
      </div>

      {assessments && assessments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assessments.map((assessment: any) => (
            <Card key={assessment.id} className="hover:shadow-lg transition-shadow border-slate-200">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-semibold text-slate-900">
                      {assessment.skillName}
                    </CardTitle>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {assessment.category || "Technical"}
                      </Badge>
                      {assessment.currentLevel >= assessment.targetLevel && (
                        <Badge variant="default" className="text-xs bg-green-600">
                          <Award className="h-3 w-3 mr-1" />
                          Target Reached
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {assessment.currentLevel}
                    </div>
                    <div className="text-xs text-slate-500">
                      of {assessment.targetLevel}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Proficiency Level</span>
                      <span>{Math.round((assessment.currentLevel / assessment.targetLevel) * 100)}%</span>
                    </div>
                    <Progress 
                      value={(assessment.currentLevel / assessment.targetLevel) * 100} 
                      className="h-2"
                    />
                  </div>
                  
                  <div className="text-sm text-slate-600">
                    <div className="flex items-center justify-between mb-1">
                      <span>Last assessed:</span>
                      <span>{new Date(assessment.lastAssessed).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Next assessment:</span>
                      <span className="text-blue-600">Available now</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button className="flex-1" variant="outline">
                      <GraduationCap className="h-4 w-4 mr-2" />
                      Retake Test
                    </Button>
                    <Button variant="ghost" size="sm">
                      <TrendingUp className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <GraduationCap className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No assessments yet</h3>
          <p className="text-slate-600 mb-6">Start evaluating your skills to get personalized recommendations</p>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Target className="h-4 w-4 mr-2" />
            Take Your First Assessment
          </Button>
        </div>
      )}
    </div>
  );
}