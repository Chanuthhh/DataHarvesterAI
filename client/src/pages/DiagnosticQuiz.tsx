import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Brain, CheckCircle, XCircle, ArrowRight, ArrowLeft, Target, TrendingUp, Book, Star } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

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

export default function DiagnosticQuiz() {
  const [currentStep, setCurrentStep] = useState<'subject' | 'quiz' | 'results'>('subject');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const subjects = [
    {
      id: 'programming',
      name: 'Programming & Development',
      description: 'Python, JavaScript, Java, Web Development',
      icon: '💻',
      color: 'bg-blue-500'
    },
    {
      id: 'data_science',
      name: 'Data Science & AI',
      description: 'Machine Learning, Data Analysis, Statistics',
      icon: '🤖',
      color: 'bg-purple-500'
    },
    {
      id: 'cybersecurity',
      name: 'Cybersecurity',
      description: 'Network Security, Ethical Hacking, Compliance',
      icon: '🔒',
      color: 'bg-red-500'
    },
    {
      id: 'cloud_computing',
      name: 'Cloud Computing',
      description: 'AWS, Azure, DevOps, Infrastructure',
      icon: '☁️',
      color: 'bg-green-500'
    }
  ];

  const { data: questions = [], isLoading: questionsLoading } = useQuery<QuizQuestion[]>({
    queryKey: ["/api/diagnostic/questions", selectedSubject],
    queryFn: async () => {
      const response = await fetch(`/api/diagnostic/questions?subject=${selectedSubject}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch questions');
      }
      return response.json();
    },
    enabled: !!selectedSubject && currentStep === 'quiz',
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (quizData: any) => {
      const response = await apiRequest("POST", "/api/diagnostic/submit", quizData);
      return response.json();
    },
    onSuccess: (result) => {
      setQuizResult(result);
      setCurrentStep('results');
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Diagnostic Complete!",
        description: "Your personalized learning recommendations are ready.",
      });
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
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubjectSelect = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setCurrentStep('quiz');
    setCurrentQuestionIndex(0);
    setAnswers({});
  };

  const handleAnswerSelect = (questionId: number, answerIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const handleNextQuestion = () => {
    if (questions && currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (questions) {
      // Submit quiz
      const quizData = {
        subject: selectedSubject,
        answers: Object.entries(answers).map(([questionId, answerIndex]) => ({
          questionId: parseInt(questionId),
          answerIndex
        }))
      };
      submitQuizMutation.mutate(quizData);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleStartNewQuiz = () => {
    setCurrentStep('subject');
    setSelectedSubject('');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setQuizResult(null);
  };

  const currentQuestion = questions?.[currentQuestionIndex];
  const progress = questions ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;
  const isLastQuestion = questions && currentQuestionIndex === questions.length - 1;
  const hasAnswer = currentQuestion && answers[currentQuestion.id] !== undefined;

  if (currentStep === 'subject') {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <Sidebar />
          <div className="flex-1">
            <Header />
            <main className="flex-1 overflow-auto p-6">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <Brain className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    Diagnostic Assessment
                  </h1>
                  <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                    Take our AI-powered diagnostic quiz to evaluate your current knowledge and receive 
                    personalized learning recommendations tailored to your skill level.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {subjects.map((subject) => (
                    <Card 
                      key={subject.id} 
                      className="hover:shadow-lg transition-all cursor-pointer border-2 hover:border-blue-300"
                      onClick={() => handleSubjectSelect(subject.id)}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-lg ${subject.color} flex items-center justify-center text-white text-2xl`}>
                            {subject.icon}
                          </div>
                          <div>
                            <CardTitle className="text-xl">{subject.name}</CardTitle>
                            <p className="text-slate-600 text-sm">{subject.description}</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Target className="h-4 w-4" />
                            <span>15-20 questions</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            Start Assessment
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="mt-8 p-6 bg-blue-50 rounded-lg">
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">How it works:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold">1</div>
                      <span>Answer 15-20 questions about your chosen subject</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold">2</div>
                      <span>Get instant analysis of your strengths and weak areas</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold">3</div>
                      <span>Receive AI-powered learning recommendations</span>
                    </div>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'quiz') {
    if (questionsLoading) {
      return (
        <div className="min-h-screen bg-slate-50">
          <div className="flex">
            <Sidebar />
            <div className="flex-1">
              <Header />
              <main className="flex-1 overflow-auto p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center py-12">
                    <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading questions...</p>
                  </div>
                </div>
              </main>
            </div>
          </div>
        </div>
      );
    }

    if (!currentQuestion) {
      return (
        <div className="min-h-screen bg-slate-50">
          <div className="flex">
            <Sidebar />
            <div className="flex-1">
              <Header />
              <main className="flex-1 overflow-auto p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="text-center py-12">
                    <p className="text-slate-600">No questions available for this subject.</p>
                    <Button onClick={handleStartNewQuiz} className="mt-4">
                      Choose Different Subject
                    </Button>
                  </div>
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
              <div className="max-w-3xl mx-auto">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-slate-900">
                      {subjects.find(s => s.id === selectedSubject)?.name} Assessment
                    </h1>
                    <span className="text-sm text-slate-600">
                      Question {currentQuestionIndex + 1} of {questions?.length}
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <Card className="mb-6">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <Badge variant="outline" className="shrink-0">
                        {currentQuestion.difficulty}
                      </Badge>
                      <div>
                        <Badge variant="secondary" className="mb-2">
                          {currentQuestion.skillArea}
                        </Badge>
                        <h2 className="text-xl font-semibold leading-relaxed">
                          {currentQuestion.question}
                        </h2>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup
                      value={answers[currentQuestion.id]?.toString()}
                      onValueChange={(value) => handleAnswerSelect(currentQuestion.id, parseInt(value))}
                    >
                      {currentQuestion.options.map((option: string, index: number) => (
                        <div key={index} className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-slate-50">
                          <RadioGroupItem value={index.toString()} id={`option-${index}`} className="mt-1" />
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
                  <Button
                    onClick={handleNextQuestion}
                    disabled={!hasAnswer || submitQuizMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {submitQuizMutation.isPending ? (
                      "Analyzing..."
                    ) : isLastQuestion ? (
                      "Complete Assessment"
                    ) : (
                      "Next Question"
                    )}
                    {!isLastQuestion && <ArrowRight className="h-4 w-4 ml-2" />}
                  </Button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'results' && quizResult) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex">
          <Sidebar />
          <div className="flex-1">
            <Header />
            <main className="flex-1 overflow-auto p-6">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    Assessment Complete!
                  </h1>
                  <p className="text-lg text-slate-600">
                    Here's your personalized learning analysis and recommendations
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        Overall Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {quizResult.overallScore}%
                      </div>
                      <Progress value={quizResult.overallScore} className="h-2" />
                      <p className="text-sm text-slate-600 mt-2">
                        {quizResult.correctAnswers} of {quizResult.totalQuestions} correct
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        Strong Areas
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {quizResult.strongAreas.slice(0, 3).map((area, index) => (
                          <Badge key={index} variant="secondary" className="mr-2">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-orange-500" />
                        Focus Areas
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {quizResult.weakAreas.slice(0, 3).map((area, index) => (
                          <Badge key={index} variant="outline" className="mr-2">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-purple-500" />
                      AI-Powered Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">Suggested Learning Path</h4>
                        <p className="text-slate-600 mb-4">{quizResult.aiRecommendations.estimatedLearningPath}</p>
                        <Badge>{quizResult.aiRecommendations.difficulty} Level</Badge>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-3">Recommended Courses</h4>
                        <div className="space-y-2">
                          {quizResult.aiRecommendations.suggestedCourses.map((course, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <Book className="h-4 w-4 text-blue-500" />
                              <span className="text-sm">{course}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="text-center">
                  <Button onClick={handleStartNewQuiz} variant="outline" className="mr-4">
                    Take Another Assessment
                  </Button>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => window.location.href = "/"}
                  >
                    Start Learning
                  </Button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return null;
}