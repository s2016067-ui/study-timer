import { Subject, StudyLog, AppSettings } from "../types";

// Standard pre-defined academic subjects
export const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: "Math",
    name: "數學",
    color: "bg-amber-500/10",
    textColor: "text-amber-500",
    borderColor: "border-amber-500/30",
    icon: "Calculator"
  },
  {
    id: "Physics",
    name: "物理",
    color: "bg-blue-500/10",
    textColor: "text-blue-500",
    borderColor: "border-blue-500/30",
    icon: "Atom"
  },
  {
    id: "Chemistry",
    name: "化學",
    color: "bg-emerald-500/10",
    textColor: "text-emerald-500",
    borderColor: "border-emerald-500/30",
    icon: "FlaskConical"
  },
  {
    id: "Programming",
    name: "程式設計",
    color: "bg-purple-500/10",
    textColor: "text-purple-500",
    borderColor: "border-purple-500/30",
    icon: "Code"
  }
];

// Helper to play a beautiful, zen-like focus-ending sound
export function playZenChime() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    
    // Play warm chime (Sine-wave overlay with subtle FM vibe)
    const playTone = (freq: number, start: number, duration: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(start);
      osc.stop(start + duration + 0.1);
    };

    // Elegant ascending arpeggio chord (E major vibe)
    playTone(523.25, now, 1.2, 0.4); // C5
    playTone(659.25, now + 0.15, 1.5, 0.3); // E5
    playTone(783.99, now + 0.3, 1.8, 0.2); // G5
    playTone(1046.50, now + 0.45, 2.2, 0.15); // C6
  } catch (e) {
    console.warn("Unable to play zen ringer:", e);
  }
}

// Generates some high-fidelity past focus logs dating back through the week relative to Tue Jun 9, 2026.
export const getInitialHistoryLogs = (): StudyLog[] => {
  return [
    {
      id: "log-1",
      subject: "數學",
      duration: 50,
      date: "2026-06-08", // Monday
      startTime: "09:00",
      endTime: "09:50",
      goal: "複習微積分極限與連續性定理",
      notes: "已把課本例題全部算過一遍，並且理解夾擠定理的圖形意義。",
      completed: true,
      aiCritique: "【StudyTime AI 深入點評】\n本次微積分極限複習主題非常聚焦。極限概念是近代動力與變率的核心。你算完了所有課本例題，落實度非常高！\n💡 **認知建議**：下次進到導數階段時，可以試著先不看例題解答自證公式。在 50 分鐘的專注尾聲中加入一個「2分鐘白紙默讀法」，把看過的公理默寫在便籤紙上，能快速鞏固長期記憶！"
    },
    {
      id: "log-2",
      subject: "程式設計",
      duration: 60,
      date: "2026-06-08", // Monday
      startTime: "14:00",
      endTime: "15:00",
      goal: "刷 LeetCode 雙指標題型與鏈結串列",
      notes: "完成了 3 道 Medium 題，包含三數之和。對邊界條件還是有點不熟。",
      completed: true,
      aiCritique: "【StudyTime AI 深入點評】\n在 60 分鐘內解決 3 道 Medium 機算題，效率卓越。對於三數之和與雙指標，核心在於左右邊界的收縮條件。\n💡 **下步行動**：若遇到指針越界等邊界漏洞，建議搭配手繪追蹤，或者嘗試將題目的遞迴樹繪製出來。下次回合可安排「15分鐘邊界專題測驗」，可直接觸發我的出了個考題功能！"
    },
    {
      id: "log-3",
      subject: "物理",
      duration: 45,
      date: "2026-06-05", // Friday
      startTime: "10:30",
      endTime: "11:15",
      goal: "理解狹義相對論時間膨脹公式推導",
      notes: "看了愛因斯坦光鐘的思想實驗。公式推導完成了，但時間膨脹的直覺很不習慣。",
      completed: true,
      aiCritique: "【StudyTime AI 深入點評】\n物理思想實驗是培養物理直覺的聖地！光鐘實驗的推導重點在於光速恆定。\n💡 **直覺微調**：時間膨脹是時空架構的一體兩面。建議你可以透過洛倫茲變換的時空圖進行幾何理解。下次回合可以專注於多普勒效應，將更生活化！"
    },
    {
      id: "log-4",
      subject: "化學",
      duration: 35,
      date: "2026-06-06", // Saturday
      startTime: "16:00",
      endTime: "16:35",
      goal: "背誦有機化學官能基與異構物命名",
      notes: "背了醚、酮、醛、酯的結構，中途分心去看手機所以按了預配的中止。",
      completed: false,
      aiCritique: "【StudyTime AI 改進點評】\n本回合雖未完全拉長，但你背誦並記錄了醚、酮、醛、酯的結構，仍有扎實的產出！心流阻斷往往和注意力周期的疲勞、或多巴胺的干擾（看手機）有關。\n💡 **防中斷策略**：背誦是有力記憶工作，下次可以把學習單位調小成了「25分鐘番茄鐘」，縮短專注跨度以抗衡看手機的衝動！"
    },
    {
      id: "log-5",
      subject: "程式設計",
      duration: 40,
      date: "2026-06-07", // Sunday
      startTime: "11:00",
      endTime: "11:40",
      goal: "開發 React custom Hook 以優化計時器邏輯",
      notes: "遇到了 useEffect 閉包過期問題。透過 useRef 完美解決了！",
      completed: true,
      aiCritique: "【StudyTime AI 深入點評】\n極好的開發實務！React 閉包問題是 Hooks 實例中的經典深水區，利用 useRef 鎖定最新 Ref state 確實是最優解。\n💡 **專業擴展**：這種基於 Mutable Ref 的同步手法，能隔絕渲染批處理（batching）產生的滯後現象。非常適合將此手法撰寫在技術讀書筆記中！"
    },
    {
      id: "log-6",
      subject: "數學",
      duration: 25,
      date: "2026-06-09", // Tuesday (today)
      startTime: "09:00",
      endTime: "09:25",
      goal: "解 3 題機率與分佈的期望值例題",
      notes: "順利解完。大數法則和中心極限定理的物理基礎好像懂了。",
      completed: true,
      aiCritique: "【StudyTime AI 深入點評】\n25分鐘，快速解決 3 題期望值例題，落實率滿分！中心極限定理是機率學最美的皇冠之一（Independent random variables converge to normal distribution）。\n💡 **進階建議**：下次回合試著探索「變異數（Variance）」的疊加性在獨立隨機變數下的物理涵義！"
    }
  ];
};

export const DEFAULT_SETTINGS: AppSettings = {
  profileName: "哈佛學霸精進中",
  profileTier: "專業學習尊榮版",
  profileEmail: "studytime_user@aistudio.com",
  registeredDate: "2026-06-01",
  defaultFocusDuration: 25,
  defaultBreakDuration: 5,
  autoNextRound: false,
  soundEnabled: true,
  aiReviewEnabled: true,
  theme: "dark"
};
