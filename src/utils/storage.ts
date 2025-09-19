import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserGoals, Session, AppState } from '../types';

const STORAGE_KEYS = {
  USER_GOALS: 'user_goals',
  SESSIONS: 'sessions',
  ONBOARDING_COMPLETE: 'onboarding_complete',
};

export class StorageService {
  /**
   * Save user goals to storage
   */
  static async saveUserGoals(goals: UserGoals): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_GOALS, JSON.stringify(goals));
    } catch (error) {
      console.error('Error saving user goals:', error);
      throw error;
    }
  }

  /**
   * Load user goals from storage
   */
  static async loadUserGoals(): Promise<UserGoals | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_GOALS);
      if (data) {
        const goals = JSON.parse(data);
        // Convert date strings back to Date objects
        goals.setupDate = new Date(goals.setupDate);
        return goals;
      }
      return null;
    } catch (error) {
      console.error('Error loading user goals:', error);
      return null;
    }
  }

  /**
   * Save sessions to storage
   */
  static async saveSessions(sessions: Session[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
    } catch (error) {
      console.error('Error saving sessions:', error);
      throw error;
    }
  }

  /**
   * Load sessions from storage
   */
  static async loadSessions(): Promise<Session[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SESSIONS);
      if (data) {
        const sessions = JSON.parse(data);
        // Convert date strings back to Date objects
        return sessions.map((session: any) => ({
          ...session,
          date: new Date(session.date),
        }));
      }
      return [];
    } catch (error) {
      console.error('Error loading sessions:', error);
      return [];
    }
  }

  /**
   * Add a new session
   */
  static async addSession(session: Session): Promise<void> {
    try {
      const existingSessions = await this.loadSessions();
      const updatedSessions = [...existingSessions, session];
      await this.saveSessions(updatedSessions);
    } catch (error) {
      console.error('Error adding session:', error);
      throw error;
    }
  }

  /**
   * Mark onboarding as complete
   */
  static async setOnboardingComplete(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
    } catch (error) {
      console.error('Error setting onboarding complete:', error);
      throw error;
    }
  }

  /**
   * Check if onboarding is complete
   */
  static async isOnboardingComplete(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETE);
      return value === 'true';
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      return false;
    }
  }

  /**
   * Load complete app state
   */
  static async loadAppState(): Promise<AppState> {
    try {
      const [userGoals, sessions, isOnboardingComplete] = await Promise.all([
        this.loadUserGoals(),
        this.loadSessions(),
        this.isOnboardingComplete(),
      ]);

      return {
        userGoals,
        sessions,
        currentWeekTargets: null, // Will be calculated in context
        isOnboardingComplete,
        isLoading: false,
      };
    } catch (error) {
      console.error('Error loading app state:', error);
      return {
        userGoals: null,
        sessions: [],
        currentWeekTargets: null,
        isOnboardingComplete: false,
        isLoading: false,
      };
    }
  }

  /**
   * Clear all data (for testing or reset)
   */
  static async clearAllData(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.USER_GOALS),
        AsyncStorage.removeItem(STORAGE_KEYS.SESSIONS),
        AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDING_COMPLETE),
      ]);
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }
}
