import { supabase } from "@/integrations/supabase/client";

// Generate a session ID that persists for the browser session
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

// Types for analytics events
export interface AnalyticsEvent {
  event_name: string;
  event_type: 'page_view' | 'user_action' | 'completion' | 'timing';
  page_name?: string;
  user_action?: string;
  metadata?: Record<string, any>;
}

export interface PageViewEvent extends AnalyticsEvent {
  event_type: 'page_view';
  page_name: string;
}

export interface UserActionEvent extends AnalyticsEvent {
  event_type: 'user_action';
  user_action: string;
}

export interface CompletionEvent extends AnalyticsEvent {
  event_type: 'completion';
}

export interface TimingEvent extends AnalyticsEvent {
  event_type: 'timing';
  metadata: {
    duration_ms: number;
    [key: string]: any;
  };
}

// Main tracking function
export const trackEvent = async (event: AnalyticsEvent): Promise<void> => {
  try {
    const { error } = await supabase
      .from('analytics_events')
      .insert({
        event_name: event.event_name,
        event_type: event.event_type,
        page_name: event.page_name,
        user_action: event.user_action,
        metadata: event.metadata || {},
        session_id: getSessionId(),
        user_agent: navigator.userAgent,
      });

    if (error) {
      console.warn('Analytics tracking failed:', error);
    }
  } catch (error) {
    // Graceful fallback - don't break UX if analytics fails
    console.warn('Analytics tracking error:', error);
  }
};

// Convenience functions for common events

export const trackPageView = (pageName: string, metadata?: Record<string, any>) => {
  return trackEvent({
    event_name: 'page_view',
    event_type: 'page_view',
    page_name: pageName,
    metadata,
  });
};

export const trackUserAction = (actionName: string, metadata?: Record<string, any>) => {
  return trackEvent({
    event_name: actionName,
    event_type: 'user_action',
    user_action: actionName,
    metadata,
  });
};

export const trackCompletion = (eventName: string, metadata?: Record<string, any>) => {
  return trackEvent({
    event_name: eventName,
    event_type: 'completion',
    metadata,
  });
};

export const trackTiming = (eventName: string, durationMs: number, metadata?: Record<string, any>) => {
  return trackEvent({
    event_name: eventName,
    event_type: 'timing',
    metadata: {
      duration_ms: durationMs,
      ...metadata,
    },
  });
};

// Story generation timing helper
export class StoryGenerationTimer {
  private startTime: number;
  private inputType: string;
  private tone: string;

  constructor(inputType: string, tone: string) {
    this.startTime = Date.now();
    this.inputType = inputType;
    this.tone = tone;

    // Track generation start
    trackUserAction('story_generation_started', {
      input_type: inputType,
      tone,
    });
  }

  complete(success: boolean = true) {
    const duration = Date.now() - this.startTime;
    
    if (success) {
      trackCompletion('story_generation_completed', {
        input_type: this.inputType,
        tone: this.tone,
      });
      
      trackTiming('story_generation_time', duration, {
        input_type: this.inputType,
        tone: this.tone,
      });
    } else {
      trackUserAction('story_generation_failed', {
        input_type: this.inputType,
        tone: this.tone,
        duration_ms: duration,
      });
    }
  }
}

// Analytics summary retrieval
export const getAnalyticsSummary = async (
  startDate?: string,
  endDate?: string
): Promise<Array<{ metric_name: string; metric_value: number; additional_data: any }> | null> => {
  try {
    const { data, error } = await supabase.rpc('get_analytics_summary', {
      start_date: startDate,
      end_date: endDate,
    });

    if (error) {
      console.error('Failed to fetch analytics summary:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Analytics summary error:', error);
    return null;
  }
};

// Hook for easy React integration
export const useAnalytics = () => {
  return {
    trackPageView,
    trackUserAction,
    trackCompletion,
    trackTiming,
    getAnalyticsSummary,
    StoryGenerationTimer,
  };
};