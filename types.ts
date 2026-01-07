
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  NONE = 'NONE'
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  hint: string;
  topic: string;
}

export interface GameLevel {
  id: string;
  title: string;
  questions: Question[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface Worksheet {
  id: string;
  title: string;
  subject: string;
  questions: Question[];
  createdAt: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  criteria: string;
  color: string;
}

export interface Title {
  id: string;
  name: string;
  minPoints: number;
}

export interface TopicStat {
  attempted: number;
  correct: number;
  totalAvailable: number; // Sum of all questions encountered in this topic
}

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  gender?: 'Male' | 'Female' | 'Non-binary' | 'Other' | 'Prefer not to say';
  profilePicture?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  totalScore: number;
  badges: string[];
  equippedBadgeId?: string;
  completedLevels: string[];
  completedWorksheets: string[];
  role: UserRole;
  isFirstTime: boolean;
  // Progress Tracking
  topicStats: Record<string, TopicStat>;
}

export interface AvatarConfig {
  bodyColor: string;
  visorColor: string;
  auraColor: string;
  accessory: 'none' | 'antenna' | 'halo' | 'wings';
  trailEffect: boolean;
  glowIntensity: number;
}
