import {
  users,
  courses,
  learningPaths,
  skillAssessments,
  studyGroups,
  chatMessages,
  activities,
  userProfiles,
  achievements,
  studyBuddyChats,
  diagnosticQuizzes,
  quizQuestions,
  learnerProfiles,
  courseEnrollments,
  moduleCompletions,
  type User,
  type UpsertUser,
  type Course,
  type InsertCourse,
  type LearningPath,
  type InsertLearningPath,
  type SkillAssessment,
  type InsertSkillAssessment,
  type StudyGroup,
  type InsertStudyGroup,
  type ChatMessage,
  type InsertChatMessage,
  type Activity,
  type InsertActivity,
  type UserProfile,
  type InsertUserProfile,
  type Achievement,
  type InsertAchievement,
  type StudyBuddyChat,
  type InsertStudyBuddyChat,
  type DiagnosticQuiz,
  type InsertDiagnosticQuiz,
  type QuizQuestion,
  type InsertQuizQuestion,
  type LearnerProfile,
  type InsertLearnerProfile,
  type CourseEnrollment,
  type InsertCourseEnrollment,
  type ModuleCompletion,
  type InsertModuleCompletion,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Course operations
  getCourses(userId: string): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: number, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: number): Promise<void>;
  
  // Learning path operations
  getLearningPaths(userId: string): Promise<LearningPath[]>;
  createLearningPath(learningPath: InsertLearningPath): Promise<LearningPath>;
  updateLearningPath(id: number, learningPath: Partial<InsertLearningPath>): Promise<LearningPath>;
  
  // Skill assessment operations
  getSkillAssessments(userId: string): Promise<SkillAssessment[]>;
  createSkillAssessment(assessment: InsertSkillAssessment): Promise<SkillAssessment>;
  updateSkillAssessment(id: number, assessment: Partial<InsertSkillAssessment>): Promise<SkillAssessment>;
  
  // Study group operations
  getStudyGroups(userId: string): Promise<StudyGroup[]>;
  createStudyGroup(studyGroup: InsertStudyGroup): Promise<StudyGroup>;
  updateStudyGroup(id: number, studyGroup: Partial<InsertStudyGroup>): Promise<StudyGroup>;
  
  // Chat operations
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  
  // Diagnostic quiz operations
  getDiagnosticQuiz(userId: string): Promise<DiagnosticQuiz | undefined>;
  createDiagnosticQuiz(quiz: InsertDiagnosticQuiz): Promise<DiagnosticQuiz>;
  hasDiagnosticQuiz(userId: string): Promise<boolean>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  // Activity operations
  getActivities(userId: string, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Dashboard stats
  getDashboardStats(userId: string): Promise<{
    activeCourses: number;
    completedCourses: number;
    totalLearningHours: number;
    averageProgress: number;
  }>;
  
  // Gamification operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createOrUpdateUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserXP(userId: string, xpToAdd: number): Promise<UserProfile>;
  updateUserStreak(userId: string): Promise<UserProfile>;
  
  // Achievement operations
  getUserAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  checkAndAwardAchievements(userId: string): Promise<Achievement[]>;
  
  // Study buddy operations
  getStudyBuddyChats(userId: string, limit?: number): Promise<StudyBuddyChat[]>;
  createStudyBuddyChat(chat: InsertStudyBuddyChat): Promise<StudyBuddyChat>;
  
  // Diagnostic quiz operations
  getDiagnosticQuizzes(userId: string): Promise<DiagnosticQuiz[]>;
  createDiagnosticQuiz(quiz: InsertDiagnosticQuiz): Promise<DiagnosticQuiz>;
  getQuizQuestions(subject: string, limit?: number): Promise<QuizQuestion[]>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  
  // Learner profile operations
  getLearnerProfile(userId: string): Promise<LearnerProfile | undefined>;
  createOrUpdateLearnerProfile(profile: InsertLearnerProfile): Promise<LearnerProfile>;
  
  // Course enrollment operations
  getCourseEnrollments(userId: string): Promise<any[]>;
  getCourseEnrollment(userId: string, courseId: number): Promise<any | undefined>;
  createCourseEnrollment(enrollment: any): Promise<any>;
  updateCourseProgress(userId: string, courseId: number): Promise<void>;
  
  // Module completion operations
  getModuleCompletions(userId: string, courseId: number): Promise<any[]>;
  getModuleCompletion(userId: string, courseId: number, moduleId: number): Promise<any | undefined>;
  createModuleCompletion(completion: any): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Course operations
  async getCourses(userId: string): Promise<Course[]> {
    return await db
      .select()
      .from(courses)
      .where(eq(courses.userId, userId))
      .orderBy(desc(courses.updatedAt));
  }
  
  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db
      .select()
      .from(courses)
      .where(eq(courses.id, id));
    return course;
  }
  
  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db
      .insert(courses)
      .values(course)
      .returning();
    return newCourse;
  }
  
  async updateCourse(id: number, course: Partial<InsertCourse>): Promise<Course> {
    const [updatedCourse] = await db
      .update(courses)
      .set({ ...course, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return updatedCourse;
  }
  
  async deleteCourse(id: number): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }
  
  // Learning path operations
  async getLearningPaths(userId: string): Promise<LearningPath[]> {
    return await db
      .select()
      .from(learningPaths)
      .where(eq(learningPaths.userId, userId))
      .orderBy(desc(learningPaths.updatedAt));
  }
  
  async createLearningPath(learningPath: InsertLearningPath): Promise<LearningPath> {
    const [newLearningPath] = await db
      .insert(learningPaths)
      .values(learningPath)
      .returning();
    return newLearningPath;
  }
  
  async updateLearningPath(id: number, learningPath: Partial<InsertLearningPath>): Promise<LearningPath> {
    const [updatedLearningPath] = await db
      .update(learningPaths)
      .set({ ...learningPath, updatedAt: new Date() })
      .where(eq(learningPaths.id, id))
      .returning();
    return updatedLearningPath;
  }
  
  // Skill assessment operations
  async getSkillAssessments(userId: string): Promise<SkillAssessment[]> {
    return await db
      .select()
      .from(skillAssessments)
      .where(eq(skillAssessments.userId, userId))
      .orderBy(desc(skillAssessments.lastAssessed));
  }
  
  async createSkillAssessment(assessment: InsertSkillAssessment): Promise<SkillAssessment> {
    const [newAssessment] = await db
      .insert(skillAssessments)
      .values(assessment)
      .returning();
    return newAssessment;
  }
  
  async updateSkillAssessment(id: number, assessment: Partial<InsertSkillAssessment>): Promise<SkillAssessment> {
    const [updatedAssessment] = await db
      .update(skillAssessments)
      .set(assessment)
      .where(eq(skillAssessments.id, id))
      .returning();
    return updatedAssessment;
  }
  
  // Study group operations
  async getStudyGroups(userId: string): Promise<StudyGroup[]> {
    return await db
      .select()
      .from(studyGroups)
      .where(eq(studyGroups.userId, userId))
      .orderBy(desc(studyGroups.createdAt));
  }
  
  async createStudyGroup(studyGroup: InsertStudyGroup): Promise<StudyGroup> {
    const [newStudyGroup] = await db
      .insert(studyGroups)
      .values(studyGroup)
      .returning();
    return newStudyGroup;
  }
  
  async updateStudyGroup(id: number, studyGroup: Partial<InsertStudyGroup>): Promise<StudyGroup> {
    const [updatedStudyGroup] = await db
      .update(studyGroups)
      .set({ ...studyGroup, updatedAt: new Date() })
      .where(eq(studyGroups.id, id))
      .returning();
    return updatedStudyGroup;
  }
  
  // Chat operations
  async getChatMessages(userId: string, limit: number = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }
  
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }
  
  // Diagnostic quiz operations
  async getDiagnosticQuiz(userId: string): Promise<DiagnosticQuiz | undefined> {
    const [quiz] = await db
      .select()
      .from(diagnosticQuizzes)
      .where(eq(diagnosticQuizzes.userId, userId))
      .orderBy(desc(diagnosticQuizzes.completedAt))
      .limit(1);
    return quiz;
  }
  
  async createDiagnosticQuiz(quiz: InsertDiagnosticQuiz): Promise<DiagnosticQuiz> {
    const [newQuiz] = await db
      .insert(diagnosticQuizzes)
      .values([quiz])
      .returning();
    return newQuiz;
  }
  
  async hasDiagnosticQuiz(userId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(diagnosticQuizzes)
      .where(eq(diagnosticQuizzes.userId, userId))
      .limit(1);
    return result.length > 0;
  }
  
  // Activity operations
  async getActivities(userId: string, limit: number = 10): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.createdAt))
      .limit(limit);
  }
  
  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db
      .insert(activities)
      .values(activity)
      .returning();
    return newActivity;
  }
  
  // Dashboard stats
  async getDashboardStats(userId: string): Promise<{
    activeCourses: number;
    completedCourses: number;
    totalLearningHours: number;
    averageProgress: number;
  }> {
    const userCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.userId, userId));
    
    const activeCourses = userCourses.filter(c => c.status === 'published' && !c.isCompleted).length;
    const completedCourses = userCourses.filter(c => c.isCompleted).length;
    const totalLearningHours = userCourses.reduce((sum, c) => sum + (c.estimatedHours || 0), 0);
    const averageProgress = userCourses.length > 0 
      ? userCourses.reduce((sum, c) => sum + (c.completionRate || 0), 0) / userCourses.length
      : 0;
    
    return {
      activeCourses,
      completedCourses,
      totalLearningHours,
      averageProgress,
    };
  }

  // Gamification operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId));
    return profile;
  }

  async createOrUpdateUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const existingProfile = await this.getUserProfile(profile.userId);
    
    if (existingProfile) {
      const [updatedProfile] = await db
        .update(userProfiles)
        .set({
          ...profile,
          updatedAt: new Date(),
        })
        .where(eq(userProfiles.userId, profile.userId))
        .returning();
      return updatedProfile;
    } else {
      const [newProfile] = await db
        .insert(userProfiles)
        .values(profile)
        .returning();
      return newProfile;
    }
  }

  async updateUserXP(userId: string, xpToAdd: number): Promise<UserProfile> {
    const existingProfile = await this.getUserProfile(userId);
    const currentXP = existingProfile?.totalXP || 0;
    const newXP = currentXP + xpToAdd;
    const newLevel = Math.floor(newXP / 100) + 1; // 100 XP per level

    return await this.createOrUpdateUserProfile({
      userId,
      totalXP: newXP,
      level: newLevel,
      lastActivityDate: new Date(),
    });
  }

  async updateUserStreak(userId: string): Promise<UserProfile> {
    const existingProfile = await this.getUserProfile(userId);
    const lastActivity = existingProfile?.lastActivityDate;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let streakDays = existingProfile?.streakDays || 0;
    
    if (lastActivity) {
      const lastActivityDate = new Date(lastActivity);
      lastActivityDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        streakDays += 1; // Continue streak
      } else if (daysDiff > 1) {
        streakDays = 1; // Reset streak
      }
      // daysDiff === 0 means same day, keep current streak
    } else {
      streakDays = 1; // First activity
    }

    return await this.createOrUpdateUserProfile({
      userId,
      totalXP: existingProfile?.totalXP || 0,
      level: existingProfile?.level || 1,
      streakDays,
      lastActivityDate: new Date(),
    });
  }

  // Achievement operations
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, userId))
      .orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const [newAchievement] = await db
      .insert(achievements)
      .values(achievement)
      .returning();
    return newAchievement;
  }

  async checkAndAwardAchievements(userId: string): Promise<Achievement[]> {
    const profile = await this.getUserProfile(userId);
    const userCourses = await this.getCourses(userId);
    const existingAchievements = await this.getUserAchievements(userId);
    const existingBadgeTypes = new Set(existingAchievements.map(a => a.badgeType));
    
    const newAchievements: Achievement[] = [];

    // First Course achievement
    if (userCourses.length >= 1 && !existingBadgeTypes.has('first_course')) {
      const achievement = await this.createAchievement({
        userId,
        badgeType: 'first_course',
        title: 'Getting Started',
        description: 'Enrolled in your first course',
        iconName: 'BookOpen',
        xpAwarded: 50,
      });
      newAchievements.push(achievement);
    }

    // Streak achievements
    if ((profile?.streakDays || 0) >= 7 && !existingBadgeTypes.has('week_streak')) {
      const achievement = await this.createAchievement({
        userId,
        badgeType: 'week_streak',
        title: 'Week Warrior',
        description: 'Maintained a 7-day learning streak',
        iconName: 'Flame',
        xpAwarded: 100,
      });
      newAchievements.push(achievement);
    }

    // Level achievements
    if ((profile?.level || 0) >= 5 && !existingBadgeTypes.has('level_5')) {
      const achievement = await this.createAchievement({
        userId,
        badgeType: 'level_5',
        title: 'Rising Star',
        description: 'Reached level 5',
        iconName: 'Star',
        xpAwarded: 200,
      });
      newAchievements.push(achievement);
    }

    return newAchievements;
  }

  // Study buddy operations
  async getStudyBuddyChats(userId: string, limit: number = 20): Promise<StudyBuddyChat[]> {
    return await db
      .select()
      .from(studyBuddyChats)
      .where(eq(studyBuddyChats.userId, userId))
      .orderBy(desc(studyBuddyChats.createdAt))
      .limit(limit);
  }

  async createStudyBuddyChat(chat: InsertStudyBuddyChat): Promise<StudyBuddyChat> {
    const [newChat] = await db
      .insert(studyBuddyChats)
      .values(chat)
      .returning();
    return newChat;
  }
  
  // Diagnostic quiz operations
  async getDiagnosticQuizzes(userId: string): Promise<DiagnosticQuiz[]> {
    return await db
      .select()
      .from(diagnosticQuizzes)
      .where(eq(diagnosticQuizzes.userId, userId))
      .orderBy(desc(diagnosticQuizzes.completedAt));
  }

  async getQuizQuestions(subject: string, limit: number = 15): Promise<QuizQuestion[]> {
    return await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.subject, subject))
      .limit(limit);
  }

  async createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion> {
    const [newQuestion] = await db
      .insert(quizQuestions)
      .values([question])
      .returning();
    return newQuestion;
  }
  
  // Learner profile operations
  async getLearnerProfile(userId: string): Promise<LearnerProfile | undefined> {
    const [profile] = await db
      .select()
      .from(learnerProfiles)
      .where(eq(learnerProfiles.userId, userId));
    return profile;
  }

  async createOrUpdateLearnerProfile(profile: InsertLearnerProfile): Promise<LearnerProfile> {
    const [updatedProfile] = await db
      .insert(learnerProfiles)
      .values(profile)
      .onConflictDoUpdate({
        target: learnerProfiles.userId,
        set: {
          ...profile,
          updatedAt: new Date(),
        },
      })
      .returning();
    return updatedProfile;
  }
  
  // Course enrollment operations
  async getCourseEnrollments(userId: string): Promise<CourseEnrollment[]> {
    return await db
      .select()
      .from(courseEnrollments)
      .where(eq(courseEnrollments.userId, userId))
      .orderBy(desc(courseEnrollments.lastAccessedAt));
  }
  
  async getCourseEnrollment(userId: string, courseId: number): Promise<CourseEnrollment | undefined> {
    const [enrollment] = await db
      .select()
      .from(courseEnrollments)
      .where(
        and(
          eq(courseEnrollments.userId, userId),
          eq(courseEnrollments.courseId, courseId)
        )
      );
    return enrollment;
  }
  
  async createCourseEnrollment(enrollment: InsertCourseEnrollment): Promise<CourseEnrollment> {
    const [newEnrollment] = await db
      .insert(courseEnrollments)
      .values(enrollment)
      .returning();
    return newEnrollment;
  }
  
  async updateCourseProgress(userId: string, courseId: number): Promise<void> {
    // Get the enrollment
    const enrollment = await this.getCourseEnrollment(userId, courseId);
    if (!enrollment) return;
    
    // Count completed modules
    const completedModules = await db
      .select()
      .from(moduleCompletions)
      .where(
        and(
          eq(moduleCompletions.userId, userId),
          eq(moduleCompletions.courseId, courseId)
        )
      );
    
    const completedCount = completedModules.length;
    const progress = enrollment.totalModules > 0 
      ? (completedCount / enrollment.totalModules) * 100 
      : 0;
    
    // Update enrollment
    await db
      .update(courseEnrollments)
      .set({
        completedModules: completedCount,
        progress: progress,
        lastAccessedAt: new Date(),
      })
      .where(
        and(
          eq(courseEnrollments.userId, userId),
          eq(courseEnrollments.courseId, courseId)
        )
      );
  }
  
  // Module completion operations
  async getModuleCompletions(userId: string, courseId: number): Promise<ModuleCompletion[]> {
    return await db
      .select()
      .from(moduleCompletions)
      .where(
        and(
          eq(moduleCompletions.userId, userId),
          eq(moduleCompletions.courseId, courseId)
        )
      );
  }
  
  async getModuleCompletion(userId: string, courseId: number, moduleId: number): Promise<ModuleCompletion | undefined> {
    const [completion] = await db
      .select()
      .from(moduleCompletions)
      .where(
        and(
          eq(moduleCompletions.userId, userId),
          eq(moduleCompletions.courseId, courseId),
          eq(moduleCompletions.moduleId, moduleId)
        )
      );
    return completion;
  }
  
  async createModuleCompletion(completion: InsertModuleCompletion): Promise<ModuleCompletion> {
    const [newCompletion] = await db
      .insert(moduleCompletions)
      .values(completion)
      .returning();
    return newCompletion;
  }
}

export const storage = new DatabaseStorage();
