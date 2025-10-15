import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Target, Clock, CheckCircle, ChevronRight, Trophy, Star, PlayCircle, FileText, Video, Code, ExternalLink, Download } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Learning path topics with dynamically generated courses
const learningTopics = [
  {
    id: "programming",
    title: "Programming & Development",
    description: "Master programming fundamentals and build real-world applications",
    icon: "💻",
    color: "bg-blue-500",
    totalCourses: 8,
    courses: [
      { id: 1, title: "Introduction to Programming", duration: "4 weeks", difficulty: "Beginner", progress: 0, modules: 12 },
      { id: 2, title: "Python for Beginners", duration: "6 weeks", difficulty: "Beginner", progress: 0, modules: 15 },
      { id: 3, title: "JavaScript Essentials", duration: "5 weeks", difficulty: "Beginner", progress: 0, modules: 14 },
      { id: 4, title: "Object-Oriented Programming", duration: "6 weeks", difficulty: "Intermediate", progress: 0, modules: 16 },
      { id: 5, title: "Data Structures & Algorithms", duration: "8 weeks", difficulty: "Intermediate", progress: 0, modules: 20 },
      { id: 6, title: "Advanced Python", duration: "7 weeks", difficulty: "Advanced", progress: 0, modules: 18 },
      { id: 7, title: "Design Patterns", duration: "6 weeks", difficulty: "Advanced", progress: 0, modules: 15 },
      { id: 8, title: "Software Architecture", duration: "8 weeks", difficulty: "Advanced", progress: 0, modules: 22 }
    ]
  },
  {
    id: "web-dev",
    title: "Web Development",
    description: "Build modern, responsive websites and web applications",
    icon: "🌐",
    color: "bg-green-500",
    totalCourses: 7,
    courses: [
      { id: 9, title: "HTML & CSS Fundamentals", duration: "4 weeks", difficulty: "Beginner", progress: 0, modules: 10 },
      { id: 10, title: "Responsive Web Design", duration: "5 weeks", difficulty: "Beginner", progress: 0, modules: 12 },
      { id: 11, title: "React.js Development", duration: "8 weeks", difficulty: "Intermediate", progress: 0, modules: 20 },
      { id: 12, title: "Node.js & Express", duration: "7 weeks", difficulty: "Intermediate", progress: 0, modules: 18 },
      { id: 13, title: "Full Stack Web Development", duration: "12 weeks", difficulty: "Advanced", progress: 0, modules: 30 },
      { id: 14, title: "Advanced React Patterns", duration: "6 weeks", difficulty: "Advanced", progress: 0, modules: 16 },
      { id: 15, title: "Web Performance Optimization", duration: "5 weeks", difficulty: "Advanced", progress: 0, modules: 14 }
    ]
  },
  {
    id: "data-science",
    title: "Data Science & AI",
    description: "Analyze data, build models, and leverage AI technologies",
    icon: "📊",
    color: "bg-purple-500",
    totalCourses: 6,
    courses: [
      { id: 16, title: "Data Analysis with Python", duration: "6 weeks", difficulty: "Beginner", progress: 0, modules: 15 },
      { id: 17, title: "Statistics for Data Science", duration: "5 weeks", difficulty: "Beginner", progress: 0, modules: 12 },
      { id: 18, title: "Machine Learning Fundamentals", duration: "8 weeks", difficulty: "Intermediate", progress: 0, modules: 20 },
      { id: 19, title: "Deep Learning & Neural Networks", duration: "10 weeks", difficulty: "Advanced", progress: 0, modules: 25 },
      { id: 20, title: "Natural Language Processing", duration: "8 weeks", difficulty: "Advanced", progress: 0, modules: 18 },
      { id: 21, title: "Computer Vision", duration: "9 weeks", difficulty: "Advanced", progress: 0, modules: 22 }
    ]
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    description: "Deploy, scale, and manage cloud infrastructure",
    icon: "☁️",
    color: "bg-cyan-500",
    totalCourses: 6,
    courses: [
      { id: 22, title: "Cloud Computing Basics", duration: "4 weeks", difficulty: "Beginner", progress: 0, modules: 10 },
      { id: 23, title: "AWS Fundamentals", duration: "6 weeks", difficulty: "Beginner", progress: 0, modules: 14 },
      { id: 24, title: "Docker & Containerization", duration: "5 weeks", difficulty: "Intermediate", progress: 0, modules: 12 },
      { id: 25, title: "Kubernetes Essentials", duration: "7 weeks", difficulty: "Intermediate", progress: 0, modules: 16 },
      { id: 26, title: "CI/CD Pipeline Development", duration: "6 weeks", difficulty: "Advanced", progress: 0, modules: 15 },
      { id: 27, title: "Cloud Architecture & Design", duration: "8 weeks", difficulty: "Advanced", progress: 0, modules: 20 }
    ]
  },
  {
    id: "mobile-dev",
    title: "Mobile Development",
    description: "Create native and cross-platform mobile applications",
    icon: "📱",
    color: "bg-pink-500",
    totalCourses: 5,
    courses: [
      { id: 28, title: "Mobile App Design Principles", duration: "4 weeks", difficulty: "Beginner", progress: 0, modules: 10 },
      { id: 29, title: "React Native Development", duration: "8 weeks", difficulty: "Intermediate", progress: 0, modules: 18 },
      { id: 30, title: "iOS Development with Swift", duration: "10 weeks", difficulty: "Intermediate", progress: 0, modules: 24 },
      { id: 31, title: "Android Development with Kotlin", duration: "10 weeks", difficulty: "Intermediate", progress: 0, modules: 24 },
      { id: 32, title: "Advanced Mobile App Architecture", duration: "7 weeks", difficulty: "Advanced", progress: 0, modules: 16 }
    ]
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Protect systems and data from cyber threats",
    icon: "🔒",
    color: "bg-red-500",
    totalCourses: 6,
    courses: [
      { id: 33, title: "Cybersecurity Fundamentals", duration: "5 weeks", difficulty: "Beginner", progress: 0, modules: 12 },
      { id: 34, title: "Network Security", duration: "6 weeks", difficulty: "Intermediate", progress: 0, modules: 14 },
      { id: 35, title: "Ethical Hacking", duration: "8 weeks", difficulty: "Intermediate", progress: 0, modules: 18 },
      { id: 36, title: "Web Application Security", duration: "6 weeks", difficulty: "Intermediate", progress: 0, modules: 15 },
      { id: 37, title: "Penetration Testing", duration: "10 weeks", difficulty: "Advanced", progress: 0, modules: 24 },
      { id: 38, title: "Security Architecture", duration: "8 weeks", difficulty: "Advanced", progress: 0, modules: 20 }
    ]
  }
];

