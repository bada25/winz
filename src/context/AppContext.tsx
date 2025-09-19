import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, UserGoals, Session, WeeklyTargets } from '../types';
import { StorageService } from '../utils/storage';
import { CalculationEngine } from '../utils/calculations';

interface AppContextType extends AppState {
  setUserGoals: (goals: UserGoals) => Promise<void>;
  addSession: (session: Session) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER_GOALS'; payload: UserGoals }
  | { type: 'SET_SESSIONS'; payload: Session[] }
  | { type: 'ADD_SESSION'; payload: Session }
  | { type: 'SET_ONBOARDING_COMPLETE'; payload: boolean }
  | { type: 'SET_CURRENT_WEEK_TARGETS'; payload: WeeklyTargets | null }
  | { type: 'REFRESH_DATA'; payload: AppState };

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER_GOALS':
      return { ...state, userGoals: action.payload };
    case 'SET_SESSIONS':
      return { ...state, sessions: action.payload };
    case 'ADD_SESSION':
      return { ...state, sessions: [...state.sessions, action.payload] };
    case 'SET_ONBOARDING_COMPLETE':
      return { ...state, isOnboardingComplete: action.payload };
    case 'SET_CURRENT_WEEK_TARGETS':
      return { ...state, currentWeekTargets: action.payload };
    case 'REFRESH_DATA':
      return action.payload;
    default:
      return state;
  }
};

const initialState: AppState = {
  userGoals: null,
  sessions: [],
  currentWeekTargets: null,
  isOnboardingComplete: false,
  isLoading: true,
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Update current week targets when user goals or sessions change
  useEffect(() => {
    if (state.userGoals && state.sessions) {
      const targets = CalculationEngine.getCurrentWeekTargets(state.userGoals, state.sessions);
      dispatch({ type: 'SET_CURRENT_WEEK_TARGETS', payload: targets });
    }
  }, [state.userGoals, state.sessions]);

  const loadInitialData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const appState = await StorageService.loadAppState();
      dispatch({ type: 'REFRESH_DATA', payload: appState });
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const setUserGoals = async (goals: UserGoals) => {
    try {
      await StorageService.saveUserGoals(goals);
      dispatch({ type: 'SET_USER_GOALS', payload: goals });
    } catch (error) {
      console.error('Error setting user goals:', error);
      throw error;
    }
  };

  const addSession = async (session: Session) => {
    try {
      await StorageService.addSession(session);
      dispatch({ type: 'ADD_SESSION', payload: session });
    } catch (error) {
      console.error('Error adding session:', error);
      throw error;
    }
  };

  const completeOnboarding = async () => {
    try {
      await StorageService.setOnboardingComplete();
      dispatch({ type: 'SET_ONBOARDING_COMPLETE', payload: true });
    } catch (error) {
      console.error('Error completing onboarding:', error);
      throw error;
    }
  };

  const refreshData = async () => {
    await loadInitialData();
  };

  const contextValue: AppContextType = {
    ...state,
    setUserGoals,
    addSession,
    completeOnboarding,
    refreshData,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
