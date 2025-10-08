
"use client";

import { createContext, useContext, useState, ReactNode, useMemo, useCallback, useRef } from 'react';
import type { DetectEmotionOutput } from '@/ai/flows/detect-emotion';
import { interventions as allInterventions, Intervention } from '@/lib/data';
import { simulationData } from '@/lib/simulation-data';
import { getInterventionRecommendations } from '@/ai/flows/adaptive-intervention-recommendations';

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
  recommendedInterventions: Intervention[];
  isSimulating: boolean;
  startSimulation: () => void;
  stopSimulation: () => void;
}

const RealtimeDataContext = createContext<RealtimeDataContextType | undefined>(undefined);

const HISTORY_LENGTH = 30; // Keep the last 30 data points
const SIMULATION_INTERVAL = 5000; // 5 seconds

export function RealtimeDataProvider({ children }: { children: ReactNode }) {
  const [analysis, setAnalysisState] = useState<DetectEmotionOutput | null>(null);
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [activityFeed, setActivityFeed] = useState<Activity[]>([]);
  const [sessionLog, setSessionLog] = useState<SessionLogEntry[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  
  const [isSimulating, setIsSimulating] = useState(false);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const simulationIndexRef = useRef(0);

  const setAnalysis = useCallback((data: DetectEmotionOutput | null) => {
    setAnalysisState(data);

    if (data && data.emotions && data.emotions.length > 0) {
      const getScore = (label: string) => data.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score || 0;
      
      const negativeEmotions: EmotionLabel[] = ["Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"];
      
      const stressScore = getScore("Anxiety") || getScore("Stress") || getScore("Emotional Distress");
      const focusScore = 100 - stressScore; // Simple inverse correlation for focus
      
      const moodScore = (100 - (data.emotions
        .filter(e => negativeEmotions.includes(e.label as EmotionLabel))
        .reduce((acc, e) => acc + e.score, 0) / (data.emotions.filter(e => negativeEmotions.includes(e.label as EmotionLabel)).length || 1)
      )) || 50;
      
      if (stressScore > 75) {
        setActivityFeed(prev => {
            const lastActivity = prev[0];
            if(lastActivity?.type === 'alert' && lastActivity.title.includes('High Stress Detected')){
                return prev;
            }
            return [{
                id: Date.now().toString(),
                type: 'alert',
                title: 'High Stress Detected',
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
          const topThreeEmotions = [...data.emotions].sort((a, b) => b.score - a.score).slice(0, 3);
          return [{
              id: Date.now().toString(),
              emotions: topThreeEmotions,
              timestamp: Date.now(),
          }, ...prev].slice(0, 15);
      });

    } else if (data === null) {
      setHistory([]);
      setSessionLog([]);
    }
  }, []);

  const startSimulation = useCallback(() => {
    if (isSimulating) return;
    setIsSimulating(true);
    simulationIndexRef.current = 0;
    
    const runStep = () => {
      const data = simulationData[simulationIndexRef.current];
      setAnalysis(data);
      simulationIndexRef.current = (simulationIndexRef.current + 1) % simulationData.length;
    };
    
    runStep(); // Initial step
    simulationIntervalRef.current = setInterval(runStep, SIMULATION_INTERVAL);
  }, [isSimulating, setAnalysis]);

  const stopSimulation = useCallback(() => {
    setIsSimulating(false);
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setAnalysis(null);
  }, []);


  const latestMetrics = useMemo((): Metrics => {
    if (!analysis || !analysis.emotions || analysis.emotions.length === 0) {
      return { primaryEmotion: null, stress: null, focus: null, mood: null, wellBeing: null, timestamp: null };
    }
    
    const primaryEmotion = [...analysis.emotions].sort((a, b) => b.score - a.score)[0];
    const getScore = (label: string) => analysis.emotions.find(e => e.label.toLowerCase() === label.toLowerCase())?.score;

    const stress = getScore("Anxiety") || getScore("Emotional Distress") || null;
    const focus = stress ? 100 - stress : null;
    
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
    if (!latestMetrics.primaryEmotion || !latestMetrics.stress || latestMetrics.stress < 50) {
      return allInterventions.slice(0, 4);
    }
    
    const emotionLabel = latestMetrics.primaryEmotion.label;
    
    if (emotionLabel.toLowerCase().includes('stress') || emotionLabel.toLowerCase().includes('anxiety')) {
      return [
        allInterventions.find(i => i.id === 'breathing-exercises'),
        allInterventions.find(i => i.id === 'grounding-techniques'),
        allInterventions.find(i => i.id === 'mindfulness-activities'),
        allInterventions.find(i => i.id === 'positive-psychology'),
      ].filter(Boolean) as Intervention[];
    }
    if (emotionLabel.toLowerCase().includes('sad') || emotionLabel.toLowerCase().includes('depression')) {
        return [
            allInterventions.find(i => i.id === 'positive-psychology'),
            allInterventions.find(i => i.id === 'mindfulness-activities'),
            allInterventions.find(i => i.id === 'breathing-exercises'),
            allInterventions.find(i => i.id === 'grounding-techniques'),
        ].filter(Boolean) as Intervention[];
    }
    
    return allInterventions.slice(0, 4);
  }, [latestMetrics.primaryEmotion, latestMetrics.stress]);


  const value = {
    analysis,
    setAnalysis,
    latestMetrics,
    history,
    activityFeed,
    sessionLog,
    hasMonitoringData: history.length > 0,
    recommendedInterventions,
    isSimulating,
    startSimulation,
    stopSimulation,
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
