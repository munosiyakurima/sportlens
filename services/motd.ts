import { Fixture, MotdResult } from '@/types/football';

const LIVE_STATUSES = new Set(['1H', '2H', 'ET', 'BT', 'P', 'INT']);
const FINISHED_STATUSES = new Set(['FT', 'AET', 'PEN']);

function getStageBonus(round: string): { bonus: number; label: string | null } {
  const r = round.toLowerCase();
  if (r.includes('final') && !r.includes('semi') && !r.includes('quarter')) return { bonus: 60, label: 'The Final' };
  if (r.includes('semi-final') || r.includes('semi final')) return { bonus: 40, label: 'Semi-Final' };
  if (r.includes('quarter')) return { bonus: 30, label: 'Quarter-Final' };
  if (r.includes('round of 16') || r.includes('last 16')) return { bonus: 20, label: 'Round of 16' };
  return { bonus: 0, label: null };
}

export function scoreMatch(fixture: Fixture): { score: number; signals: string[] } {
  const status = fixture.fixture.status.short;
  if (!FINISHED_STATUSES.has(status) && !LIVE_STATUSES.has(status)) {
    return { score: 0, signals: [] };
  }

  const signals: string[] = [];
  let score = 0;

  const home = fixture.goals.home ?? 0;
  const away = fixture.goals.away ?? 0;
  const totalGoals = home + away;
  const margin = Math.abs(home - away);

  // Goals
  score += totalGoals * 5;
  if (totalGoals >= 4) signals.push(`${totalGoals} goals`);

  // Tight finish
  if (totalGoals >= 2 && margin === 1) {
    score += 12;
    signals.push('One-goal game');
  }

  // Draw (extra tension)
  if (margin === 0 && totalGoals >= 2) {
    score += 8;
  }

  // Comeback: losing at HT → winning at FT
  const htHome = fixture.score.halftime.home ?? 0;
  const htAway = fixture.score.halftime.away ?? 0;
  const ftHome = fixture.score.fulltime.home ?? home;
  const ftAway = fixture.score.fulltime.away ?? away;

  const homeComeback = htHome < htAway && ftHome > ftAway;
  const awayComeback = htAway < htHome && ftAway > ftHome;
  if (homeComeback || awayComeback) {
    score += 25;
    signals.push('Comeback win');
  }

  // Extra time / penalties
  if (fixture.score.extratime.home !== null) {
    score += 20;
    signals.push('Extra time');
  }
  if (fixture.score.penalty.home !== null) {
    score += 15;
    signals.push('Penalties');
  }

  // Knockout stage bonus
  const { bonus, label } = getStageBonus(fixture.league.round);
  if (bonus > 0) {
    score += bonus;
    if (label) signals.push(label);
  }

  return { score, signals };
}

export function computeMotd(fixtures: Fixture[]): MotdResult | null {
  let best: MotdResult | null = null;

  for (const fixture of fixtures) {
    const { score, signals } = scoreMatch(fixture);
    if (score > 0 && (!best || score > best.score)) {
      best = { fixture, score, signals };
    }
  }

  return best;
}
