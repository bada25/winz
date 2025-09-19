/**
 * Input validation utilities for the Winz app
 */

export class ValidationUtils {
  /**
   * Validate currency amount input
   */
  static validateCurrency(amount: string, min: number = 0, max: number = 1000000): {
    isValid: boolean;
    error?: string;
    value?: number;
  } {
    const numValue = parseFloat(amount);
    
    if (isNaN(numValue)) {
      return { isValid: false, error: 'Please enter a valid number' };
    }
    
    if (numValue < min) {
      return { isValid: false, error: `Amount must be at least $${min}` };
    }
    
    if (numValue > max) {
      return { isValid: false, error: `Amount cannot exceed $${max.toLocaleString()}` };
    }
    
    return { isValid: true, value: numValue };
  }

  /**
   * Validate sessions per week input
   */
  static validateSessionsPerWeek(sessions: string): {
    isValid: boolean;
    error?: string;
    value?: number;
  } {
    const numValue = parseInt(sessions);
    
    if (isNaN(numValue)) {
      return { isValid: false, error: 'Please enter a valid number' };
    }
    
    if (numValue < 1) {
      return { isValid: false, error: 'Must have at least 1 session per week' };
    }
    
    if (numValue > 7) {
      return { isValid: false, error: 'Cannot have more than 7 sessions per week' };
    }
    
    return { isValid: true, value: numValue };
  }

  /**
   * Validate yearly goal input
   */
  static validateYearlyGoal(goal: string): {
    isValid: boolean;
    error?: string;
    value?: number;
  } {
    return this.validateCurrency(goal, 1000, 10000000);
  }

  /**
   * Validate yearly loss budget input
   */
  static validateYearlyLossBudget(budget: string): {
    isValid: boolean;
    error?: string;
    value?: number;
  } {
    return this.validateCurrency(budget, 100, 1000000);
  }

  /**
   * Validate session input (simple mode)
   */
  static validateSimpleSessionInput(won: string, lost: string): {
    isValid: boolean;
    error?: string;
  } {
    const wonValue = parseFloat(won || '0');
    const lostValue = parseFloat(lost || '0');
    
    if (wonValue > 0 && lostValue > 0) {
      return { isValid: false, error: 'In simple mode, enter either winnings OR losses, not both' };
    }
    
    if (wonValue === 0 && lostValue === 0) {
      return { isValid: false, error: 'Please enter either your winnings or losses' };
    }
    
    if (wonValue < 0 || lostValue < 0) {
      return { isValid: false, error: 'Amounts cannot be negative' };
    }
    
    return { isValid: true };
  }

  /**
   * Validate session input (detailed mode)
   */
  static validateDetailedSessionInput(won: string, lost: string): {
    isValid: boolean;
    error?: string;
  } {
    const wonValue = parseFloat(won || '0');
    const lostValue = parseFloat(lost || '0');
    
    if (isNaN(wonValue) || wonValue < 0) {
      return { isValid: false, error: 'Please enter a valid amount won (0 if none)' };
    }
    
    if (isNaN(lostValue) || lostValue < 0) {
      return { isValid: false, error: 'Please enter a valid amount lost (0 if none)' };
    }
    
    return { isValid: true };
  }

  /**
   * Validate wagered amount
   */
  static validateWageredAmount(amount: string): {
    isValid: boolean;
    error?: string;
    value?: number;
  } {
    return this.validateCurrency(amount, 1, 1000000);
  }

  /**
   * Sanitize currency input (remove non-numeric characters except decimal point)
   */
  static sanitizeCurrencyInput(input: string): string {
    return input.replace(/[^0-9.]/g, '');
  }

  /**
   * Format currency input for display
   */
  static formatCurrencyInput(amount: number): string {
    return amount.toFixed(2);
  }

  /**
   * Check if input is a valid positive number
   */
  static isPositiveNumber(value: string): boolean {
    const num = parseFloat(value);
    return !isNaN(num) && num >= 0;
  }

  /**
   * Check if input is a valid integer
   */
  static isPositiveInteger(value: string): boolean {
    const num = parseInt(value);
    return !isNaN(num) && num >= 0 && Number.isInteger(num);
  }
}
