export interface FixtureStatus {
  long: string;
  short: string;
  elapsed: number | null;
}

export interface FixtureInfo {
  id: number;
  referee: string | null;
  timezone: string;
  date: string;
  timestamp: number;
  periods: { first: number | null; second: number | null };
  venue: { id: number | null; name: string | null; city: string | null };
  status: FixtureStatus;
}

export interface LeagueInfo {
  id: number;
  name: string;
  country: string;
  logo: string;
  flag: string | null;
  season: number;
  round: string;
}

export interface TeamInfo {
  id: number;
  name: string;
  logo: string;
  winner: boolean | null;
}

export interface GoalsInfo {
  home: number | null;
  away: number | null;
}

export interface HalfScore {
  home: number | null;
  away: number | null;
}

export interface ScoreInfo {
  halftime: HalfScore;
  fulltime: HalfScore;
  extratime: HalfScore;
  penalty: HalfScore;
}

export interface Fixture {
  fixture: FixtureInfo;
  league: LeagueInfo;
  teams: {
    home: TeamInfo;
    away: TeamInfo;
  };
  goals: GoalsInfo;
  score: ScoreInfo;
}

export interface StatisticValue {
  type: string;
  value: string | number | null;
}

export interface TeamStatistics {
  team: {
    id: number;
    name: string;
    logo: string;
  };
  statistics: StatisticValue[];
}

export interface StandingEntry {
  rank: number;
  team: { id: number; name: string; logo: string };
  points: number;
  goalsDiff: number;
  group: string;
  form: string | null;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
}

export interface MotdResult {
  fixture: Fixture;
  score: number;
  signals: string[];
}
