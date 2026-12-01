export interface Member {
  st_id: string;
  prefix: string;
  name: string;
  lname: string;
  dob: string;
  email: string;
  course: string;
}

export interface AssessmentLog {
  log_id: string;
  st_id: string;
  date_time: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  q5: number;
  q6: number;
  q7: number;
  total_score: number;
  result_text: string;
}

export type SeverityKey = 'normal' | 'mild' | 'moderate' | 'severe';

export interface SleepInterpretation {
  key: SeverityKey;
  label: string;
  shortLabel: string;
  resultText: string;
  scoreRange: string;
  emoji: string;
  secondaryEmojis: string[];
  summary: string;
  recommendations: string[];
  badgeBgClass: string;
  badgeTextClass: string;
  borderClass: string;
  barColorHex: string;
  ringColorHex: string;
  surfaceBgClass: string;
}

export interface AssessmentQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7';
  number: number;
  title: string;
  helperText: string;
}

export type AppView = 'dashboard' | 'assessment' | 'history' | 'auth';
