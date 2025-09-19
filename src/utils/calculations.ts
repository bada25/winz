import { UserGoals, Session, WeeklyTargets, WeeklySummary, CalculationResult } from '../types';

export class CalculationEngine {
  /**
   * Calculate weekly and per-session targets based on user goals
   */
  static calculateTargets(userGoals: UserGoals): CalculationResult {
    const currentDate = new Date();
    const yearStart = new Date(currentDate.getFullYear(), 0, 1);
    const yearEnd = new Date(currentDate.getFullYear(), 11, 31);
    
    // Calculate weeks remaining in the year
    const totalWeeksInYear = 52;
    const currentWeek = this.getWeekNumber(currentDate);
    const weeksRemaining = totalWeeksInYear - currentWeek + 1;
    
    // Calculate weekly targets
    const weeklyProfitTarget = userGoals.yearlyProfitGoal / weeksRemaining;
    const weeklyStopLoss = userGoals.yearlyLossBudget / weeksRemaining;
    
    // Calculate per-session targets
    const perSessionProfitTarget = weeklyProfitTarget / userGoals.sessionsPerWeek;
    const perSessionStopLoss = weeklyStopLoss / userGoals.sessionsPerWeek;
    
    return {
      weeklyProfitTarget,
      weeklyStopLoss,
      perSessionProfitTarget,
      perSessionStopLoss,
      weeksRemaining,
    };
  }

  /**
   * Calculate adjusted targets based on current year-to-date performance
   */
  static calculateAdjustedTargets(
    userGoals: UserGoals,
    sessions: Session[],
    currentWeek: number
  ): CalculationResult {
    const yearToDateSessions = sessions.filter(session => 
      session.year === new Date().getFullYear()
    );
    
    const yearToDateNet = yearToDateSessions.reduce((sum, session) => sum + session.netResult, 0);
    const weeksRemaining = 52 - currentWeek + 1;
    
    // Adjust profit goal based on current performance
    const remainingProfitNeeded = userGoals.yearlyProfitGoal - yearToDateNet;
    const adjustedWeeklyProfitTarget = Math.max(0, remainingProfitNeeded / weeksRemaining);
    
    // Adjust loss budget based on current losses
    const yearToDateLosses = Math.abs(yearToDateSessions
      .filter(session => session.netResult < 0)
      .reduce((sum, session) => sum + Math.abs(session.netResult), 0));
    
    const remainingLossBudget = userGoals.yearlyLossBudget - yearToDateLosses;
    const adjustedWeeklyStopLoss = Math.max(0, remainingLossBudget / weeksRemaining);
    
    return {
      weeklyProfitTarget: adjustedWeeklyProfitTarget,
      weeklyStopLoss: adjustedWeeklyStopLoss,
      perSessionProfitTarget: adjustedWeeklyProfitTarget / userGoals.sessionsPerWeek,
      perSessionStopLoss: adjustedWeeklyStopLoss / userGoals.sessionsPerWeek,
      weeksRemaining,
    };
  }

  /**
   * Generate weekly summary for a specific week
   */
  static generateWeeklySummary(
    weekNumber: number,
    year: number,
    sessions: Session[],
    userGoals: UserGoals
  ): WeeklySummary {
    const weekSessions = sessions.filter(session => 
      session.weekNumber === weekNumber && session.year === year
    );
    
    const totalSessions = weekSessions.length;
    const totalWagered = weekSessions.reduce((sum, session) => sum + session.totalWagered, 0);
    const totalWon = weekSessions.reduce((sum, session) => sum + session.totalWon, 0);
    const totalLost = weekSessions.reduce((sum, session) => sum + session.totalLost, 0);
    const netProfit = totalWon - totalLost;
    
    // Get year-to-date totals
    const yearToDateSessions = sessions.filter(session => session.year === year);
    const yearToDateProfit = yearToDateSessions.reduce((sum, session) => sum + session.totalWon, 0);
    const yearToDateLoss = yearToDateSessions.reduce((sum, session) => sum + session.totalLost, 0);
    const yearToDateNet = yearToDateProfit - yearToDateLoss;
    
    // Calculate targets for this week
    const targets = this.calculateAdjustedTargets(userGoals, sessions, weekNumber);
    
    const targetAchieved = netProfit >= targets.weeklyProfitTarget;
    const stopLossHit = Math.abs(netProfit) >= targets.weeklyStopLoss && netProfit < 0;
    
    return {
      weekNumber,
      year,
      totalSessions,
      totalWagered,
      totalWon,
      totalLost,
      netProfit,
      profitTarget: targets.weeklyProfitTarget,
      stopLossLimit: targets.weeklyStopLoss,
      targetAchieved,
      stopLossHit,
      yearToDateProfit,
      yearToDateLoss,
      yearToDateNet,
      weeksRemaining: targets.weeksRemaining,
      adjustedWeeklyTarget: targets.weeklyProfitTarget,
      adjustedWeeklyStopLoss: targets.weeklyStopLoss,
    };
  }

  /**
   * Get current week number
   */
  static getWeekNumber(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + start.getDay() + 1) / 7);
  }

  /**
   * Get current week targets
   */
  static getCurrentWeekTargets(userGoals: UserGoals, sessions: Session[]): WeeklyTargets {
    const currentDate = new Date();
    const currentWeek = this.getWeekNumber(currentDate);
    const currentYear = currentDate.getFullYear();
    
    const targets = this.calculateAdjustedTargets(userGoals, sessions, currentWeek);
    
    return {
      weekNumber: currentWeek,
      year: currentYear,
      weeklyProfitTarget: targets.weeklyProfitTarget,
      weeklyStopLoss: targets.weeklyStopLoss,
      perSessionProfitTarget: targets.perSessionProfitTarget,
      perSessionStopLoss: targets.perSessionStopLoss,
      weeksRemaining: targets.weeksRemaining,
    };
  }

  /**
   * Check if session should trigger stop-loss warning
   */
  static shouldWarnStopLoss(
    sessionLoss: number,
    perSessionStopLoss: number
  ): boolean {
    return Math.abs(sessionLoss) >= perSessionStopLoss && sessionLoss < 0;
  }

  /**
   * Format currency values
   */
  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  /**
   * Calculate percentage of goal achieved
   */
  static calculateGoalProgress(current: number, target: number): number {
    if (target === 0) return 0;
    return Math.min(100, (current / target) * 100);
  }
}
