
export type Intervention = {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageId: string;
}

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

export const interventions: Intervention[] = [
  { id: 'breathing-exercises', title: 'Breathing Exercises', description: 'Guided sessions to calm your nervous system.', icon: 'Wind', imageId: 'intervention-breathing' },
  { id: 'grounding-techniques', title: 'Grounding Techniques', description: 'Reconnect with the present moment.', icon: 'Anchor', imageId: 'intervention-grounding' },
  { id: 'mindfulness-activities', title: 'Mindfulness Activities', description: 'Cultivate awareness and reduce stress.', icon: 'BrainCircuit', imageId: 'intervention-mindfulness' },
  { id: 'positive-psychology', title: 'Positive Psychology', description: 'Focus on strengths and positive experiences.', icon: 'Sparkles', imageId: 'intervention-positive-psychology' },
];

export const interventionCategories = [
  {
    id: 'breathing',
    title: 'Breathing Exercises',
    description: 'Guided sessions to regulate your nervous system and promote calmness.',
    sessions: [
      { id: 'box-breathing', title: 'Box Breathing', description: 'A simple technique to focus the mind.', icon: 'Wind', imageId: 'intervention-breathing-box', notes: ['Inhale for 4s', 'Hold for 4s', 'Exhale for 4s', 'Hold for 4s'] },
      { id: '4-7-8-breathing', title: '4-7-8 Breathing', description: 'A relaxing breath for sleep and anxiety.', icon: 'Waves', imageId: 'intervention-breathing-478', notes: ['Inhale for 4s', 'Hold for 7s', 'Exhale for 8s'] },
      { id: 'diaphragmatic-breathing', title: 'Belly Breathing', description: 'Engage your diaphragm for deep relaxation.', icon: 'Wind', imageId: 'intervention-breathing-diaphragmatic', notes: ['Hand on belly', 'Breathe deep', 'Feel belly rise'] },
      { id: 'alternate-nostril', title: 'Alternate Nostril', description: 'Balance brain hemispheres and calm the mind.', icon: 'Wind', imageId: 'intervention-breathing-alternate-nostril', notes: ['Close one nostril', 'Inhale, then switch', 'Exhale, then switch'] },
    ]
  },
  {
    id: 'mindfulness',
    title: 'Mindfulness Activities',
    description: 'Cultivate awareness and reduce stress by focusing on the present moment.',
    sessions: [
      { id: 'body-scan', title: 'Body Scan', description: 'Bring awareness to physical sensations.', icon: 'BrainCircuit', imageId: 'intervention-mindfulness-body-scan', notes: ['Focus on toes', 'Move up the body', 'Notice sensations'] },
      { id: 'mindful-observation', title: 'Mindful Observation', description: 'Focus on a single object to train attention.', icon: 'Leaf', imageId: 'intervention-mindfulness-observation', notes: ['Pick an object', 'Observe details', 'Without judgment'] },
      { id: 'loving-kindness', title: 'Loving-Kindness', description: 'Cultivate feelings of warmth and kindness.', icon: 'Sparkles', imageId: 'intervention-mindfulness-kindness', notes: ['Wish yourself well', 'Extend to others', 'Feel the warmth'] },
      { id: 'mindful-walking', title: 'Mindful Walking', description: 'Pay attention to the movement of your body.', icon: 'Activity', imageId: 'intervention-mindfulness-walking', notes: ['Feel your feet', 'Notice the motion', 'Sync with breath'] },
    ]
  },
  {
    id: 'positive-psychology',
    title: 'Positive Psychology',
    description: 'Exercises designed to cultivate positive feelings, behaviors, and thoughts.',
    sessions: [
      { id: 'gratitude-journal', title: 'Gratitude Journal', description: 'Note things you are grateful for.', icon: 'Sun', imageId: 'intervention-positive-psychology-gratitude', notes: ['List 3-5 things', 'Be specific', 'Feel the gratitude'] },
      { id: 'three-good-things', title: 'Three Good Things', description: 'Recall three positive events of your day.', icon: 'Sparkles', imageId: 'intervention-positive-psychology-three-things', notes: ['Recall your day', 'Identify three positives', 'Reflect on why'] },
      { id: 'best-possible-self', title: 'Best Possible Self', description: 'Visualize your future successes.', icon: 'Sparkles', imageId: 'intervention-positive-psychology-best-self', notes: ['Imagine your future', 'Write in detail', 'Focus on feelings'] },
      { id: 'savoring-the-moment', title: 'Savoring the Moment', description: 'Focus on and enjoy a positive experience.', icon: 'Sun', imageId: 'intervention-positive-psychology-savoring', notes: ['Engage all senses', 'Share with others', 'Stay in the moment'] },
    ]
  },
   {
    id: 'grounding',
    title: 'Grounding Techniques',
    description: 'Reconnect with the present moment when feeling overwhelmed.',
    sessions: [
      { id: '5-4-3-2-1-technique', title: '5-4-3-2-1 Senses', description: 'Use your five senses to ground yourself.', icon: 'Anchor', imageId: 'intervention-grounding-54321', notes: ['5 things you see', '4 things you feel', '3 things you hear', '2 things you smell', '1 thing you taste'] },
      { id: 'chair-grounding', title: 'Chair Grounding', description: 'Feel the connection of your body to your chair.', icon: 'Anchor', imageId: 'intervention-grounding-chair', notes: ['Sit comfortably', 'Feel your feet on floor', 'Notice the support'] },
      { id: 'muscle-relaxation', title: 'Progressive Muscle Relaxation', description: 'Tense and release muscle groups to relax.', icon: 'Activity', imageId: 'intervention-grounding-muscle', notes: ['Tense for 5s', 'Release for 10s', 'Work through body'] },
      { id: 'comfort-object', title: 'Holding a Comfort Object', description: 'Focus on the texture and feel of an object.', icon: 'Star', imageId: 'intervention-grounding-object', notes: ['Hold the object', 'Focus on its texture', 'Notice its weight'] },
    ]
  }
];
