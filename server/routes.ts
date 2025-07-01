import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCourseSchema, insertLearningPathSchema, insertSkillAssessmentSchema, insertChatMessageSchema, insertActivitySchema, insertUserProfileSchema, insertAchievementSchema, insertStudyBuddyChatSchema } from "@shared/schema";
import { analyzeDataWithAI } from "./openai";

// Helper functions for diagnostic quiz
async function createSampleQuestions(subject: string) {
  const sampleQuestions = {
    programming: [
      {
        id: 1,
        subject: "programming",
        skillArea: "python_basics",
        question: "What is the correct way to define a function in Python?",
        options: ["function myFunc():", "def myFunc():", "def myFunc[]:", "function myFunc[]"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Functions in Python are defined using the 'def' keyword followed by the function name and parentheses."
      },
      {
        id: 2,
        subject: "programming",
        skillArea: "javascript_basics",
        question: "Which of the following is used to declare a variable in JavaScript?",
        options: ["var", "let", "const", "All of the above"],
        correctAnswer: 3,
        difficulty: "beginner",
        explanation: "JavaScript has three ways to declare variables: var, let, and const, each with different scoping rules."
      },
      {
        id: 3,
        subject: "programming",
        skillArea: "data_structures",
        question: "What is the time complexity of accessing an element in an array by index?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
        correctAnswer: 0,
        difficulty: "intermediate",
        explanation: "Array access by index is O(1) constant time because arrays provide direct memory access."
      }
    ],
    data_science: [
      {
        id: 4,
        subject: "data_science",
        skillArea: "statistics",
        question: "What does a p-value represent in statistical testing?",
        options: ["The probability the null hypothesis is true", "The probability of observing results as extreme as those observed", "The confidence level", "The effect size"],
        correctAnswer: 1,
        difficulty: "intermediate",
        explanation: "A p-value represents the probability of observing results as extreme as those observed, assuming the null hypothesis is true."
      },
      {
        id: 5,
        subject: "data_science",
        skillArea: "machine_learning",
        question: "Which algorithm is best suited for linear regression problems?",
        options: ["Decision Trees", "Linear Regression", "K-Means Clustering", "Neural Networks"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Linear Regression is specifically designed for predicting continuous target variables with linear relationships."
      }
    ],
    cybersecurity: [
      {
        id: 6,
        subject: "cybersecurity",
        skillArea: "network_security",
        question: "What is the primary purpose of a firewall?",
        options: ["Data encryption", "Network traffic filtering", "Password management", "Data backup"],
        correctAnswer: 1,
        difficulty: "beginner",
        explanation: "Firewalls primarily filter network traffic based on predetermined security rules to protect networks."
      }
    ],
    cloud_computing: [
      {
        id: 7,
        subject: "cloud_computing",
        skillArea: "aws_basics",
        question: "What does EC2 stand for in AWS?",
        options: ["Elastic Compute Cloud", "Enhanced Cloud Computing", "Elastic Container Cloud", "Enhanced Compute Center"],
        correctAnswer: 0,
        difficulty: "beginner",
        explanation: "EC2 stands for Elastic Compute Cloud, which provides scalable virtual servers in the cloud."
      }
    ]
  };

  return (sampleQuestions as any)[subject] || [];
}

async function analyzeQuizResults(subject: string, questions: any[], answers: any[]) {
  let correctAnswers = 0;
  const skillScores: Record<string, { correct: number; total: number }> = {};
  
  answers.forEach((answer) => {
    const question = questions.find(q => q.id === answer.questionId);
    if (question) {
      const skillArea = question.skillArea;
      if (!skillScores[skillArea]) {
        skillScores[skillArea] = { correct: 0, total: 0 };
      }
      skillScores[skillArea].total++;
      
      if (answer.answerIndex === question.correctAnswer) {
        correctAnswers++;
        skillScores[skillArea].correct++;
      }
    }
  });
  
  const overallScore = Math.round((correctAnswers / questions.length) * 100);
  
  // Calculate skill levels (0-10 scale)
  const skillLevels: Record<string, number> = {};
  Object.entries(skillScores).forEach(([skill, scores]) => {
    skillLevels[skill] = Math.round((scores.correct / scores.total) * 10);
  });
  
  // Determine weak and strong areas
  const weakAreas = Object.entries(skillLevels)
    .filter(([_, level]) => level < 6)
    .map(([skill, _]) => skill);
  
  const strongAreas = Object.entries(skillLevels)
    .filter(([_, level]) => level >= 8)
    .map(([skill, _]) => skill);
  
  // Generate AI recommendations
  const aiRecommendations = {
    suggestedCourses: generateCourseRecommendations(subject, weakAreas, overallScore),
    focusAreas: weakAreas.slice(0, 3),
    difficulty: overallScore >= 80 ? "Advanced" : overallScore >= 60 ? "Intermediate" : "Beginner",
    estimatedLearningPath: generateLearningPath(subject, overallScore, weakAreas)
  };
  
  return {
    correctAnswers,
    overallScore,
    skillLevels,
    weakAreas,
    strongAreas,
    aiRecommendations
  };
}

function generateCourseRecommendations(subject: string, weakAreas: string[], score: number) {
  const courseMap: Record<string, string[]> = {
    programming: [
      "Python Fundamentals",
      "JavaScript Essentials", 
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Web Development Bootcamp"
    ],
    data_science: [
      "Statistics for Data Science",
      "Machine Learning Fundamentals",
      "Python for Data Analysis",
      "Deep Learning Concepts",
      "Data Visualization"
    ],
    cybersecurity: [
      "Network Security Basics",
      "Ethical Hacking",
      "Security Risk Management",
      "Cryptography Fundamentals",
      "Incident Response"
    ],
    cloud_computing: [
      "AWS Cloud Practitioner",
      "Azure Fundamentals",
      "DevOps Essentials",
      "Container Technologies",
      "Infrastructure as Code"
    ]
  };
  
  return courseMap[subject]?.slice(0, 3) || [];
}

function generateLearningPath(subject: string, score: number, weakAreas: string[]) {
  if (score < 50) {
    return `Start with foundational concepts in ${subject}. Focus on basic principles and hands-on practice.`;
  } else if (score < 75) {
    return `Build on your existing knowledge by diving deeper into ${weakAreas.join(', ')}. Practice with real-world projects.`;
  } else {
    return `You have strong fundamentals! Focus on advanced topics and specialized areas to become an expert in ${subject}.`;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Courses endpoints
  app.get('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courses = await storage.getCourses(userId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseData = insertCourseSchema.parse({
        ...req.body,
        userId,
      });
      
      const course = await storage.createCourse(courseData);
      
      // Award XP for course creation
      await storage.updateUserXP(userId, 25);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_created',
        description: `Created new course: ${course.title}`,
        metadata: { courseId: course.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.put('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = parseInt(req.params.id);
      
      // Verify ownership
      const existingCourse = await storage.getCourse(courseId);
      if (!existingCourse || existingCourse.userId !== userId) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const updateData = insertCourseSchema.partial().parse(req.body);
      const course = await storage.updateCourse(courseId, updateData);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_updated',
        description: `Updated course: ${course.title}`,
        metadata: { courseId: course.id },
      });
      
      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  app.delete('/api/courses/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = parseInt(req.params.id);
      
      // Verify ownership
      const existingCourse = await storage.getCourse(courseId);
      if (!existingCourse || existingCourse.userId !== userId) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      await storage.deleteCourse(courseId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_deleted',
        description: `Deleted course: ${existingCourse.title}`,
        metadata: { courseId },
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(500).json({ message: "Failed to delete course" });
    }
  });

  // Learning paths endpoints
  app.get('/api/learning-paths', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const learningPaths = await storage.getLearningPaths(userId);
      res.json(learningPaths);
    } catch (error) {
      console.error("Error fetching learning paths:", error);
      res.status(500).json({ message: "Failed to fetch learning paths" });
    }
  });

  app.post('/api/learning-paths', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const learningPathData = insertLearningPathSchema.parse({
        ...req.body,
        userId,
      });
      
      const learningPath = await storage.createLearningPath(learningPathData);
      
      // Award XP for learning path creation
      await storage.updateUserXP(userId, 30);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'learning_path_created',
        description: `Created new learning path: ${learningPath.title}`,
        metadata: { learningPathId: learningPath.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(learningPath);
    } catch (error) {
      console.error("Error creating learning path:", error);
      res.status(500).json({ message: "Failed to create learning path" });
    }
  });

  // Skill assessment endpoints
  app.get('/api/skill-assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessments = await storage.getSkillAssessments(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching skill assessments:", error);
      res.status(500).json({ message: "Failed to fetch skill assessments" });
    }
  });

  app.post('/api/skill-assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessmentData = insertSkillAssessmentSchema.parse({
        ...req.body,
        userId,
      });
      
      const assessment = await storage.createSkillAssessment(assessmentData);
      
      // Award XP for skill assessment
      await storage.updateUserXP(userId, 20);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'skill_assessed',
        description: `Assessed skill: ${assessment.skillName}`,
        metadata: { assessmentId: assessment.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(assessment);
    } catch (error) {
      console.error("Error creating skill assessment:", error);
      res.status(500).json({ message: "Failed to create skill assessment" });
    }
  });

  // Initialize sample data endpoint
  app.post('/api/initialize-sample-data', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has data
      const existingCourses = await storage.getCourses(userId);
      if (existingCourses.length > 0) {
        return res.json({ message: "Sample data already exists" });
      }

      // Create sample courses
      const sampleCourses = [
        {
          userId,
          title: "Python for Beginners",
          description: "Master Python programming from basics to advanced concepts. Perfect for beginners starting their coding journey.",
          category: "Programming",
          difficulty: "Beginner",
          estimatedDuration: "10 weeks",
          completionRate: 0.75,
          skills: ["Python", "Programming Fundamentals", "Data Types", "Control Structures"]
        },
        {
          userId,
          title: "Java Programming Essentials",
          description: "Learn Java programming language, object-oriented programming, and enterprise application development.",
          category: "Programming",
          difficulty: "Intermediate",
          estimatedDuration: "12 weeks",
          completionRate: 0.45,
          skills: ["Java", "OOP", "Spring Framework", "Enterprise Development"]
        },
        {
          userId,
          title: "Artificial Intelligence Fundamentals",
          description: "Explore AI concepts, machine learning algorithms, and practical applications in modern technology.",
          category: "Artificial Intelligence",
          difficulty: "Intermediate",
          estimatedDuration: "14 weeks",
          completionRate: 0.30,
          skills: ["Machine Learning", "Neural Networks", "Deep Learning", "AI Ethics"]
        },
        {
          userId,
          title: "Cloud Computing with AWS",
          description: "Master Amazon Web Services, cloud architecture, and DevOps practices for scalable applications.",
          category: "Cloud Computing",
          difficulty: "Intermediate",
          estimatedDuration: "16 weeks",
          completionRate: 0.20,
          skills: ["AWS", "Cloud Architecture", "DevOps", "Serverless Computing"]
        },
        {
          userId,
          title: "Cybersecurity Fundamentals",
          description: "Learn security principles, threat detection, and protective measures for IT infrastructure.",
          category: "Cybersecurity",
          difficulty: "Beginner",
          estimatedDuration: "8 weeks",
          completionRate: 0.60,
          skills: ["Network Security", "Ethical Hacking", "Risk Assessment", "Security Protocols"]
        },
        {
          userId,
          title: "Database Design and SQL",
          description: "Master database concepts, SQL queries, and database administration for enterprise systems.",
          category: "Database",
          difficulty: "Beginner",
          estimatedDuration: "6 weeks",
          completionRate: 0.85,
          skills: ["SQL", "Database Design", "MySQL", "Data Modeling"]
        }
      ];

      // Create sample learning paths
      const sampleLearningPaths = [
        {
          userId,
          title: "Software Developer Career Path",
          description: "Complete journey from programming fundamentals to enterprise development",
          difficulty: "Beginner to Advanced",
          estimatedDuration: "8 months",
          progress: 0.35,
          skills: ["Python", "Java", "Database Design", "Software Architecture"]
        },
        {
          userId,
          title: "AI & Machine Learning Specialist",
          description: "Master artificial intelligence, machine learning, and data science concepts",
          difficulty: "Intermediate",
          estimatedDuration: "6 months",
          progress: 0.25,
          skills: ["Python", "Machine Learning", "Deep Learning", "Data Analysis"]
        },
        {
          userId,
          title: "Cloud & DevOps Engineer",
          description: "Learn cloud computing, infrastructure automation, and DevOps practices",
          difficulty: "Intermediate",
          estimatedDuration: "5 months",
          progress: 0.15,
          skills: ["AWS", "DevOps", "Cloud Architecture", "Automation"]
        }
      ];

      // Create sample skill assessments
      const sampleAssessments = [
        {
          userId,
          skillName: "Python Programming",
          currentLevel: 8,
          targetLevel: 10,
          lastAssessed: new Date(),
          category: "Programming"
        },
        {
          userId,
          skillName: "Java Development",
          currentLevel: 6,
          targetLevel: 9,
          lastAssessed: new Date(),
          category: "Programming"
        },
        {
          userId,
          skillName: "Machine Learning",
          currentLevel: 4,
          targetLevel: 8,
          lastAssessed: new Date(),
          category: "Artificial Intelligence"
        },
        {
          userId,
          skillName: "Cloud Computing",
          currentLevel: 3,
          targetLevel: 7,
          lastAssessed: new Date(),
          category: "Cloud Technology"
        },
        {
          userId,
          skillName: "Cybersecurity",
          currentLevel: 5,
          targetLevel: 8,
          lastAssessed: new Date(),
          category: "Security"
        }
      ];

      // Insert data
      for (const course of sampleCourses) {
        await storage.createCourse(course);
      }

      for (const path of sampleLearningPaths) {
        await storage.createLearningPath(path);
      }

      for (const assessment of sampleAssessments) {
        await storage.createSkillAssessment(assessment);
      }

      // Initialize user profile with starting XP and level
      await storage.createOrUpdateUserProfile({
        userId,
        totalXP: 150,
        level: 2,
        streakDays: 3,
        lastActivityDate: new Date(),
      });

      // Award initial achievements
      await storage.createAchievement({
        userId,
        badgeType: 'first_course',
        title: 'Getting Started',
        description: 'Enrolled in your first course',
        iconName: 'BookOpen',
        xpAwarded: 50,
      });

      await storage.createAchievement({
        userId,
        badgeType: 'early_adopter',
        title: 'Early Adopter',
        description: 'One of the first to explore the platform',
        iconName: 'Star',
        xpAwarded: 100,
      });

      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_started',
        description: 'Started Python for Beginners course',
        metadata: { courseTitle: 'Python for Beginners' }
      });

      await storage.createActivity({
        userId,
        type: 'skill_assessment',
        description: 'Completed Python Programming skill assessment',
        metadata: { skillName: 'Python Programming', level: 8 }
      });

      await storage.createActivity({
        userId,
        type: 'learning_path_enrolled',
        description: 'Enrolled in Software Developer Career Path',
        metadata: { pathTitle: 'Software Developer Career Path' }
      });

      res.json({ message: "Sample data initialized successfully" });
    } catch (error) {
      console.error("Error initializing sample data:", error);
      res.status(500).json({ message: "Failed to initialize sample data" });
    }
  });

  // Gamification endpoints
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getUserProfile(userId);
      
      if (!profile) {
        // Create default profile
        const newProfile = await storage.createOrUpdateUserProfile({
          userId,
          totalXP: 0,
          level: 1,
          streakDays: 0,
        });
        return res.json(newProfile);
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.post('/api/achievements/check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const newAchievements = await storage.checkAndAwardAchievements(userId);
      res.json(newAchievements);
    } catch (error) {
      console.error("Error checking achievements:", error);
      res.status(500).json({ message: "Failed to check achievements" });
    }
  });

  // Study groups endpoints
  app.get('/api/study-groups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // For now return sample data since we don't have study groups in storage
      const studyGroups = [
        {
          id: 1,
          name: "JavaScript Fundamentals",
          description: "Learn JavaScript basics together with fellow beginners",
          members: 12,
          category: "Programming",
          nextSession: "2024-06-04T18:00:00Z",
          isJoined: true,
          level: "Beginner",
          userId
        },
        {
          id: 2,
          name: "Data Science Study Circle", 
          description: "Explore data analysis and machine learning concepts",
          members: 8,
          category: "Data Science",
          nextSession: "2024-06-05T19:30:00Z",
          isJoined: false,
          level: "Intermediate",
          userId
        }
      ];
      res.json(studyGroups);
    } catch (error) {
      console.error("Error fetching study groups:", error);
      res.status(500).json({ message: "Failed to fetch study groups" });
    }
  });

  app.post('/api/study-groups', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const groupData = {
        ...req.body,
        userId,
        id: Math.floor(Math.random() * 1000),
        members: 1,
        isJoined: true,
        nextSession: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
      
      // Award XP for study group creation
      await storage.updateUserXP(userId, 15);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'study_group_created',
        description: `Created study group: ${groupData.name}`,
        metadata: { groupId: groupData.id },
      });
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(groupData);
    } catch (error) {
      console.error("Error creating study group:", error);
      res.status(500).json({ message: "Failed to create study group" });
    }
  });

  // Diagnostic quiz endpoints
  app.get('/api/diagnostic/questions/:subject', isAuthenticated, async (req: any, res) => {
    try {
      const { subject } = req.params;
      const questions = await storage.getQuizQuestions(subject, 15);
      
      if (questions.length === 0) {
        // Create sample questions if none exist
        const sampleQuestions = createSampleQuestions(subject);
        res.json(sampleQuestions);
      } else {
        res.json(questions);
      }
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/diagnostic/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { subject, answers } = req.body;
      
      // Get questions to validate answers
      const questions = await storage.getQuizQuestions(subject, 20);
      
      // Calculate quiz results
      const results = await analyzeQuizResults(subject, questions, answers);
      
      // Save diagnostic quiz result
      const diagnosticQuiz = await storage.createDiagnosticQuiz({
        userId,
        subject,
        totalQuestions: questions.length,
        correctAnswers: results.correctAnswers,
        skillLevels: results.skillLevels,
        weakAreas: results.weakAreas,
        strongAreas: results.strongAreas,
        overallScore: results.overallScore,
        aiRecommendations: results.aiRecommendations,
      });
      
      // Update learner profile
      await storage.createOrUpdateLearnerProfile({
        userId,
        currentLevel: results.aiRecommendations.difficulty.toLowerCase(),
        skillMap: results.skillLevels,
        lastDiagnosticDate: new Date(),
      });
      
      // Award XP for completing diagnostic
      await storage.updateUserXP(userId, 50);
      await storage.updateUserStreak(userId);
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'diagnostic_completed',
        description: `Completed ${subject} diagnostic assessment with ${results.overallScore}% score`,
        metadata: { subject, score: results.overallScore },
      });
      
      // Check for achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(results);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(500).json({ message: "Failed to submit quiz" });
    }
  });

  app.get('/api/diagnostic/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quizzes = await storage.getDiagnosticQuizzes(userId);
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching diagnostic history:", error);
      res.status(500).json({ message: "Failed to fetch diagnostic history" });
    }
  });

  // Study buddy endpoints
  app.get('/api/study-buddy/chats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chats = await storage.getStudyBuddyChats(userId, 20);
      res.json(chats.reverse());
    } catch (error) {
      console.error("Error fetching study buddy chats:", error);
      res.status(500).json({ message: "Failed to fetch study buddy chats" });
    }
  });

  app.post('/api/study-buddy/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, chatType = 'general' } = req.body;
      
      // Generate AI response for study buddy
      let aiResponse = "Thanks for reaching out! I'm here to help with your learning journey.";
      
      try {
        const userCourses = await storage.getCourses(userId);
        const userPaths = await storage.getLearningPaths(userId);
        const userAssessments = await storage.getSkillAssessments(userId);
        const stats = await storage.getDashboardStats(userId);
        
        aiResponse = await analyzeDataWithAI(
          `You are a friendly AI study buddy. User message: "${message}". Provide helpful learning advice in under 150 words.`,
          {
            courses: userCourses,
            learningPaths: userPaths,
            skillAssessments: userAssessments,
            stats: stats
          }
        );
      } catch (error) {
        console.error("AI response generation failed, using fallback:", error);
        // Provide contextual fallback responses
        if (message.toLowerCase().includes('motivat')) {
          aiResponse = "You're doing great! Remember that consistent daily learning, even for just 15-20 minutes, builds lasting knowledge. Set small, achievable goals and celebrate your progress along the way.";
        } else if (message.toLowerCase().includes('study') || message.toLowerCase().includes('learn')) {
          aiResponse = "Here are some effective study strategies: break complex topics into smaller chunks, use active recall by testing yourself, and try the Pomodoro technique (25min focused study + 5min break). What specific topic are you working on?";
        } else if (message.toLowerCase().includes('help')) {
          aiResponse = "I'm here to support your learning! I can help with study strategies, motivation, time management, and learning techniques. What would you like to focus on today?";
        } else {
          aiResponse = "That's a great question! Effective learning comes from consistency and the right strategies. Try setting specific learning goals, using spaced repetition, and connecting new concepts to what you already know.";
        }
      }
      
      const chat = await storage.createStudyBuddyChat({
        userId,
        message,
        response: aiResponse,
        chatType,
        metadata: { timestamp: new Date().toISOString() }
      });
      
      // Award XP for study buddy interaction
      await storage.updateUserXP(userId, 5);
      await storage.updateUserStreak(userId);
      
      // Check for new achievements
      await storage.checkAndAwardAchievements(userId);
      
      res.json(chat);
    } catch (error) {
      console.error("Error creating study buddy chat:", error);
      res.status(500).json({ message: "Failed to create study buddy chat" });
    }
  });

  // Chat endpoints
  app.get('/api/chat/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getChatMessages(userId, 20);
      res.json(messages.reverse()); // Return in chronological order
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Get user's courses and learning data for context
      const courses = await storage.getCourses(userId);
      const learningPaths = await storage.getLearningPaths(userId);
      const skillAssessments = await storage.getSkillAssessments(userId);
      const stats = await storage.getDashboardStats(userId);
      
      // Generate AI response
      const aiResponse = await analyzeDataWithAI(message, { courses, learningPaths, skillAssessments, stats });
      
      // Save chat message with response
      const chatMessage = await storage.createChatMessage({
        userId,
        message,
        response: aiResponse,
        messageType: 'query',
      });
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'ai_query',
        description: 'Asked AI assistant about data',
        metadata: { messageId: chatMessage.id },
      });
      
      res.json({ message: chatMessage, response: aiResponse });
    } catch (error) {
      console.error("Error processing chat message:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Activities endpoint
  app.get('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activities = await storage.getActivities(userId, 10);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Export data endpoint
  app.post('/api/export', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { format = 'json', courseId } = req.body;
      
      let data;
      if (courseId) {
        // Verify ownership
        const course = await storage.getCourse(courseId);
        if (!course || course.userId !== userId) {
          return res.status(404).json({ message: "Course not found" });
        }
        data = { course };
      } else {
        // Export all user learning data
        const courses = await storage.getCourses(userId);
        const learningPaths = await storage.getLearningPaths(userId);
        const skillAssessments = await storage.getSkillAssessments(userId);
        data = { courses, learningPaths, skillAssessments };
      }
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'data_exported',
        description: `Exported learning data in ${format} format`,
        metadata: { format, courseId },
      });
      
      // Set appropriate headers for download
      res.setHeader('Content-Disposition', `attachment; filename="data-export-${Date.now()}.${format}"`);
      res.setHeader('Content-Type', 'application/json');
      res.json(data);
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
