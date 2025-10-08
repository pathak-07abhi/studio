
import type { DetectEmotionOutput } from '@/ai/flows/detect-emotion';

export const simulationData: DetectEmotionOutput[] = [
  {
    emotions: [
      { label: "Calm", score: 85 },
      { label: "Focus", score: 70 },
      { label: "Anxiety", score: 10 },
      { label: "Irritability", score: 5 },
    ],
    overallConfidence: 95,
  },
  {
    emotions: [
      { label: "Calm", score: 70 },
      { label: "Focus", score: 65 },
      { label: "Anxiety", score: 15 },
      { label: "Irritability", score: 8 },
      { label: "Stress", score: 20 },
    ],
    overallConfidence: 92,
  },
  {
    emotions: [
      { label: "Anxiety", score: 45 },
      { label: "Stress", score: 55 },
      { label: "Irritability", score: 30 },
      { label: "Focus", score: 40 },
    ],
    overallConfidence: 88,
  },
  {
    emotions: [
      { label: "Anxiety", score: 78 },
      { label: "Emotional Distress", score: 60 },
      { label: "Stress", score: 80 },
      { label: "Irritability", score: 50 },
    ],
    overallConfidence: 91,
  },
    {
    emotions: [
      { label: "Anxiety", score: 65 },
      { label: "Emotional Distress", score: 50 },
      { label: "Sadness", score: 40 },
      { label: "Focus", score: 20 },
    ],
    overallConfidence: 89,
  },
  {
    emotions: [
      { label: "Anxiety", score: 20 },
      { label: "Calm", score: 70 },
      { label: "Focus", score: 80 },
    ],
    overallConfidence: 94,
  },
    {
    emotions: [
      { label: "Depression", score: 60 },
      { label: "Loneliness", score: 75 },
      { label: "Sadness", score: 65 },
    ],
    overallConfidence: 85,
  },
   {
    emotions: [
      { label: "Homesickness", score: 80 },
      { label: "Loneliness", score: 70 },
      { label: "Sadness", score: 50 },
      { label: "Anxiety", score: 30 },
    ],
    overallConfidence: 88,
  },
  {
    emotions: [
      { label: "Calm", score: 90 },
      { label: "Focus", score: 85 },
      { label: "Content", score: 80 },
    ],
    overallConfidence: 96,
  },
];
