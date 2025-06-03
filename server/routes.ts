import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCourseSchema, insertLearningPathSchema, insertSkillAssessmentSchema, insertChatMessageSchema, insertActivitySchema } from "@shared/schema";
import { analyzeDataWithAI } from "./openai";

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
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_created',
        description: `Created new course: ${course.title}`,
        metadata: { courseId: course.id },
      });
      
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
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'learning_path_created',
        description: `Created new learning path: ${learningPath.title}`,
        metadata: { learningPathId: learningPath.id },
      });
      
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
      
      // Log activity
      await storage.createActivity({
        userId,
        type: 'skill_assessed',
        description: `Assessed skill: ${assessment.skillName}`,
        metadata: { assessmentId: assessment.id },
      });
      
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
          title: "Introduction to JavaScript",
          description: "Learn the fundamentals of JavaScript programming, from variables to functions and beyond.",
          category: "Programming",
          difficulty: "Beginner",
          estimatedDuration: "8 weeks",
          completionRate: 0.65,
          skills: ["JavaScript", "Programming Basics", "Web Development"]
        },
        {
          userId,
          title: "React Development Masterclass",
          description: "Master React.js and build modern web applications with confidence.",
          category: "Frontend",
          difficulty: "Intermediate",
          estimatedDuration: "12 weeks",
          completionRate: 0.30,
          skills: ["React", "JavaScript", "Component Architecture"]
        },
        {
          userId,
          title: "Data Structures and Algorithms",
          description: "Essential computer science concepts for technical interviews and problem solving.",
          category: "Computer Science",
          difficulty: "Advanced",
          estimatedDuration: "16 weeks",
          completionRate: 0.15,
          skills: ["Algorithms", "Data Structures", "Problem Solving"]
        }
      ];

      // Create sample learning paths
      const sampleLearningPaths = [
        {
          userId,
          title: "Full-Stack Developer Path",
          description: "Complete journey from frontend to backend development",
          difficulty: "Intermediate",
          estimatedDuration: "6 months",
          progress: 0.45,
          skills: ["JavaScript", "React", "Node.js", "Database Design"]
        },
        {
          userId,
          title: "Data Science Fundamentals",
          description: "Learn data analysis, visualization, and machine learning basics",
          difficulty: "Beginner",
          estimatedDuration: "4 months",
          progress: 0.20,
          skills: ["Python", "Statistics", "Data Analysis", "Machine Learning"]
        }
      ];

      // Create sample skill assessments
      const sampleAssessments = [
        {
          userId,
          skillName: "JavaScript",
          currentLevel: 7,
          targetLevel: 10,
          lastAssessed: new Date(),
          category: "Programming"
        },
        {
          userId,
          skillName: "React",
          currentLevel: 5,
          targetLevel: 9,
          lastAssessed: new Date(),
          category: "Frontend"
        },
        {
          userId,
          skillName: "Problem Solving",
          currentLevel: 6,
          targetLevel: 8,
          lastAssessed: new Date(),
          category: "Technical"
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

      // Log activity
      await storage.createActivity({
        userId,
        type: 'course_started',
        description: 'Started Introduction to JavaScript course',
        metadata: { courseTitle: 'Introduction to JavaScript' }
      });

      await storage.createActivity({
        userId,
        type: 'skill_assessment',
        description: 'Completed JavaScript skill assessment',
        metadata: { skillName: 'JavaScript', level: 7 }
      });

      res.json({ message: "Sample data initialized successfully" });
    } catch (error) {
      console.error("Error initializing sample data:", error);
      res.status(500).json({ message: "Failed to initialize sample data" });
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
