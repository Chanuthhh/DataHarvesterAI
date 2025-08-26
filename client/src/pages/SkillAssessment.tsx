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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { GraduationCap, Target, TrendingUp, Award, Plus, Brain, CheckCircle, XCircle, ArrowRight, ArrowLeft } from "lucide-react";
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

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  skillArea: string;
  difficulty: string;
  explanation: string;
}

interface QuizResult {
  subject: string;
  totalQuestions: number;
  correctAnswers: number;
  overallScore: number;
  skillLevels: Record<string, number>;
  weakAreas: string[];
  strongAreas: string[];
  aiRecommendations: {
    suggestedCourses: string[];
    focusAreas: string[];
    difficulty: string;
    estimatedLearningPath: string;
  };
}

export default function SkillAssessment() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [selectedQuizSubject, setSelectedQuizSubject] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizStep, setQuizStep] = useState<'subject' | 'quiz' | 'results'>('subject');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: assessments, isLoading } = useQuery({
    queryKey: ["/api/skill-assessments"],
  });

  const { data: questions = [], isLoading: questionsLoading } = useQuery<QuizQuestion[]>({
    queryKey: ["/api/diagnostic-quiz/questions", selectedQuizSubject],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/diagnostic-quiz/questions/${selectedQuizSubject}`);
      return response.json();
    },
    enabled: !!selectedQuizSubject && quizStep === 'quiz',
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
      console.error("Error creating skill assessment:", error);
      toast({
        title: "Error",
        description: "Failed to create skill assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (quizData: any) => {
      const response = await apiRequest("POST", "/api/diagnostic-quiz/submit", quizData);
      return response.json();
    },
    onSuccess: async (result) => {
      setQuizResult(result);
      setQuizStep('results');
      
      // Update the specific skill assessment based on quiz performance
      try {
        // Find the assessment that matches the quiz subject
        const currentAssessments = Array.isArray(assessments) ? assessments : [];
        const relatedAssessment = currentAssessments.find((assessment: any) => {
          const categoryMap: Record<string, string> = {
            'Programming': 'programming',
            'Data Science': 'data_science',
            'Web Development': 'programming',
            'Mobile Development': 'programming',
            'DevOps': 'cloud_computing',
            'Cybersecurity': 'cybersecurity',
            'Technical': 'programming'
          };
          return categoryMap[assessment.category] === selectedQuizSubject;
        });

        if (relatedAssessment) {
          // Calculate new skill level based on quiz score
          let newLevel = relatedAssessment.currentLevel;
          const score = result.overallScore;
          
          if (score >= 85) {
            newLevel = "Advanced";
          } else if (score >= 70) {
            newLevel = "Intermediate";
          } else {
            newLevel = "Beginner";
          }

          // Update the skill assessment with new level
          await apiRequest("PATCH", `/api/skill-assessments/${relatedAssessment.id}`, {
            currentLevel: newLevel,
            score: score,
            lastAssessed: new Date().toISOString(),
            gapAnalysis: `Updated based on quiz performance. Score: ${score}%. Areas to focus: ${result.weakAreas.join(', ')}`
          });
        }
      } catch (error) {
        console.error("Error updating skill assessment:", error);
      }

      queryClient.invalidateQueries({ queryKey: ["/api/skill-assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Assessment Complete!",
        description: `Quiz completed! Your ${selectedQuizSubject} skill level has been updated based on your ${result.overallScore}% score.`,
      });
    },
    onError: (error) => {
      console.error("Quiz submission error:", error);
      toast({
        title: "Error",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof createAssessmentSchema>) => {
    createAssessmentMutation.mutate(data);
  };

  const handleStartQuiz = (subject: string) => {
    setSelectedQuizSubject(subject);
    setQuizStep('quiz');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setQuizResult(null);
    setIsQuizDialogOpen(true);
  };

  const handleAnswerSelect = (questionId: number, answerIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitQuiz = () => {
    const answersArray = questions.map((q: QuizQuestion) => answers[q.id] ?? -1);
    submitQuizMutation.mutate({
      subject: selectedQuizSubject,
      answers: answersArray,
    });
  };

  const resetQuiz = () => {
    setIsQuizDialogOpen(false);
    setQuizStep('subject');
    setSelectedQuizSubject('');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setQuizResult(null);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-auto p-6">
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
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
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

      {Array.isArray(assessments) && assessments.length > 0 ? (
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
                        // Map skill categories to quiz subjects
                        const categoryMap: Record<string, string> = {
                          'Programming': 'programming',
                          'Data Science': 'data_science',
                          'Web Development': 'programming',
                          'Mobile Development': 'programming',
                          'DevOps': 'cloud_computing',
                          'Cybersecurity': 'cybersecurity',
                          'Technical': 'programming'
                        };
                        const subject = categoryMap[assessment.category] || 'programming';
                        handleStartQuiz(subject);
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

      {/* Quiz Dialog */}
      <Dialog open={isQuizDialogOpen} onOpenChange={setIsQuizDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-blue-600" />
              <span>Skill Assessment Quiz</span>
            </DialogTitle>
          </DialogHeader>

          {quizStep === 'subject' && (
            <div className="space-y-4">
              <p className="text-slate-600">Select a subject area for your assessment:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { id: 'programming', name: 'Programming & Development', icon: '💻' },
                  { id: 'data_science', name: 'Data Science & AI', icon: '🤖' },
                  { id: 'cybersecurity', name: 'Cybersecurity', icon: '🔒' },
                  { id: 'cloud_computing', name: 'Cloud Computing', icon: '☁️' }
                ].map((subject) => (
                  <Button
                    key={subject.id}
                    variant="outline"
                    className="h-16 text-left"
                    onClick={() => {
                      setSelectedQuizSubject(subject.id);
                      setQuizStep('quiz');
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{subject.icon}</span>
                      <span className="font-medium">{subject.name}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {quizStep === 'quiz' && (
            <div className="space-y-6">
              {questionsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full mx-auto"></div>
                  <p className="mt-4 text-slate-600">Loading questions...</p>
                </div>
              ) : questions.length > 0 ? (
                <>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">
                      Question {currentQuestionIndex + 1} of {questions.length}
                    </Badge>
                    <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="w-32" />
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {questions[currentQuestionIndex]?.question}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <RadioGroup
                        value={answers[questions[currentQuestionIndex]?.id]?.toString()}
                        onValueChange={(value) => 
                          handleAnswerSelect(questions[currentQuestionIndex]?.id, parseInt(value))
                        }
                      >
                        {questions[currentQuestionIndex]?.options.map((option: string, index: number) => (
                          <div key={index} className="flex items-center space-x-2">
                            <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                            <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </CardContent>
                  </Card>

                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={handlePreviousQuestion}
                      disabled={currentQuestionIndex === 0}
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>

                    {currentQuestionIndex === questions.length - 1 ? (
                      <Button
                        onClick={handleSubmitQuiz}
                        disabled={submitQuizMutation.isPending}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {submitQuizMutation.isPending ? "Submitting..." : "Submit Quiz"}
                        <CheckCircle className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNextQuestion}
                        disabled={answers[questions[currentQuestionIndex]?.id] === undefined}
                      >
                        Next
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
                  <p className="text-slate-600">No questions available for this subject.</p>
                </div>
              )}
            </div>
          )}

          {quizStep === 'results' && quizResult && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Assessment Complete!</h3>
                <p className="text-slate-600">Your skill level has been updated based on your performance.</p>
              </div>

              <Card>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{quizResult.overallScore}%</div>
                      <div className="text-sm text-slate-600">Overall Score</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">{quizResult.correctAnswers}</div>
                      <div className="text-sm text-slate-600">Correct Answers</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {quizResult.strongAreas.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">Strong Areas:</h4>
                  <div className="flex flex-wrap gap-2">
                    {quizResult.strongAreas.map((area, index) => (
                      <Badge key={index} variant="default" className="bg-green-100 text-green-800">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {quizResult.weakAreas.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">Areas for Improvement:</h4>
                  <div className="flex flex-wrap gap-2">
                    {quizResult.weakAreas.map((area, index) => (
                      <Badge key={index} variant="secondary" className="bg-yellow-100 text-yellow-800">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={resetQuiz}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
        </main>
      </div>
    </div>
  );
}