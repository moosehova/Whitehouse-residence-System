export type ErrorSeverity = 'critical' | 'high' | 'medium' | 'low';
export type ErrorCategory = 'firestore' | 'api' | 'auth' | 'network' | 'pos' | 'printing' | 'zra' | 'payroll' | 'general';

export interface AppError {
  id: string;
  timestamp: string;
  category: ErrorCategory;
  severity: ErrorSeverity;
  message: string;
  details?: any;
}

class GlobalErrorService {
  private errors: AppError[] = [];
  private listeners: ((errors: AppError[]) => void)[] = [];

  report(category: ErrorCategory, severity: ErrorSeverity, message: string, details?: any) {
    // Suppress specific harmless warnings from dev console
    if (message.includes('Unchecked runtime.lastError')) return;
    if (message.includes('Could not create web worker')) return;
    
    // In production, only log critical/high errors to console
    const isProd = process.env.NODE_ENV === 'production';
    if (!isProd || severity === 'critical' || severity === 'high') {
      if (severity === 'critical') console.error(`[${category.toUpperCase()}] ${message}`, details || '');
      else if (severity === 'high') console.warn(`[${category.toUpperCase()}] ${message}`, details || '');
    }

    const newError: AppError = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      category,
      severity,
      message,
      details,
    };

    this.errors = [newError, ...this.errors].slice(0, 100); // Keep last 100
    this.notifyListeners();
  }

  getRecentErrors() {
    return this.errors;
  }

  subscribe(listener: (errors: AppError[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l(this.errors));
  }
  
  clear() {
    this.errors = [];
    this.notifyListeners();
  }
}

export const ErrorService = new GlobalErrorService();

// Global unhandled handlers
window.addEventListener('unhandledrejection', (event) => {
  // Ignore specific extension errors
  if (event.reason?.message?.includes('runtime.lastError')) {
    event.preventDefault();
    return;
  }
  ErrorService.report('general', 'high', event.reason?.message || 'Unhandled Promise Rejection', event.reason);
});

window.addEventListener('error', (event) => {
  if (event.message.includes('runtime.lastError')) {
    event.preventDefault();
    return;
  }
  ErrorService.report('general', 'high', event.message, event.error);
});
