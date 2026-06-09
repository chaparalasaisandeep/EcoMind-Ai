/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  ageGroup: string;
  occupation: string;
  locationType: 'urban' | 'suburban' | 'rural';
  budgetLevel: 'modest' | 'moderate' | 'premium';
  sustainabilityGoals: string[];
  transportationHabits: string[];
  foodPreferences: string[];
  baselineTarget: number; // custom daily CO2 target in kg (e.g., standard is 15kg per day)
}

export type ActivityCategory = 'transportation' | 'electricity' | 'food' | 'shopping' | 'travel';

export interface ActivityLog {
  id: string;
  date: string; // YYYY-MM-DD format
  category: ActivityCategory;
  value: number; // pure numeric value input
  subType: string; // specific type matching carbon indices (e.g. Gasoline Car, Veg Diet)
  co2Emissions: number; // calculated CO2 in kg
  notes?: string;
}

export interface PlanObjective {
  id: string;
  title: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'pending' | 'completed';
}

export interface WeeklySustainabilityPlan {
  generatedAt: string;
  focusArea: string;
  objectives: PlanObjective[];
  aiSummary: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
  category: ActivityCategory;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface EcoScore {
  points: number;
  level: number;
  streak: number;
  lastActiveDate?: string;
  challenges: Challenge[];
  achievements: Achievement[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface DashboardStats {
  totalCo2: number; // total co2 this period
  dailyAverage: number;
  targetDaily: number;
  categoryBreakdown: { name: string; value: number; color: string }[];
  streak: number;
  streakActive: boolean;
  hotspots: { category: ActivityCategory; percentage: number; level: 'high' | 'medium' | 'low'; description: string }[];
  weeklyChallenges: Challenge[];
  unlockedAchievements: Achievement[];
}

export type ViewType = 'dashboard' | 'logging' | 'coach' | 'profile' | 'awards';
