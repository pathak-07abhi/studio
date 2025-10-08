
import { DetectEmotionOutput } from "@/ai/flows/detect-emotion";

export const simulationData: DetectEmotionOutput[] = [
  {
    emotions: [
      { label: "Anxiety", score: 15 },
      { label: "Irritability", score: 10 },
      { label: "Loneliness", score: 5 },
    ],
    overallConfidence: 88.2,
  },
  {
    emotions: [
      { label: "Anxiety", score: 25 },
      { label: "Irritability", score: 20 },
      { label: "Emotional Distress", score: 10 },
    ],
    overallConfidence: 91.5,
  },
  {
    emotions: [
      { label: "Anxiety", score: 40 },
      { label: "Emotional Distress", score: 30 },
      { label: "Irritability", score: 25 },
      { label: "Depression", score: 10 },
    ],
    overallConfidence: 93.1,
  },
  {
    emotions: [
      { label: "Anxiety", score: 60 },
      { label: "Emotional Distress", score: 45 },
      { label: "Irritability", score: 35 },
      { label: "Depression", score: 20 },
      { label: "Homesickness", score: 15 },
    ],
    overallConfidence: 95.0,
  },
  {
    emotions: [
      { label: "Anxiety", score: 78 },
      { label: "Emotional Distress", score: 65 },
      { label: "Irritability", score: 50 },
      { label: "Depression", score: 30 },
      { label: "Loneliness", score: 25 },
    ],
    overallConfidence: 96.7,
  },
  {
    emotions: [
      { label: "Anxiety", score: 65 },
      { label: "Emotional Distress", score: 55 },
      { label: "Irritability", score: 40 },
      { label: "Depression", score: 25 },
    ],
    overallConfidence: 94.2,
  },
  {
    emotions: [
      { label: "Anxiety", score: 50 },
      { label: "Irritability", score: 30 },
      { label: "Mood Swings", score: 20 },
    ],
    overallConfidence: 92.8,
  },
  {
    emotions: [
      { label: "Anxiety", score: 35 },
      { label: "Homesickness", score: 20 },
      { label: "Loneliness", score: 15 },
    ],
    overallConfidence: 90.1,
  },
    {
    emotions: [
      { label: "Anxiety", score: 20 },
      { label: "Loneliness", score: 10 },
    ],
    overallConfidence: 89.3,
  },
  {
    emotions: [
      { label: "Anxiety", score: 10 },
      { label: "Irritability", score: 5 },
    ],
    overallConfidence: 87.6,
  },
];
