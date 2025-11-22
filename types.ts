export enum ActivityLevel {
  Sedentary = 'Sedentary (little or no exercise)',
  Light = 'Lightly active (light exercise 1-3 days/week)',
  Moderate = 'Moderately active (moderate exercise 3-5 days/week)',
  Active = 'Active (hard exercise 6-7 days/week)',
  VeryActive = 'Very active (very hard exercise & physical job)',
}

export enum Goal {
  Lose = 'Lose Weight',
  Maintain = 'Maintain Weight',
  Gain = 'Gain Muscle/Weight',
}

export enum Gender {
  Male = 'Male',
  Female = 'Female',
}

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  height: number; // cm
  weight: number; // kg
  activityLevel: ActivityLevel;
  goal: Goal;
  bmr: number;
  tdee: number; // Total Daily Energy Expenditure (Target Calories)
  dailyWaterGoal: number; // ml
}

export interface NutrientInfo {
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber?: number; // g
  sugar?: number; // g
}

export interface FoodEntry {
  id: string;
  name: string;
  timestamp: number;
  nutrients: NutrientInfo;
  type: 'image' | 'text';
  imageUrl?: string;
  description?: string;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  entries: FoodEntry[];
  waterIntake: number; // ml
}

export interface AppState {
  user: UserProfile | null;
  logs: Record<string, DayLog>; // Keyed by YYYY-MM-DD
  isAuthenticated: boolean;
}
