
"use client";

import { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';
import type { DetectEmotionOutput } from '@/ai/flows/detect-emotion';
import { interventions as allInterventions, Intervention } from '@/lib/data';

type EmotionLabel = "Happy" | "Peaceful" | "Fear" | "Surprise" | "Sad" | "Anger" | "Stress" | "Fatigue" | "Focus" | "Calm" | "Loneliness" | "Homesickness" | "Depression" | "Anxiety" | "Irritability" | "Mood Swings" | "Emotional Distress";

type EmotionScore = {
  label: string;
  score: number;
};

type Metrics = {
  primaryEmotion: EmotionScore | null;
  stress: number | null;
  focus: number | null;
  mood: number | null;
  wellBeing: number | null;
  timestamp: number | null;
};

type HistoryPoint = {
  stress: number;
  focus: number;
  mood: number;
  timestamp: number;
};

type Activity = {
  id: string;
  type: 'alert' | 'intervention' | 'log';
  title: string;
  description: string;
  timestamp: number;
  icon: string;
};

type SessionLogEntry = {
    id: string;
    emotion: string;
    timestamp: number;
};

interface RealtimeDataContextType {
  analysis: DetectEmotionOutput | null;
  setAnalysis: (data: DetectEmotionOutput | null) => void;
  latestMetrics: Metrics;
  history: HistoryPoint[];
  activityFeed: Activity[];
  sessionLog: SessionLogEntry[];
  hasMonitoringData: boolean;
  recommendations: string[];
  recommendedInterventions: Intervention[];
  setRecommendedInterventions: (recs: string[], emotionalState: string) => void;
}

const RealtimeDataContext = createContext<RealtimeDataContextType | undefined>(undefined);

const HISTORY_LENGTH = 30; // Keep the last 30 data points (e.g., 15 minutes of data at 30s interval)

export function RealtimeDataProvider({ children }: { children: ReactNode }) {
  const [analysis, setAnalysisState] = useState<DetectEmotionOutput | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [activityFeed, setActivityFeed] = useState<Activity[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [sessionLog, setSessionLog] = useState<SessionLogEntry[]>([]);
  
  const setAnalysis = useCallback((data: DetectEmotionOutput | null) => {
    setAnalysisState(data);

    if (data && data.emotions && data.emotions.length > 0) {
      const getScore = (label: string) => data.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score || 0;
      
      const primaryEmotion = [...data.emotions].sort((a, b) => b.score - a.score)[0];
      const stressScore = getScore("Anxiety") || getScore("Stress") || getScore("Emotional Distress");
      const focusScore = getScore("Focus") || 0;
      
      const positiveEmotions: EmotionLabel[] = ["Happy", "Peaceful", "Focus", "Calm"];
      const negativeEmotions: EmotionLabel[] = ["Fear", "Sad", "Anger", "Stress", "Fatigue", "Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"];
      
      const moodScore = (data.emotions
        .filter(e => positiveEmotions.includes(e.label as EmotionLabel))
        .reduce((acc, e) => acc + e.score, 0) 
        - data.emotions
        .filter(e => negativeEmotions.includes(e.label as EmotionLabel))
        .reduce((acc, e) => acc + e.score, 0)
        + 100) / 2; // Scale to 0-100

      if (stressScore > 75) {
        setActivityFeed(prev => {
            const lastActivity = prev[0];
            // Avoid flooding the feed with the same alert
            if(lastActivity?.type === 'alert' && (lastActivity.title.includes('High Stress') || lastActivity.title.includes('High Anxiety'))){
                return prev;
            }
            return [{
                id: Date.now().toString(),
                type: 'alert',
                title: 'High Anxiety/Stress Detected',
                description: `Levels are at ${stressScore.toFixed(0)}%.`,
                timestamp: Date.now(),
                icon: 'ShieldAlert',
            }, ...prev].slice(0, 10);
        });
      }

      setHistory(prev => [...prev, {
        stress: stressScore,
        focus: focusScore,
        mood: moodScore,
        timestamp: Date.now(),
      }].slice(-HISTORY_LENGTH));
      
      setSessionLog(prev => {
        const lastLog = prev[0];
        if (primaryEmotion && primaryEmotion.label !== lastLog?.emotion) {
            return [{
                id: Date.now().toString(),
                emotion: primaryEmotion.label,
                timestamp: Date.now(),
            }, ...prev].slice(0, 15);
        }
        return prev;
      });

    }
  }, []);

  const latestMetrics = useMemo((): Metrics => {
    if (!analysis || !analysis.emotions || analysis.emotions.length === 0) {
      return { primaryEmotion: null, stress: null, focus: null, mood: null, wellBeing: null, timestamp: null };
    }
    
    const primaryEmotion = [...analysis.emotions].sort((a, b) => b.score - a.score)[0];
    const getScore = (label: string) => analysis.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score;

    const stress = getScore("Anxiety") || getScore("Stress") || getScore("Emotional Distress") || null;
    const focus = getScore("Focus") ?? null;
    
    const positiveEmotions: EmotionLabel[] = ["Happy", "Peaceful", "Focus", "Calm"];
    const negativeEmotions: EmotionLabel[] = ["Fear", "Sad", "Anger", "Stress", "Fatigue", "Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"];
      
    const moodScore = (analysis.emotions
      .filter(e => positiveEmotions.includes(e.label as EmotionLabel))
      .reduce((acc, e) => acc + e.score, 0)
      - analysis.emotions
      .filter(e => negativeEmotions.includes(e.label as EmotionLabel))
      .reduce((acc, e) => acc + e.score, 0)
      + 100) / 2;

    const wellBeing = (100 - (stress ?? 0) + (focus ?? 0) + moodScore) / 3;

    return {
      primaryEmotion,
      stress,
      focus,
      mood: moodScore,
      wellBeing,
      timestamp: Date.now(),
    };
  }, [analysis]);

  const recommendedInterventions = useMemo(() => {
    if (recommendations.length === 0) return [];
    
    // Simple mapping from recommendation text to intervention object
    return recommendations.map(recText => {
      const found = allInterventions.find(iv => recText.toLowerCase().includes(iv.title.toLowerCase()));
      return found;
    }).filter((item): item is Intervention => !!item).slice(0, 4);

  }, [recommendations]);

  const setRecommendedInterventions = useCallback((recs: string[], emotionalState: string) => {
    setRecommendations(recs);
    setActivityFeed(prev => [{
        id: Date.now().toString(),
        type: 'log',
        title: 'Recommendations Generated',
        description: `AI suggestions for feeling ${emotionalState.toLowerCase()}.`,
        timestamp: Date.now(),
        icon: 'Wand2',
    }, ...prev].slice(0, 10));
  }, []);

  const value = {
    analysis,
    setAnalysis,
    latestMetrics,
    history,
    activityFeed,
    sessionLog,
    hasMonitoringData: history.length > 0,
    recommendations,
    recommendedInterventions,
    setRecommendedInterventions,
  };

  return (
    <RealtimeDataContext.Provider value={value}>
      {children}
    </RealtimeDataContext.Provider>
  );
}

export function useRealtimeData() {
  const context = useContext(RealtimeDataContext);
  if (context === undefined) {
    throw new Error('useRealtimeData must be used within a RealtimeDataProvider');
  }
  return context;
}
