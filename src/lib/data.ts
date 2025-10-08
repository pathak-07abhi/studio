export const astronaut = {
  name: 'Cmdr. Eva Rostova',
  missionId: 'HERA-X-24',
  role: 'Mission Commander',
  email: 'eva.rostova@esa.int',
  avatarId: 'user-avatar'
};

export const wellBeingData = [
  { date: 'Day 1', Stress: 20, Focus: 85, Mood: 75 },
  { date: 'Day 2', Stress: 25, Focus: 80, Mood: 70 },
  { date: 'Day 3', Stress: 30, Focus: 75, Mood: 65 },
  { date: 'Day 4', Stress: 22, Focus: 88, Mood: 80 },
  { date: 'Day 5', Stress: 18, Focus: 90, Mood: 85 },
  { date: 'Day 6', Stress: 35, Focus: 70, Mood: 60 },
  { date: 'Day 7', Stress: 28, Focus: 82, Mood: 78 },
];

export const activityFeed: { id: number; type: string; title: string; description: string; timestamp: string; icon: string; }[] = [
    { id: 1, type: 'intervention', title: 'Breathing Exercise Completed', description: '5-minute box breathing session.', timestamp: '2 hours ago', icon: 'Wind' },
    { id: 2, type: 'log', title: 'Video Log #3 Recorded', description: 'Weekly check-in with ground control.', timestamp: '8 hours ago', icon: 'Video' },
    { id: 3, type: 'alert', title: 'Elevated Stress Detected', description: 'AI detected signs of elevated stress.', timestamp: 'Yesterday', icon: 'ShieldAlert' },
    { id: 4, type: 'report', title: 'Weekly Report Generated', description: 'Psychological assessment sent to ground team.', timestamp: 'Yesterday', icon: 'FileText' },
    { id: 5, type: 'intervention', title: 'Mindfulness Session', description: '10-minute guided mindfulness.', timestamp: '2 days ago', icon: 'BrainCircuit' },
];

export const interventions = [
  { id: 'breathing', title: 'Breathing Exercises', description: 'Guided sessions to calm your nervous system.', icon: 'Wind', imageId: 'intervention-breathing' },
  { id: 'grounding', title: 'Grounding Techniques', description: 'Reconnect with the present moment.', icon: 'Anchor', imageId: 'intervention-grounding' },
  { id: 'mindfulness', title: 'Mindfulness Activities', description: 'Cultivate awareness and reduce stress.', icon: 'BrainCircuit', imageId: 'intervention-mindfulness' },
  { id: 'positive-psychology', title: 'Positive Psychology', description: 'Focus on strengths and positive experiences.', icon: 'Sparkles', imageId: 'intervention-positive-psychology' },
];
