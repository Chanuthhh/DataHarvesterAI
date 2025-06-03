import {
  users,
  courses,
  learningPaths,
  skillAssessments,
  chatMessages,
  activities,
  userProfiles,
  achievements,
  studyBuddyChats,
  type User,
  type UpsertUser,
  type Course,
  type InsertCourse,
  type LearningPath,
  type InsertLearningPath,
  type SkillAssessment,
  type InsertSkillAssessment,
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
  
  // Chat operations
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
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
}

export const storage = new DatabaseStorage();