const difficultyColors = {
  Beginner: "bg-green-100 text-green-700",
  Intermediate: "bg-yellow-100 text-yellow-700",
  Advanced: "bg-red-100 text-red-700"
};

// Generate course modules dynamically
const generateCourseModules = (course: any) => {
  const modules = [];
  for (let i = 1; i <= course.modules; i++) {
    modules.push({
      id: i,
      title: `Module ${i}: ${getModuleTitle(course.title, i)}`,
      duration: "45 min",
      type: i % 3 === 0 ? "project" : i % 2 === 0 ? "video" : "reading",
      completed: false
    });
  }
  return modules;
};

const getModuleTitle = (courseTitle: string, moduleNum: number) => {
  const titles = [
    "Introduction and Overview",
    "Core Concepts",
    "Practical Application",
    "Advanced Techniques",
    "Hands-on Project",
    "Best Practices",
    "Real-world Examples",
    "Problem Solving",
    "Optimization Strategies",
    "Final Project"
  ];
  return titles[moduleNum % titles.length];
};

// Generate module content based on type
const getModuleContent = (module: any, courseTitle: string) => {
  const courseTopic = courseTitle.toLowerCase();
  
  if (module.type === "video") {
    const videoResources = [
      { title: "Video Tutorial", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", platform: "YouTube" },
      { title: "Interactive Lesson", url: "https://www.freecodecamp.org", platform: "freeCodeCamp" },
      { title: "Expert Walkthrough", url: "https://www.coursera.org", platform: "Coursera" }
    ];
    return {
      type: "video",
      description: `Watch comprehensive video lessons covering ${module.title.split(': ')[1]}. This module includes visual demonstrations, code examples, and expert explanations.`,
      resources: videoResources,
      exercises: [
        "Follow along with the video tutorial",
        "Complete the interactive coding challenges",
        "Review the supplementary documentation"
      ]
    };
  } else if (module.type === "project") {
    return {
      type: "project",
      description: `Build a real-world project to apply what you've learned. This hands-on module will reinforce your understanding through practical application.`,
      projectTitle: `${courseTitle} - ${module.title.split(': ')[1]}`,
      requirements: [
        "Complete all previous modules in this course",
        "Set up your development environment",
        "Review the project requirements document"
      ],
      steps: [
        "1. Clone the starter repository from GitHub",
        "2. Review the project specifications and requirements",
        "3. Implement the core functionality following best practices",
        "4. Test your implementation thoroughly",
        "5. Submit your project for review"
      ],
      resources: [
        { title: "Project Starter Code", url: "https://github.com", platform: "GitHub" },
        { title: "Project Guidelines", url: "https://docs.google.com", platform: "Docs" }
      ]
    };
  } else {
    const readingResources = [
      { title: "Official Documentation", url: "https://developer.mozilla.org", platform: "MDN" },
      { title: "In-depth Article", url: "https://medium.com", platform: "Medium" },
      { title: "Interactive Tutorial", url: "https://www.codecademy.com", platform: "Codecademy" }
    ];
    return {
      type: "reading",
      description: `Study essential concepts and theory for ${module.title.split(': ')[1]}. This module provides foundational knowledge through curated readings and documentation.`,
      topics: [
        "Fundamental concepts and terminology",
        "Key principles and best practices",
        "Common patterns and anti-patterns",
        "Real-world applications and use cases"
      ],
      resources: readingResources,
      quiz: {
        questions: 5,
        passingScore: 80,
        attempts: 3
      }
    };
  }
};

export default function LearningPaths() {
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<Set<number>>(new Set());
  const [activeCourse, setActiveCourse] = useState<any>(null);
  const [activeModule, setActiveModule] = useState<any>(null);
  const { toast } = useToast();

  // Fetch enrolled courses
  const { data: enrollments = [] } = useQuery<any[]>({
    queryKey: ['/api/course-enrollments'],
  });

  // Fetch completed modules for active course
  const { data: completedModules = [] } = useQuery<any[]>({
    queryKey: ['/api/module-completions', activeCourse?.id],
    enabled: !!activeCourse,
  });

  // Update local enrolled courses when enrollments load
  useEffect(() => {
    if (enrollments.length > 0) {
      const enrolledSet = new Set<number>(enrollments.map((e: any) => e.courseId));
      setEnrolledCourses(enrolledSet);
    }
  }, [enrollments]);

  // Enroll in course mutation
  const enrollMutation = useMutation({
    mutationFn: async (course: any) => {
      console.log('Enrolling in course:', course);
      return await apiRequest('POST', '/api/course-enrollments', {
        courseId: course.id,
        courseTitle: course.title,
        totalModules: course.modules,
      });
    },
    onSuccess: (data) => {
      console.log('Enrollment successful:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/course-enrollments'] });
      toast({
        title: "Enrolled Successfully!",
        description: "You've been enrolled in the course.",
      });
    },
    onError: (error) => {
      console.error('Enrollment error:', error);
      toast({
        title: "Enrollment Failed",
        description: "There was an error enrolling in the course. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Complete module mutation
  const completeMutation = useMutation({
    mutationFn: async ({ courseId, moduleId, moduleTitle }: any) => {
      return await apiRequest('POST', '/api/module-completions', {
        courseId,
        moduleId,
        moduleTitle,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/module-completions', activeCourse?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/course-enrollments'] });
      toast({
        title: "Module Completed!",
        description: "Great progress! Keep going!",
      });
      setActiveModule(null);
    },
  });

  const handleEnrollCourse = (course: any) => {
    enrollMutation.mutate(course);
    setSelectedCourse(null);
  };

  const handleStartCourse = (course: any) => {
    setSelectedCourse(course);
  };

  const handleContinueLearning = (course: any) => {
    setActiveCourse(course);
    setActiveModule(null);
  };

  const handleStartModule = (module: any) => {
    setActiveModule(module);
  };

  const handleCompleteModule = () => {
    if (activeModule && activeCourse) {
      completeMutation.mutate({
        courseId: activeCourse.id,
        moduleId: activeModule.id,
        moduleTitle: activeModule.title,
      });
    }
  };

  const isModuleCompleted = (moduleId: number) => {
    return completedModules.some((c: any) => c.moduleId === moduleId);
  };

  const getCourseProgress = (courseId: number) => {
    const enrollment = enrollments.find((e: any) => e.courseId === courseId);
    return enrollment?.progress || 0;
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />;
      case "project":
        return <Code className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex">
        <Sidebar />
        <div className="flex-1">
          <Header />
          <main className="flex-1 overflow-auto p-6">
            {/* Module Content View */}
            {activeModule && activeCourse ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveModule(null)}
                    data-testid="back-to-modules"
                  >
                    <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
                    Back to Modules
                  </Button>
                </div>

                <Card className="border-blue-300 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-blue-600 rounded-lg text-white">
                        {getModuleIcon(activeModule.type)}
                      </div>
                      <div>
                        <CardTitle className="text-2xl">{activeModule.title}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{activeModule.type}</Badge>
                          <Badge variant="outline">
                            <Clock className="h-3 w-3 mr-1" />
                            {activeModule.duration}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {(() => {
                      const content = getModuleContent(activeModule, activeCourse.title);
                      
                      return (
                        <div className="space-y-6">
                          <div>
                            <h3 className="text-lg font-semibold mb-3">Overview</h3>
                            <p className="text-slate-600">{content.description}</p>
                          </div>

                          {content.type === "reading" && (
                            <>
                              <div>
                                <h3 className="text-lg font-semibold mb-3">Topics Covered</h3>
                                <ul className="space-y-2">
                                  {content.topics?.map((topic: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                                      <span className="text-slate-600">{topic}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div>
                                <h3 className="text-lg font-semibold mb-3">Learning Resources</h3>
                                <div className="space-y-3">
                                  {content.resources.map((resource: any, idx: number) => (
                                    <Card key={idx} className="hover:shadow-md transition-shadow">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <BookOpen className="h-5 w-5 text-blue-600" />
                                            <div>
                                              <h4 className="font-medium">{resource.title}</h4>
                                              <p className="text-sm text-slate-500">{resource.platform}</p>
                                            </div>
                                          </div>
                                          <Button size="sm" variant="outline" asChild>
                                            <a href={resource.url} target="_blank" rel="noopener noreferrer" data-testid={`resource-${idx}`}>
                                              Open
                                              <ExternalLink className="h-3 w-3 ml-2" />
                                            </a>
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              </div>

                              <div className="bg-blue-50 p-4 rounded-lg">
                                <h3 className="text-lg font-semibold mb-2">Module Quiz</h3>
                                <p className="text-slate-600 mb-3">
                                  Test your knowledge with {content.quiz?.questions} questions. 
                                  Passing score: {content.quiz?.passingScore}%
                                </p>
                                <Button className="bg-blue-600 hover:bg-blue-700" data-testid="take-quiz">
                                  <PlayCircle className="h-4 w-4 mr-2" />
                                  Take Quiz
                                </Button>
                              </div>
                            </>
                          )}

                          {content.type === "video" && (
                            <>
                              <div>
                                <h3 className="text-lg font-semibold mb-3">Video Lessons</h3>
                                <div className="space-y-3">
                                  {content.resources.map((resource: any, idx: number) => (
                                    <Card key={idx} className="hover:shadow-md transition-shadow">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <div className="p-2 bg-red-100 rounded-lg">
                                              <Video className="h-5 w-5 text-red-600" />
                                            </div>
                                            <div>
                                              <h4 className="font-medium">{resource.title}</h4>
                                              <p className="text-sm text-slate-500">{resource.platform}</p>
                                            </div>
                                          </div>
                                          <Button size="sm" className="bg-red-600 hover:bg-red-700" asChild>
                                            <a href={resource.url} target="_blank" rel="noopener noreferrer" data-testid={`video-${idx}`}>
                                              <PlayCircle className="h-4 w-4 mr-2" />
                                              Watch
                                            </a>
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h3 className="text-lg font-semibold mb-3">Practice Exercises</h3>
                                <ul className="space-y-2">
                                  {content.exercises?.map((exercise: string, idx: number) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                                      <span className="text-slate-600">{exercise}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </>
                          )}

                          {content.type === "project" && (
                            <>
                              <div>
                                <h3 className="text-lg font-semibold mb-3">Project: {content.projectTitle}</h3>
                                <div className="bg-purple-50 p-4 rounded-lg">
                                  <h4 className="font-semibold mb-2">Requirements</h4>
                                  <ul className="space-y-1">
                                    {content.requirements?.map((req: string, idx: number) => (
                                      <li key={idx} className="text-sm text-slate-600">• {req}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <div>
                                <h3 className="text-lg font-semibold mb-3">Implementation Steps</h3>
                                <div className="space-y-2">
                                  {content.steps?.map((step: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                                      <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                                        {idx + 1}
                                      </div>
                                      <p className="text-slate-600 flex-1">{step.substring(3)}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h3 className="text-lg font-semibold mb-3">Project Resources</h3>
                                <div className="space-y-3">
                                  {content.resources.map((resource: any, idx: number) => (
                                    <Card key={idx} className="hover:shadow-md transition-shadow">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <Download className="h-5 w-5 text-purple-600" />
                                            <div>
                                              <h4 className="font-medium">{resource.title}</h4>
                                              <p className="text-sm text-slate-500">{resource.platform}</p>
                                            </div>
                                          </div>
                                          <Button size="sm" variant="outline" asChild>
                                            <a href={resource.url} target="_blank" rel="noopener noreferrer" data-testid={`project-resource-${idx}`}>
                                              Access
                                              <ExternalLink className="h-3 w-3 ml-2" />
                                            </a>
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              </div>

                              <Button className="w-full bg-purple-600 hover:bg-purple-700" size="lg" data-testid="submit-project">
                                <Code className="h-4 w-4 mr-2" />
                                Submit Project
                              </Button>
                            </>
                          )}

                          <div className="flex gap-3 pt-4">
                            <Button variant="outline" className="flex-1" onClick={() => setActiveModule(null)}>
                              Back to Modules
                            </Button>
                            <Button 
                              className="flex-1 bg-green-600 hover:bg-green-700" 
                              onClick={handleCompleteModule}
                              disabled={completeMutation.isPending || isModuleCompleted(activeModule.id)}
                              data-testid="mark-complete"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              {isModuleCompleted(activeModule.id) ? 'Completed' : 'Mark as Complete'}
                            </Button>
                          </div>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              </div>
            ) : activeCourse ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveCourse(null)}
                    data-testid="back-to-courses"
                  >
                    <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
                    Back to Courses
                  </Button>
                </div>

                <Card className="border-blue-300 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div>
                      <CardTitle className="text-3xl mb-3">{activeCourse.title}</CardTitle>
                      <div className="flex items-center gap-3 flex-wrap">
                        <Badge className={difficultyColors[activeCourse.difficulty as keyof typeof difficultyColors]}>
                          {activeCourse.difficulty}
                        </Badge>
                        <Badge variant="outline">
                          <Clock className="h-3 w-3 mr-1" />
                          {activeCourse.duration}
                        </Badge>
                        <Badge variant="outline">
                          <BookOpen className="h-3 w-3 mr-1" />
                          {activeCourse.modules} modules
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="mb-6">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-medium">Course Progress</span>
                        <span className="text-slate-600">{Math.round(getCourseProgress(activeCourse.id))}% Complete</span>
                      </div>
                      <Progress value={getCourseProgress(activeCourse.id)} className="h-2" />
                    </div>

                    <h3 className="text-xl font-semibold mb-4">Course Modules</h3>
                    
                    <div className="space-y-3">
                      {generateCourseModules(activeCourse).map((module) => {
                        const completed = isModuleCompleted(module.id);
                        return (
                          <Card 
                            key={module.id} 
                            className={`hover:shadow-md transition-shadow cursor-pointer ${completed ? 'border-green-300 bg-green-50' : 'border-slate-200'}`}
                            data-testid={`module-${module.id}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 flex-1">
                                  <div className={`p-2 rounded-lg ${completed ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {completed ? <CheckCircle className="h-4 w-4" /> : getModuleIcon(module.type)}
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-medium text-slate-900">{module.title}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                      <span className="text-xs text-slate-500">
                                        <Clock className="h-3 w-3 inline mr-1" />
                                        {module.duration}
                                      </span>
                                      <span className="text-xs text-slate-500 capitalize">
                                        {module.type}
                                      </span>
                                      {completed && (
                                        <Badge className="bg-green-100 text-green-700 text-xs">
                                          Completed
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <Button 
                                  size="sm" 
                                  className="ml-4"
                                  variant={completed ? "outline" : "default"}
                                  onClick={() => handleStartModule(module)}
                                  data-testid={`start-module-${module.id}`}
                                >
                                  <PlayCircle className="h-4 w-4 mr-2" />
                                  {completed ? 'Review' : 'Start'}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">Learning Paths</h1>
                  <p className="text-slate-600">
                    Explore structured learning journeys organized by topics with {learningTopics.reduce((acc, topic) => acc + topic.totalCourses, 0)} courses
                  </p>
                </div>

                {/* Course Detail Modal */}
                {selectedCourse && (
                  <Card className="mb-6 border-blue-300 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-2xl mb-2">{selectedCourse.title}</CardTitle>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={difficultyColors[selectedCourse.difficulty as keyof typeof difficultyColors]}>
                              {selectedCourse.difficulty}
                            </Badge>
                            <Badge variant="outline">
                              <Clock className="h-3 w-3 mr-1" />
                              {selectedCourse.duration}
                            </Badge>
                            <Badge variant="outline">
                              <BookOpen className="h-3 w-3 mr-1" />
                              {selectedCourse.modules} modules
                            </Badge>
                          </div>
                        </div>
                        <Button variant="ghost" onClick={() => setSelectedCourse(null)}>
                          ✕
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold mb-2">What you'll learn:</h3>
                          <ul className="space-y-2">
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                              <span className="text-slate-600">Core concepts and fundamentals</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                              <span className="text-slate-600">Practical hands-on projects</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                              <span className="text-slate-600">Industry best practices</span>
                            </li>
                            <li className="flex items-start gap-2">
                              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                              <span className="text-slate-600">Real-world applications</span>
                            </li>
                          </ul>
                        </div>
                        
                        <div className="pt-4 flex gap-3">
                          <Button 
                            className="flex-1 bg-blue-600 hover:bg-blue-700"
                            onClick={() => handleEnrollCourse(selectedCourse)}
                            disabled={enrollMutation.isPending}
                            data-testid={`enroll-course-${selectedCourse.id}`}
                          >
                            <Trophy className="h-4 w-4 mr-2" />
                            {enrollMutation.isPending ? 'Enrolling...' : 'Enroll Now'}
                          </Button>
                          <Button variant="outline" onClick={() => setSelectedCourse(null)}>
                            Close
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Learning Topics Accordion */}
                <Accordion type="multiple" className="space-y-4">
                  {learningTopics.map((topic) => (
                    <AccordionItem 
                      key={topic.id} 
                      value={topic.id}
                      className="border rounded-lg bg-white shadow-sm"
                    >
                      <AccordionTrigger className="px-6 hover:no-underline">
                        <div className="flex items-center justify-between w-full pr-4">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 ${topic.color} rounded-lg flex items-center justify-center text-2xl`}>
                              {topic.icon}
                            </div>
                            <div className="text-left">
                              <h3 className="text-xl font-semibold text-slate-900">{topic.title}</h3>
                              <p className="text-sm text-slate-600">{topic.description}</p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="ml-4">
                            {topic.totalCourses} courses
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          {topic.courses.map((course) => {
                            const isEnrolled = enrolledCourses.has(course.id);
                            return (
                              <Card 
                                key={course.id} 
                                className={`hover:shadow-md transition-shadow cursor-pointer ${
                                  isEnrolled ? 'border-green-300 bg-green-50' : ''
                                }`}
                                onClick={() => !isEnrolled && handleStartCourse(course)}
                                data-testid={`course-card-${course.id}`}
                              >
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                      <h4 className="font-semibold text-slate-900 mb-2">
                                        {course.title}
                                      </h4>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <Badge className={`text-xs ${difficultyColors[course.difficulty as keyof typeof difficultyColors]}`}>
                                          {course.difficulty}
                                        </Badge>
                                        <span className="text-xs text-slate-500">
                                          <Clock className="h-3 w-3 inline mr-1" />
                                          {course.duration}
                                        </span>
                                        <span className="text-xs text-slate-500">
                                          <BookOpen className="h-3 w-3 inline mr-1" />
                                          {course.modules} modules
                                        </span>
                                      </div>
                                    </div>
                                    {isEnrolled && (
                                      <CheckCircle className="h-5 w-5 text-green-600" />
                                    )}
                                  </div>
                                  
                                  {isEnrolled && (
                                    <div className="space-y-2">
                                      <div className="flex justify-between text-xs text-slate-600">
                                        <span>Progress</span>
                                        <span>{Math.round(getCourseProgress(course.id))}%</span>
                                      </div>
                                      <Progress value={getCourseProgress(course.id)} className="h-1" />
                                      <Button 
                                        size="sm" 
                                        className="w-full mt-2" 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleContinueLearning(course);
                                        }}
                                        data-testid={`continue-course-${course.id}`}
                                      >
                                        Continue Learning
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                      </Button>
                                    </div>
                                  )}
                                  
                                  {!isEnrolled && (
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="w-full mt-2"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStartCourse(course);
                                      }}
                                      data-testid={`view-course-${course.id}`}
                                    >
                                      View Course
                                      <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                  )}
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                {/* Enrolled Courses Summary */}
                {enrolledCourses.size > 0 && (
                  <Card className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-green-600" />
                        Your Enrolled Courses
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-600">
                        You've enrolled in <strong>{enrolledCourses.size}</strong> course{enrolledCourses.size !== 1 ? 's' : ''}. 
                        Keep learning to unlock achievements and level up!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}