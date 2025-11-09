import { describe, it, expect } from '@jest/globals';

// Data validation tests
describe('Data Validation', () => {
  describe('Email Validation', () => {
    it('should validate correct email formats', () => {
      const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(isValidEmail('nkurama365@gmail.com')).toBe(true);
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.user@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
      expect(isValidEmail('invalid@domain')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('Rating Validation', () => {
    it('should validate rating range (1-5)', () => {
      const isValidRating = (rating: number): boolean => {
        return Number.isInteger(rating) && rating >= 1 && rating <= 5;
      };

      expect(isValidRating(1)).toBe(true);
      expect(isValidRating(3)).toBe(true);
      expect(isValidRating(5)).toBe(true);
      expect(isValidRating(0)).toBe(false);
      expect(isValidRating(6)).toBe(false);
      expect(isValidRating(2.5)).toBe(false);
    });

    it('should validate NPS score (0-10)', () => {
      const isValidNPS = (score: number): boolean => {
        return Number.isInteger(score) && score >= 0 && score <= 10;
      };

      expect(isValidNPS(0)).toBe(true);
      expect(isValidNPS(5)).toBe(true);
      expect(isValidNPS(10)).toBe(true);
      expect(isValidNPS(-1)).toBe(false);
      expect(isValidNPS(11)).toBe(false);
      expect(isValidNPS(5.5)).toBe(false);
    });
  });

  describe('Course Data Validation', () => {
    it('should validate course enrollment data', () => {
      const isValidEnrollment = (data: any): boolean => {
        if (!data || typeof data !== 'object') return false;
        if (typeof data.courseId !== 'number' || data.courseId < 1) return false;
        if (typeof data.courseTitle !== 'string' || !data.courseTitle.trim()) return false;
        if (typeof data.totalModules !== 'number' || data.totalModules < 1) return false;
        return true;
      };

      const validData = {
        courseId: 1,
        courseTitle: 'Python Basics',
        totalModules: 10,
      };

      const invalidData1 = {
        courseId: 0, // invalid ID
        courseTitle: 'Python Basics',
        totalModules: 10,
      };

      const invalidData2 = {
        courseId: 1,
        courseTitle: '', // empty title
        totalModules: 10,
      };

      expect(isValidEnrollment(validData)).toBe(true);
      expect(isValidEnrollment(invalidData1)).toBe(false);
      expect(isValidEnrollment(invalidData2)).toBe(false);
    });

    it('should validate module completion data', () => {
      const isValidCompletion = (data: any): boolean => {
        if (!data || typeof data !== 'object') return false;
        if (typeof data.courseId !== 'number' || data.courseId < 1) return false;
        if (typeof data.moduleId !== 'number' || data.moduleId < 1) return false;
        if (typeof data.moduleTitle !== 'string' || !data.moduleTitle.trim()) return false;
        return true;
      };

      const validData = {
        courseId: 1,
        moduleId: 2,
        moduleTitle: 'Introduction to Variables',
      };

      expect(isValidCompletion(validData)).toBe(true);
      expect(isValidCompletion({ ...validData, courseId: 0 })).toBe(false);
      expect(isValidCompletion({ ...validData, moduleTitle: '' })).toBe(false);
    });
  });

  describe('Feedback Validation', () => {
    it('should validate platform feedback structure', () => {
      const isValidFeedback = (data: any): boolean => {
        if (!data || typeof data !== 'object') return false;
        if (!['bug', 'feature', 'improvement', 'general'].includes(data.feedbackType)) return false;
        if (typeof data.message !== 'string' || data.message.trim().length < 5) return false;
        return true;
      };

      const validFeedback = {
        feedbackType: 'bug',
        category: 'ui',
        message: 'The button is not working properly',
      };

      const invalidFeedback1 = {
        feedbackType: 'invalid', // invalid type
        message: 'Test message',
      };

      const invalidFeedback2 = {
        feedbackType: 'bug',
        message: 'Too', // too short
      };

      expect(isValidFeedback(validFeedback)).toBe(true);
      expect(isValidFeedback(invalidFeedback1)).toBe(false);
      expect(isValidFeedback(invalidFeedback2)).toBe(false);
    });
  });

  describe('Performance Metrics Validation', () => {
    it('should validate time spent in seconds', () => {
      const isValidTimeSpent = (seconds: number): boolean => {
        return Number.isInteger(seconds) && seconds > 0 && seconds < 86400; // less than 24 hours
      };

      expect(isValidTimeSpent(300)).toBe(true); // 5 minutes
      expect(isValidTimeSpent(1800)).toBe(true); // 30 minutes
      expect(isValidTimeSpent(0)).toBe(false);
      expect(isValidTimeSpent(-100)).toBe(false);
      expect(isValidTimeSpent(100000)).toBe(false); // too large
    });

    it('should validate quiz scores (0-100)', () => {
      const isValidQuizScore = (score: number): boolean => {
        return Number.isInteger(score) && score >= 0 && score <= 100;
      };

      expect(isValidQuizScore(0)).toBe(true);
      expect(isValidQuizScore(50)).toBe(true);
      expect(isValidQuizScore(100)).toBe(true);
      expect(isValidQuizScore(-1)).toBe(false);
      expect(isValidQuizScore(101)).toBe(false);
      expect(isValidQuizScore(75.5)).toBe(false);
    });
  });
});
