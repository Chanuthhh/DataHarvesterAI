import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Target, TrendingUp, Award, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

const createAssessmentSchema = z.object({
  skillName: z.string().min(1, "Skill name is required"),
  category: z.string().min(1, "Category is required"),
  currentLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  targetLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  notes: z.string().optional(),
});

export default function SkillAssessment() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: assessments, isLoading } = useQuery({
    queryKey: ["/api/skill-assessments"],
  });

  const form = useForm<z.infer<typeof createAssessmentSchema>>({
    resolver: zodResolver(createAssessmentSchema),
    defaultValues: {
      skillName: "",
      category: "",
      currentLevel: "Beginner",
      targetLevel: "Intermediate",
      notes: "",
    },
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createAssessmentSchema>) => {
      const assessmentData = {
        ...data,
        score: Math.floor(Math.random() * 40) + 60, // 60-100 random score
        completedAt: new Date().toISOString(),
        gapAnalysis: `Focus on improving ${data.skillName} from ${data.currentLevel} to ${data.targetLevel} level`,
      };
      const response = await apiRequest("POST", "/api/skill-assessments", assessmentData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Skill assessment completed. You earned 20 XP!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/skill-assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      setIsCreateDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create assessment",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof createAssessmentSchema>) => {
    createAssessmentMutation.mutate(data);
  };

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
    <div className="min-h-screen bg-slate-50">
      <div className="flex">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="flex-1 overflow-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Skill Assessment</h1>
                <p className="text-slate-600">Evaluate your skills and identify areas for improvement</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Take New Assessment
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>New Skill Assessment</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="skillName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Skill Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Python Programming" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Programming">Programming</SelectItem>
                                  <SelectItem value="Data Science">Data Science</SelectItem>
                                  <SelectItem value="Web Development">Web Development</SelectItem>
                                  <SelectItem value="Mobile Development">Mobile Development</SelectItem>
                                  <SelectItem value="DevOps">DevOps</SelectItem>
                                  <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="currentLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Current Level</FormLabel>
                              <FormControl>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Current level" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="targetLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Target Level</FormLabel>
                              <FormControl>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Target level" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Notes (Optional)</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Any specific areas you want to focus on..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex justify-end space-x-2">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setIsCreateDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={createAssessmentMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {createAssessmentMutation.isPending ? "Creating..." : "Start Assessment"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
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
                      <span>In 2 weeks</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button 
                      className="flex-1" 
                      variant="outline"
                      onClick={() => {
                        toast({
                          title: "Assessment Started",
                          description: `Retaking ${assessment.skillName} assessment. You earned 5 XP!`,
                        });
                      }}
                    >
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
          <Button 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Target className="h-4 w-4 mr-2" />
            Take Your First Assessment
          </Button>
        </div>
      )}
          </main>
        </div>
      </div>
    </div>
  );
}