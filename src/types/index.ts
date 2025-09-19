export interface UserGoals {
  yearlyProfitGoal: number;
  yearlyLossBudget: number;
  sessionsPerWeek: number;
  setupDate: Date;
}

export interface Session {
  id: string;
  date: Date;
  totalWagered: number;
  totalWon: number;
  totalLost: number;
  netResult: number; // totalWon - totalLost
  weekNumber: number;
  year: number;
}

export interface WeeklyTargets {
  weekNumber: number;
  year: number;
  weeklyProfitTarget: number;
  weeklyStopLoss: number;
  perSessionProfitTarget: number;
  perSessionStopLoss: number;
  weeksRemaining: number;
}

export interface WeeklySummary {
  weekNumber: number;
  year: number;
  totalSessions: number;
  totalWagered: number;
  totalWon: number;
  totalLost: number;
  netProfit: number;
  profitTarget: number;
  stopLossLimit: number;
  targetAchieved: boolean;
  stopLossHit: boolean;
  yearToDateProfit: number;
  yearToDateLoss: number;
  yearToDateNet: number;
  weeksRemaining: number;
  adjustedWeeklyTarget: number;
  adjustedWeeklyStopLoss: number;
}

export interface AppState {
  userGoals: UserGoals | null;
  sessions: Session[];
  currentWeekTargets: WeeklyTargets | null;
  isOnboardingComplete: boolean;
  isLoading: boolean;
}

export interface CalculationResult {
  weeklyProfitTarget: number;
  weeklyStopLoss: number;
  perSessionProfitTarget: number;
  perSessionStopLoss: number;
  weeksRemaining: number;
}
