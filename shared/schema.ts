import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique().notNull(),
  password: varchar("password"), // hashed password for email/password auth
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // programming, mathematics, science, etc.
  difficulty: varchar("difficulty").default("beginner"), // beginner, intermediate, advanced
  estimatedHours: integer("estimated_hours").default(0),
  skills: text("skills").array(), // skills taught in this course
  status: varchar("status").default("draft"), // draft, published, archived
  isCompleted: boolean("is_completed").default(false),
  completionRate: real("completion_rate").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const learningPaths = pgTable("learning_paths", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  targetSkills: text("target_skills").array(), // skills this path aims to develop
  difficulty: varchar("difficulty").default("beginner"),
  estimatedWeeks: integer("estimated_weeks").default(0),
  isRecommended: boolean("is_recommended").default(false), // AI recommended path
  progress: real("progress").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const skillAssessments = pgTable("skill_assessments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  skillName: varchar("skill_name").notNull(),
  currentLevel: integer("current_level").default(0), // 0-100 proficiency
  targetLevel: integer("target_level").default(100),
  lastAssessed: timestamp("last_assessed").defaultNow(),
  improvementSuggestions: text("improvement_suggestions").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  response: text("response"),
  messageType: varchar("message_type").default("query"), // query, analysis, export
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // scraper_created, data_exported, etc.
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  totalXP: integer("total_xp").default(0),
  level: integer("level").default(1),
  streakDays: integer("streak_days").default(0),
  lastActivityDate: timestamp("last_activity_date"),
  preferences: jsonb("preferences"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  badgeType: varchar("badge_type").notNull(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  iconName: varchar("icon_name").notNull(),
  xpAwarded: integer("xp_awarded").default(0),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});



export const studyGroups = pgTable("study_groups", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(),
  level: varchar("level").notNull(),
  memberCount: integer("member_count").default(1),
  maxMembers: integer("max_members").default(20),
  meetingDay: varchar("meeting_day"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const studyBuddyChats = pgTable("study_buddy_chats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  response: text("response").notNull(),
  chatType: varchar("chat_type").default("general"), // general, study_tips, motivation, quiz
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Diagnostic Quiz tables
export const diagnosticQuizzes = pgTable("diagnostic_quizzes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subject: varchar("subject").notNull(), // "programming", "data_science", "cybersecurity", etc.
  totalQuestions: integer("total_questions").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  skillLevels: jsonb("skill_levels").$type<Record<string, number>>().notNull(), // {"python": 7, "javascript": 4, "databases": 6}
  weakAreas: text("weak_areas").array().notNull(), // ["loops", "functions", "algorithms"]
  strongAreas: text("strong_areas").array().notNull(), // ["variables", "conditionals"]
  overallScore: integer("overall_score").notNull(), // 0-100
  aiRecommendations: jsonb("ai_recommendations").$type<{
    suggestedCourses: string[];
    focusAreas: string[];
    difficulty: string;
    estimatedLearningPath: string;
  }>().notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: serial("id").primaryKey(),
  subject: varchar("subject").notNull(),
  skillArea: varchar("skill_area").notNull(), // "python_basics", "data_structures", etc.
  question: text("question").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  correctAnswer: integer("correct_answer").notNull(), // index of correct option
  difficulty: varchar("difficulty").notNull(), // "beginner", "intermediate", "advanced"
  explanation: text("explanation").notNull(),
});

export const learnerProfiles = pgTable("learner_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  currentLevel: varchar("current_level").notNull().default("beginner"), // "beginner", "intermediate", "advanced"
  skillMap: jsonb("skill_map").$type<Record<string, number>>().notNull().default({}), // {"python": 7, "javascript": 4}
  learningGoals: text("learning_goals").array().notNull().default([]),
  preferredLearningStyle: varchar("preferred_learning_style"), // "visual", "hands_on", "reading", "mixed"
  weeklyGoal: integer("weekly_goal").default(5), // hours per week
  lastDiagnosticDate: timestamp("last_diagnostic_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Course enrollments table
export const courseEnrollments = pgTable("course_enrollments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull(), // reference to frontend course ID (1-38)
  courseTitle: varchar("course_title").notNull(),
  totalModules: integer("total_modules").notNull(),
  completedModules: integer("completed_modules").default(0),
  progress: real("progress").default(0), // 0-100
  enrolledAt: timestamp("enrolled_at").defaultNow(),
  lastAccessedAt: timestamp("last_accessed_at").defaultNow(),
});

// Module completions table
export const moduleCompletions = pgTable("module_completions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull(),
  moduleId: integer("module_id").notNull(),
  moduleTitle: varchar("module_title").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Module performance tracking for adaptive difficulty
export const modulePerformance = pgTable("module_performance", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull(),
  moduleId: integer("module_id").notNull(),
  timeSpentSeconds: integer("time_spent_seconds").notNull(), // time spent on module
  attempts: integer("attempts").default(1), // number of attempts
  quizScore: integer("quiz_score"), // 0-100 if module has quiz
  strugglingIndicator: boolean("struggling_indicator").default(false), // true if user is struggling
  recommendedDifficulty: varchar("recommended_difficulty"), // "easier", "same", "harder"
  createdAt: timestamp("created_at").defaultNow(),
});

// Course ratings and reviews
export const courseReviews = pgTable("course_reviews", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull(),
  courseTitle: varchar("course_title").notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  contentQuality: integer("content_quality"), // 1-5
  difficultyRating: integer("difficulty_rating"), // 1-5 (1=too easy, 5=too hard)
  wouldRecommend: boolean("would_recommend").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User feedback for platform improvement
export const platformFeedback = pgTable("platform_feedback", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  feedbackType: varchar("feedback_type").notNull(), // "bug", "feature", "improvement", "general"
  category: varchar("category"), // "ui", "content", "performance", "other"
  message: text("message").notNull(),
  rating: integer("rating"), // 1-5 overall satisfaction
  createdAt: timestamp("created_at").defaultNow(),
});

// Learning outcome metrics
export const learningOutcomes = pgTable("learning_outcomes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: integer("course_id").notNull(),
  skillImprovement: jsonb("skill_improvement").$type<Record<string, number>>(), // {"python": +15, "javascript": +20}
  preAssessmentScore: integer("pre_assessment_score"), // 0-100
  postAssessmentScore: integer("post_assessment_score"), // 0-100
  completionTime: integer("completion_time"), // days taken to complete
  retentionScore: integer("retention_score"), // 0-100, measured after time
  appliedSkills: boolean("applied_skills").default(false), // did user apply skills in project
  createdAt: timestamp("created_at").defaultNow(),
});

// User satisfaction surveys
export const satisfactionSurveys = pgTable("satisfaction_surveys", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  surveyType: varchar("survey_type").notNull(), // "onboarding", "course_completion", "quarterly"
  overallSatisfaction: integer("overall_satisfaction").notNull(), // 1-5
  easeOfUse: integer("ease_of_use"), // 1-5
  contentQuality: integer("content_quality"), // 1-5
  recommendationLikelihood: integer("recommendation_likelihood"), // 0-10 NPS score
  mostValuableFeature: varchar("most_valuable_feature"),
  leastValuableFeature: varchar("least_valuable_feature"),
  suggestions: text("suggestions"),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  courses: many(courses),
  learningPaths: many(learningPaths),
  skillAssessments: many(skillAssessments),
  chatMessages: many(chatMessages),
  activities: many(activities),
  profile: one(userProfiles),
  achievements: many(achievements),
  studyBuddyChats: many(studyBuddyChats),
  diagnosticQuizzes: many(diagnosticQuizzes),
  learnerProfile: one(learnerProfiles),
  courseEnrollments: many(courseEnrollments),
  moduleCompletions: many(moduleCompletions),
  modulePerformance: many(modulePerformance),
  courseReviews: many(courseReviews),
  platformFeedback: many(platformFeedback),
  learningOutcomes: many(learningOutcomes),
  satisfactionSurveys: many(satisfactionSurveys),
}));

export const courseEnrollmentsRelations = relations(courseEnrollments, ({ one }) => ({
  user: one(users, {
    fields: [courseEnrollments.userId],
    references: [users.id],
  }),
}));

export const moduleCompletionsRelations = relations(moduleCompletions, ({ one }) => ({
  user: one(users, {
    fields: [moduleCompletions.userId],
    references: [users.id],
  }),
}));

export const coursesRelations = relations(courses, ({ one }) => ({
  user: one(users, {
    fields: [courses.userId],
    references: [users.id],
  }),
}));

export const learningPathsRelations = relations(learningPaths, ({ one }) => ({
  user: one(users, {
    fields: [learningPaths.userId],
    references: [users.id],
  }),
}));

export const skillAssessmentsRelations = relations(skillAssessments, ({ one }) => ({
  user: one(users, {
    fields: [skillAssessments.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const studyGroupsRelations = relations(studyGroups, ({ one }) => ({
  user: one(users, {
    fields: [studyGroups.userId],
    references: [users.id],
  }),
}));

export const studyBuddyChatsRelations = relations(studyBuddyChats, ({ one }) => ({
  user: one(users, {
    fields: [studyBuddyChats.userId],
    references: [users.id],
  }),
}));

export const diagnosticQuizzesRelations = relations(diagnosticQuizzes, ({ one }) => ({
  user: one(users, {
    fields: [diagnosticQuizzes.userId],
    references: [users.id],
  }),
}));

export const learnerProfilesRelations = relations(learnerProfiles, ({ one }) => ({
  user: one(users, {
    fields: [learnerProfiles.userId],
    references: [users.id],
  }),
}));

export const modulePerformanceRelations = relations(modulePerformance, ({ one }) => ({
  user: one(users, {
    fields: [modulePerformance.userId],
    references: [users.id],
  }),
}));

export const courseReviewsRelations = relations(courseReviews, ({ one }) => ({
  user: one(users, {
    fields: [courseReviews.userId],
    references: [users.id],
  }),
}));

export const platformFeedbackRelations = relations(platformFeedback, ({ one }) => ({
  user: one(users, {
    fields: [platformFeedback.userId],
    references: [users.id],
  }),
}));

export const learningOutcomesRelations = relations(learningOutcomes, ({ one }) => ({
  user: one(users, {
    fields: [learningOutcomes.userId],
    references: [users.id],
  }),
}));

export const satisfactionSurveysRelations = relations(satisfactionSurveys, ({ one }) => ({
  user: one(users, {
    fields: [satisfactionSurveys.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLearningPathSchema = createInsertSchema(learningPaths).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSkillAssessmentSchema = createInsertSchema(skillAssessments).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export const insertStudyGroupSchema = createInsertSchema(studyGroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudyBuddyChatSchema = createInsertSchema(studyBuddyChats).omit({
  id: true,
  createdAt: true,
});

export const insertDiagnosticQuizSchema = createInsertSchema(diagnosticQuizzes).omit({
  id: true,
  completedAt: true,
});

export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({
  id: true,
});

export const insertLearnerProfileSchema = createInsertSchema(learnerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseEnrollmentSchema = createInsertSchema(courseEnrollments).omit({
  id: true,
  enrolledAt: true,
  lastAccessedAt: true,
});

export const insertModuleCompletionSchema = createInsertSchema(moduleCompletions).omit({
  id: true,
  completedAt: true,
});

export const insertModulePerformanceSchema = createInsertSchema(modulePerformance).omit({
  id: true,
  createdAt: true,
});

export const insertCourseReviewSchema = createInsertSchema(courseReviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPlatformFeedbackSchema = createInsertSchema(platformFeedback).omit({
  id: true,
  createdAt: true,
});

export const insertLearningOutcomeSchema = createInsertSchema(learningOutcomes).omit({
  id: true,
  createdAt: true,
});

export const insertSatisfactionSurveySchema = createInsertSchema(satisfactionSurveys).omit({
  id: true,
  completedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;


export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertLearningPath = z.infer<typeof insertLearningPathSchema>;
export type LearningPath = typeof learningPaths.$inferSelect;
export type InsertSkillAssessment = z.infer<typeof insertSkillAssessmentSchema>;
export type SkillAssessment = typeof skillAssessments.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertStudyGroup = z.infer<typeof insertStudyGroupSchema>;
export type StudyGroup = typeof studyGroups.$inferSelect;
export type InsertStudyBuddyChat = z.infer<typeof insertStudyBuddyChatSchema>;
export type StudyBuddyChat = typeof studyBuddyChats.$inferSelect;

export type InsertDiagnosticQuiz = z.infer<typeof insertDiagnosticQuizSchema>;
export type DiagnosticQuiz = typeof diagnosticQuizzes.$inferSelect;

export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type QuizQuestion = typeof quizQuestions.$inferSelect;

export type InsertLearnerProfile = z.infer<typeof insertLearnerProfileSchema>;
export type LearnerProfile = typeof learnerProfiles.$inferSelect;

export type InsertCourseEnrollment = z.infer<typeof insertCourseEnrollmentSchema>;
export type CourseEnrollment = typeof courseEnrollments.$inferSelect;

export type InsertModuleCompletion = z.infer<typeof insertModuleCompletionSchema>;
export type ModuleCompletion = typeof moduleCompletions.$inferSelect;

export type InsertModulePerformance = z.infer<typeof insertModulePerformanceSchema>;
export type ModulePerformance = typeof modulePerformance.$inferSelect;

export type InsertCourseReview = z.infer<typeof insertCourseReviewSchema>;
export type CourseReview = typeof courseReviews.$inferSelect;

export type InsertPlatformFeedback = z.infer<typeof insertPlatformFeedbackSchema>;
export type PlatformFeedback = typeof platformFeedback.$inferSelect;

export type InsertLearningOutcome = z.infer<typeof insertLearningOutcomeSchema>;
export type LearningOutcome = typeof learningOutcomes.$inferSelect;

export type InsertSatisfactionSurvey = z.infer<typeof insertSatisfactionSurveySchema>;
export type SatisfactionSurvey = typeof satisfactionSurveys.$inferSelect;
