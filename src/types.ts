export type SubjectId = 'Math' | 'Physics' | 'Chemistry' | 'Programming' | string;

export interface Subject {
  id: SubjectId;
  name: string; // e.g. "數學", "物理", "化學", "程式設計"
  color: string; // Tailwind class background
  textColor: string; // Tailwind class text color
  borderColor: string; // Tailwind class border
  icon: string; // Lucide icon name
  isCustom?: boolean;
}

export interface StudyLog {
  id: string;
  subject: string; // Name of subject
  duration: number; // focused minutes
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "09:30"
  endTime: string; // e.g. "10:15"
  goal: string; // e.g. "完成微積分第三章習題"
  notes: string; // focus notes
  completed: boolean; // finished successfully or skipped
  aiCritique?: string; // AI review feedback
}

export type AppTheme = "dark" | "light" | "aurora";

export interface AppSettings {
  profileName: string;
  profileTier: string; // e.g. "專業學習尊榮版"
  profileEmail: string;
  registeredDate: string;
  defaultFocusDuration: number; // 5 to 120
  defaultBreakDuration: number; // 1 to 60
  autoNextRound: boolean;
  soundEnabled: boolean;
  aiReviewEnabled: boolean;
  theme: AppTheme;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  timestamp: string;
}
