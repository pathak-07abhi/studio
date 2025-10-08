
"use client";

import { createContext, useContext, useState, ReactNode, useMemo, useCallback, useRef } from 'react';
import type { DetectEmotionOutput } from '@/ai/flows/detect-emotion';
import { getInterventionRecommendations } from '@/ai/flows/adaptive-intervention-recommendations';
import { interventions as allInterventions, Intervention } from '@/lib/data';

type EmotionLabel = "Loneliness" | "Homesickness" | "Depression" | "Anxiety" | "Irritability" | "Mood Swings" | "Emotional Distress";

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
    emotions: EmotionScore[];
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
  const recommendationCooldown = useRef(false);
  
  const setRecommendedInterventions = useCallback((recs: string[], emotionalState: string) => {
    setRecommendations(recs);
    if (recs.length > 0 && emotionalState) {
        setActivityFeed(prev => [{
            id: Date.now().toString(),
            type: 'log',
            title: 'Recommendations Generated',
            description: `AI suggestions for feeling ${emotionalState.toLowerCase()}.`,
            timestamp: Date.now(),
            icon: 'Wand2',
        }, ...prev].slice(0, 10));
    }
  }, []);

  const setAnalysis = useCallback((data: DetectEmotionOutput | null) => {
    setAnalysisState(data);

    if (data && data.emotions && data.emotions.length > 0) {
      const getScore = (label: string) => data.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score || 0;
      
      const primaryEmotion = [...data.emotions].sort((a, b) => b.score - a.score)[0];
      const stressScore = getScore("Anxiety") || getScore("Stress") || getScore("Emotional Distress");
      const focusScore = 0; // Focus is not a returned emotion
      
      const negativeEmotions: EmotionLabel[] = ["Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"];
      
      const moodScore = (100 - (data.emotions
        .filter(e => negativeEmotions.includes(e.label as EmotionLabel))
        .reduce((acc, e) => acc + e.score, 0) / (data.emotions.filter(e => negativeEmotions.includes(e.label as EmotionLabel)).length || 1)
      )) || 50;

      if (stressScore > 75) {
        setActivityFeed(prev => {
            const lastActivity = prev[0];
            // Avoid flooding the feed with the same alert
            if(lastActivity?.type === 'alert' && lastActivity.title.includes('High Anxiety/Stress Detected')){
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

        // Trigger recommendation flow if not on cooldown
        if (!recommendationCooldown.current) {
            recommendationCooldown.current = true;
            getInterventionRecommendations({ emotionalState: primaryEmotion.label })
                .then(result => {
                    setRecommendedInterventions(result.recommendations, primaryEmotion.label);
                })
                .catch(e => console.error("Failed to get auto-recommendations", e));
            // Set cooldown for 5 minutes
            setTimeout(() => { recommendationCooldown.current = false; }, 5 * 60 * 1000);
        }
      }

      setHistory(prev => [...prev, {
        stress: stressScore,
        focus: focusScore,
        mood: moodScore,
        timestamp: Date.now(),
      }].slice(-HISTORY_LENGTH));
      
      setSessionLog(prev => {
          const topThreeEmotions = [...data.emotions].sort((a, b) => b.score - a.score).slice(0, 3);
          return [{
              id: Date.now().toString(),
              emotions: topThreeEmotions,
              timestamp: Date.now(),
          }, ...prev].slice(0, 15);
      });

    }
  }, [setRecommendedInterventions]);

  const latestMetrics = useMemo((): Metrics => {
    if (!analysis || !analysis.emotions || analysis.emotions.length === 0) {
      return { primaryEmotion: null, stress: null, focus: null, mood: null, wellBeing: null, timestamp: null };
    }
    
    const primaryEmotion = [...analysis.emotions].sort((a, b) => b.score - a.score)[0];
    const getScore = (label: string) => analysis.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score;

    const stress = getScore("Anxiety") || getScore("Emotional Distress") || null;
    const focus = null; // No "Focus" emotion
    
    const negativeEmotions: EmotionLabel[] = ["Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"];
      
    const moodScore = (100 - (analysis.emotions
      .filter(e => negativeEmotions.includes(e.label as EmotionLabel))
      .reduce((acc, e) => acc + e.score, 0) / (analysis.emotions.filter(e => negativeEmotions.includes(e.label as EmotionLabel)).length || 1))
     ) || 50;

    const wellBeing = (100 - (stress ?? 0) + moodScore) / 2;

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
    
    const matchedInterventions = recommendations.map(recText => {
      const found = allInterventions.find(iv => recText.toLowerCase().includes(iv.title.toLowerCase()));
      return found;
    }).filter((item): item is Intervention => !!item);
    
    // Remove duplicates
    const uniqueInterventions = Array.from(new Set(matchedInterventions.map(a => a.id)))
        .map(id => {
            return matchedInterventions.find(a => a.id === id) as Intervention
        });
        
    return uniqueInterventions.slice(0, 4);

  }, [recommendations]);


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
