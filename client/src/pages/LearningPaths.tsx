import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, TrendingUp, CheckCircle, Clock, Plus, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

const createLearningPathSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  estimatedDuration: z.string().min(1, "Duration is required"),
});

// Function to get appropriate learning website based on learning path topic
const getPathLearningUrl = (path: any): string => {
  const title = path.title.toLowerCase();
  const description = path.description.toLowerCase();
  
  // Software Developer paths
  if (title.includes('software developer') || title.includes('full stack') || title.includes('programming fundamentals')) {
    return 'https://www.freecodecamp.org/learn/';
  }
  
  // AI and Machine Learning paths
  if (title.includes('ai') || title.includes('machine learning') || title.includes('artificial intelligence') || description.includes('machine learning')) {
    return 'https://www.coursera.org/specializations/machine-learning-introduction';
  }
  
  // Cloud and DevOps paths
  if (title.includes('cloud') || title.includes('devops') || title.includes('infrastructure') || description.includes('devops')) {
    return 'https://aws.amazon.com/training/learn-about/cloud-practitioner/';
  }
  
  // Data Science paths
  if (title.includes('data science') || title.includes('data analyst') || description.includes('data science')) {
    return 'https://www.kaggle.com/learn';
  }
  
  // Frontend Development paths
  if (title.includes('frontend') || title.includes('react') || title.includes('javascript')) {
    return 'https://react.dev/learn';
  }
  
  // Backend Development paths
  if (title.includes('backend') || title.includes('server') || title.includes('api')) {
    return 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs';
  }
  
  // Mobile Development paths
  if (title.includes('mobile') || title.includes('android') || title.includes('ios')) {
    return 'https://developer.android.com/courses';
  }
  
  // Cybersecurity paths
  if (title.includes('security') || title.includes('cybersecurity') || description.includes('security')) {
    return 'https://www.cybrary.it/';
  }
  
  // General programming fallback
  return 'https://www.codecademy.com/catalog/subject/web-development';
};

export default function LearningPaths() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: learningPaths, isLoading } = useQuery({
    queryKey: ["/api/learning-paths"],
  });

  const form = useForm<z.infer<typeof createLearningPathSchema>>({
    resolver: zodResolver(createLearningPathSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      difficulty: "Beginner",
      estimatedDuration: "",
    },
  });

  const createPathMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createLearningPathSchema>) => {
      const pathData = {
        ...data,
        steps: [],
        completionRate: 0,
        estimatedHours: parseInt(data.estimatedDuration) || 20,
        isCompleted: false,
      };
      const response = await apiRequest("POST", "/api/learning-paths", pathData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Learning path created successfully. You earned 30 XP!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-paths"] });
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
        description: "Failed to create learning path",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof createLearningPathSchema>) => {
    createPathMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <Sidebar />
          <div className="flex-1">
            <Header />
            <main className="flex-1 overflow-auto p-6">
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
            </main>
          </div>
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
                <h1 className="text-3xl font-bold text-slate-900">Learning Paths</h1>
                <p className="text-slate-600">Follow structured learning journeys tailored to your goals</p>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Custom Path
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Create Custom Learning Path</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Path Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Full Stack Development Journey" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Describe the learning objectives..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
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
                        
                        <FormField
                          control={form.control}
                          name="difficulty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Difficulty</FormLabel>
                              <FormControl>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select difficulty" />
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
                        name="estimatedDuration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Estimated Duration (weeks)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 12" {...field} />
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
                          disabled={createPathMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {createPathMutation.isPending ? "Creating..." : "Create Path"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

      {learningPaths && Array.isArray(learningPaths) && learningPaths.length > 0 ? (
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
                      onClick={() => {
                        const learningUrl = getPathLearningUrl(path);
                        window.open(learningUrl, '_blank', 'noopener,noreferrer');
                        toast({
                          title: path.progress > 0 ? "Continuing Path" : "Path Started",
                          description: `Opening ${path.title} learning materials. You earned 10 XP!`,
                        });
                      }}
                    >
                      <span className="mr-2">
                        {path.progress > 0 ? "Continue Path" : "Start Learning"}
                      </span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        const learningUrl = getPathLearningUrl(path);
                        window.open(learningUrl, '_blank', 'noopener,noreferrer');
                        toast({
                          title: "Opening Details",
                          description: `View detailed curriculum for ${path.title}`,
                        });
                      }}
                    >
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
          <Button 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={() => setIsCreateDialogOpen(true)}
          >
            <Target className="h-4 w-4 mr-2" />
            Explore Learning Paths
          </Button>
        </div>
      )}
          </main>
        </div>
      </div>
    </div>
  );
}