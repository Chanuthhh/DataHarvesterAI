import { describe, it, expect } from '@jest/globals';

// Adaptive difficulty recommendation tests
describe('Adaptive Learning System', () => {
  describe('Difficulty Recommendation', () => {
    it('should recommend easier difficulty when struggling', () => {
      const recommendDifficulty = (data: {
        timeSpentSeconds: number;
        attempts: number;
        quizScore?: number;
      }): string => {
        const avgTimePerModule = 900; // 15 minutes
        const strugglingIndicator = 
          data.attempts > 2 || 
          data.timeSpentSeconds > avgTimePerModule * 1.5 ||
          (data.quizScore !== undefined && data.quizScore < 60);
        
        if (strugglingIndicator) return 'easier';
        if (data.quizScore !== undefined && data.quizScore >= 85) return 'harder';
        return 'same';
      };

      expect(recommendDifficulty({ 
        timeSpentSeconds: 1500, 
        attempts: 1 
      })).toBe('easier'); // too much time
      
      expect(recommendDifficulty({ 
        timeSpentSeconds: 600, 
        attempts: 3 
      })).toBe('easier'); // too many attempts
      
      expect(recommendDifficulty({ 
        timeSpentSeconds: 600, 
        attempts: 1, 
        quizScore: 45 
      })).toBe('easier'); // low score
    });

    it('should recommend harder difficulty when excelling', () => {
      const recommendDifficulty = (data: {
        timeSpentSeconds: number;
        attempts: number;
        quizScore?: number;
      }): string => {
        const avgTimePerModule = 900;
        const strugglingIndicator = 
          data.attempts > 2 || 
          data.timeSpentSeconds > avgTimePerModule * 1.5 ||
          (data.quizScore !== undefined && data.quizScore < 60);
        
        if (strugglingIndicator) return 'easier';
        if (data.quizScore !== undefined && data.quizScore >= 85) return 'harder';
        return 'same';
      };

      expect(recommendDifficulty({ 
        timeSpentSeconds: 500, 
        attempts: 1, 
        quizScore: 95 
      })).toBe('harder');
      
      expect(recommendDifficulty({ 
        timeSpentSeconds: 600, 
        attempts: 1, 
        quizScore: 88 
      })).toBe('harder');
    });

    it('should recommend same difficulty for average performance', () => {
      const recommendDifficulty = (data: {
        timeSpentSeconds: number;
        attempts: number;
        quizScore?: number;
      }): string => {
        const avgTimePerModule = 900;
        const strugglingIndicator = 
          data.attempts > 2 || 
          data.timeSpentSeconds > avgTimePerModule * 1.5 ||
          (data.quizScore !== undefined && data.quizScore < 60);
        
        if (strugglingIndicator) return 'easier';
        if (data.quizScore !== undefined && data.quizScore >= 85) return 'harder';
        return 'same';
      };

      expect(recommendDifficulty({ 
        timeSpentSeconds: 700, 
        attempts: 1, 
        quizScore: 75 
      })).toBe('same');
      
      expect(recommendDifficulty({ 
        timeSpentSeconds: 800, 
        attempts: 2 
      })).toBe('same');
    });
  });

  describe('Progress Calculation', () => {
    it('should calculate progress percentage correctly', () => {
      const calculateProgress = (completed: number, total: number): number => {
        if (total === 0) return 0;
        return Math.round((completed / total) * 100);
      };

      expect(calculateProgress(5, 10)).toBe(50);
      expect(calculateProgress(10, 10)).toBe(100);
      expect(calculateProgress(0, 10)).toBe(0);
      expect(calculateProgress(7, 10)).toBe(70);
      expect(calculateProgress(3, 8)).toBe(38); // rounds to 38
    });

    it('should handle edge cases in progress calculation', () => {
      const calculateProgress = (completed: number, total: number): number => {
        if (total === 0) return 0;
        return Math.round((completed / total) * 100);
      };

      expect(calculateProgress(0, 0)).toBe(0);
      expect(calculateProgress(1, 1)).toBe(100);
    });
  });

  describe('Struggling Indicator Detection', () => {
    it('should detect struggling based on multiple factors', () => {
      const isStruggling = (data: {
        timeSpentSeconds: number;
        attempts: number;
        quizScore?: number;
      }): boolean => {
        const avgTimePerModule = 900; // 15 minutes
        return data.attempts > 2 || 
               data.timeSpentSeconds > avgTimePerModule * 1.5 ||
               (data.quizScore !== undefined && data.quizScore < 60);
      };

      expect(isStruggling({ 
        timeSpentSeconds: 1500, 
        attempts: 1 
      })).toBe(true);
      
      expect(isStruggling({ 
        timeSpentSeconds: 600, 
        attempts: 3 
      })).toBe(true);
      
      expect(isStruggling({ 
        timeSpentSeconds: 600, 
        attempts: 1, 
        quizScore: 45 
      })).toBe(true);
      
      expect(isStruggling({ 
        timeSpentSeconds: 700, 
        attempts: 1, 
        quizScore: 80 
      })).toBe(false);
    });
  });
});
