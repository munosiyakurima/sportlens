import axios from 'axios';
import { API_FOOTBALL_BASE, API_FOOTBALL_KEY, WC_LEAGUE_ID, WC_SEASON } from '@/constants/Config';
import { Fixture, TeamStatistics, StandingEntry } from '@/types/football';

const client = axios.create({
  baseURL: API_FOOTBALL_BASE,
  headers: {
    'x-rapidapi-key': API_FOOTBALL_KEY,
    'x-rapidapi-host': 'api-football-v1.p.rapidapi.com',
  },
});

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export async function fetchFixturesByDate(date: string): Promise<Fixture[]> {
  const { data } = await client.get('/fixtures', {
    params: { league: WC_LEAGUE_ID, season: WC_SEASON, date },
  });
  return (data.response ?? []) as Fixture[];
}

export async function fetchTodayFixtures(): Promise<Fixture[]> {
  return fetchFixturesByDate(getTodayDate());
}

export async function fetchLiveFixtures(): Promise<Fixture[]> {
  const { data } = await client.get('/fixtures', {
    params: { league: WC_LEAGUE_ID, season: WC_SEASON, live: 'all' },
  });
  return (data.response ?? []) as Fixture[];
}

export async function fetchFixtureStatistics(fixtureId: number): Promise<TeamStatistics[]> {
  const { data } = await client.get('/fixtures/statistics', {
    params: { fixture: fixtureId },
  });
  return (data.response ?? []) as TeamStatistics[];
}

export async function fetchStandings(): Promise<StandingEntry[][]> {
  const { data } = await client.get('/standings', {
    params: { league: WC_LEAGUE_ID, season: WC_SEASON },
  });
  const leagueData = data.response?.[0]?.league;
  return (leagueData?.standings ?? []) as StandingEntry[][];
}
