import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookOpen, Target, Clock, CheckCircle, ChevronRight, Trophy, Star, PlayCircle, FileText, Video, Code } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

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

export default function LearningPaths() {
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<Set<number>>(new Set());
  const [activeCourse, setActiveCourse] = useState<any>(null);

  const handleEnrollCourse = (course: any) => {
    setEnrolledCourses(prev => new Set(prev).add(course.id));
    setSelectedCourse(null);
  };

  const handleStartCourse = (course: any) => {
    setSelectedCourse(course);
  };

  const handleContinueLearning = (course: any) => {
    setActiveCourse(course);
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
            {/* Active Course Content View */}
            {activeCourse ? (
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
                        <span className="text-slate-600">{activeCourse.progress}% Complete</span>
                      </div>
                      <Progress value={activeCourse.progress} className="h-2" />
                    </div>

                    <h3 className="text-xl font-semibold mb-4">Course Modules</h3>
                    
                    <div className="space-y-3">
                      {generateCourseModules(activeCourse).map((module) => (
                        <Card 
                          key={module.id} 
                          className="hover:shadow-md transition-shadow cursor-pointer border-slate-200"
                          data-testid={`module-${module.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                  {getModuleIcon(module.type)}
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
                                  </div>
                                </div>
                              </div>
                              <Button 
                                size="sm" 
                                className="ml-4"
                                data-testid={`start-module-${module.id}`}
                              >
                                <PlayCircle className="h-4 w-4 mr-2" />
                                Start
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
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
                            data-testid={`enroll-course-${selectedCourse.id}`}
                          >
                            <Trophy className="h-4 w-4 mr-2" />
                            Enroll Now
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
                                        <span>{course.progress}%</span>
                                      </div>
                                      <Progress value={course.progress} className="h-1" />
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