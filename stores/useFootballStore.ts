import { create } from 'zustand';
import { Fixture, MotdResult, StandingEntry } from '@/types/football';
import { fetchTodayFixtures, getTodayDate } from '@/services/api';
import { computeMotd } from '@/services/motd';

interface FootballState {
  fixtures: Fixture[];
  motd: MotdResult | null;
  standings: StandingEntry[][];
  isLoadingFixtures: boolean;
  isLoadingStandings: boolean;
  error: string | null;
  lastFetchedDate: string | null;
  fetchToday: () => Promise<void>;
  setStandings: (groups: StandingEntry[][]) => void;
  setLoadingStandings: (v: boolean) => void;
}

export const useFootballStore = create<FootballState>((set, get) => ({
  fixtures: [],
  motd: null,
  standings: [],
  isLoadingFixtures: false,
  isLoadingStandings: false,
  error: null,
  lastFetchedDate: null,

  fetchToday: async () => {
    const today = getTodayDate();
    if (get().lastFetchedDate === today && get().fixtures.length > 0) return;

    set({ isLoadingFixtures: true, error: null });
    try {
      const fixtures = await fetchTodayFixtures();
      const motd = computeMotd(fixtures);
      set({ fixtures, motd, isLoadingFixtures: false, lastFetchedDate: today });
    } catch (e: any) {
      set({ isLoadingFixtures: false, error: e?.message ?? 'Failed to load fixtures' });
    }
  },

  setStandings: (groups) => set({ standings: groups, isLoadingStandings: false }),
  setLoadingStandings: (v) => set({ isLoadingStandings: v }),
}));
