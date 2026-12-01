import { create } from 'zustand';

export type WineLevel = 'debutant' | 'amateur' | 'passionne' | 'expert';
export type WineStyle = 'rouge' | 'blanc' | 'rose' | 'bulles';

export interface LessonProgress {
  step: number;
  score: number;
  completed: boolean;
  startedAt: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
  wineLevel: WineLevel;
  favoriteStyles: WineStyle[];
  favoriteRegions: string[];
  xp: number;
  streak: number;
  drops: number;
  lastActivityDate?: string | null;
  streakMilestones: number[];
  onboardingCompleted: boolean;
  notifOnboardingDone: boolean;
  currentLessonId?: string;
  lessonsCompleted: string[];
  isPremium: boolean;
  isAdmin?: boolean;
  banned?: boolean;
  restrictedUntil?: string | null;
  lessonProgress: Record<string, LessonProgress>;
  examBadges: Record<string, { stars: number; passed: boolean; date: string }>;
}

interface UserState {
  profile: UserProfile | null;
  isAuthenticated: boolean;
  onboardingStep: number;

  // Animation gouttes — global, persiste à travers les navigations
  dropAnimVisible: boolean;
  dropAnimTotal: number;
  showDropAnim: (total: number) => void;
  hideDropAnim: () => void;

  // Deep link notification → post à mettre en avant dans le feed
  highlightPostId: string | null;
  setHighlightPostId: (id: string | null) => void;

  // Actions
  setProfile: (profile: UserProfile) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  setAuthenticated: (value: boolean) => void;
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  isAuthenticated: false,
  onboardingStep: 0,
  dropAnimVisible: false,
  dropAnimTotal: 0,

  showDropAnim: (total) => set({ dropAnimVisible: true, dropAnimTotal: total }),
  hideDropAnim: () => set({ dropAnimVisible: false }),

  highlightPostId: null,
  setHighlightPostId: (id) => set({ highlightPostId: id }),

  setProfile: (profile) => set({ profile }),

  updateProfile: (partial) =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, ...partial } : null,
    })),

  setAuthenticated: (value) => set({ isAuthenticated: value }),

  setOnboardingStep: (step) => set({ onboardingStep: step }),

  completeOnboarding: () =>
    set((state) => ({
      profile: state.profile
        ? { ...state.profile, onboardingCompleted: true }
        : null,
      onboardingStep: 3,
    })),

  logout: () =>
    set({
      profile: null,
      isAuthenticated: false,
      onboardingStep: 0,
      dropAnimVisible: false,
    }),
}));
