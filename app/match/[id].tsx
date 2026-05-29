import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  Image,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useFootballStore } from '@/stores/useFootballStore';
import { fetchFixtureStatistics } from '@/services/api';
import StatBar from '@/components/StatBar';
import Colors from '@/constants/Colors';
import { TeamStatistics, Fixture } from '@/types/football';

const STAT_KEYS = [
  'Ball Possession',
  'Shots on Goal',
  'Total Shots',
  'Blocked Shots',
  'Shots insidebox',
  'Corner Kicks',
  'Fouls',
  'Yellow Cards',
  'Red Cards',
  'Passes accurate',
  'Total passes',
  'Passes %',
  'expected_goals',
];

const STAT_LABELS: Record<string, string> = {
  'Ball Possession': 'Possession',
  'Shots on Goal': 'Shots on Target',
  'Total Shots': 'Total Shots',
  'Blocked Shots': 'Blocked Shots',
  'Shots insidebox': 'Shots Inside Box',
  'Corner Kicks': 'Corners',
  'Fouls': 'Fouls',
  'Yellow Cards': 'Yellow Cards',
  'Red Cards': 'Red Cards',
  'Passes accurate': 'Accurate Passes',
  'Total passes': 'Total Passes',
  'Passes %': 'Pass Accuracy',
  'expected_goals': 'xG',
};

function getStatValue(stats: TeamStatistics, key: string): string | number | null {
  return stats.statistics.find(s => s.type === key)?.value ?? null;
}

function ScoreHeader({ fixture }: { fixture: Fixture }) {
  const { teams, goals, fixture: fi, score } = fixture;
  const isLive = ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(fi.status.short);
  const isPen = fi.status.short === 'PEN';
  const isAet = fi.status.short === 'AET';

  return (
    <View style={styles.header}>
      <Text style={styles.round}>{fixture.league.round}</Text>

      <View style={styles.scoreRow}>
        {/* Home */}
        <View style={styles.teamCol}>
          <Image source={{ uri: teams.home.logo }} style={styles.teamLogo} />
          <Text style={styles.teamName} numberOfLines={2}>{teams.home.name}</Text>
        </View>

        {/* Score */}
        <View style={styles.scoreCol}>
          <Text style={styles.scoreText}>{goals.home ?? '-'} – {goals.away ?? '-'}</Text>
          {isLive && (
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{fi.status.elapsed}'</Text>
            </View>
          )}
          {!isLive && (
            <Text style={styles.statusText}>
              {isPen
                ? `FT (${score.penalty.home}–${score.penalty.away} pens)`
                : isAet
                ? 'After Extra Time'
                : fi.status.long}
            </Text>
          )}
        </View>

        {/* Away */}
        <View style={[styles.teamCol, styles.teamColAway]}>
          <Image source={{ uri: teams.away.logo }} style={styles.teamLogo} />
          <Text style={styles.teamName} numberOfLines={2}>{teams.away.name}</Text>
        </View>
      </View>

      {score.halftime.home !== null && (
        <Text style={styles.htText}>
          HT {score.halftime.home} – {score.halftime.away}
        </Text>
      )}
    </View>
  );
}

export default function MatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { fixtures } = useFootballStore();
  const [stats, setStats] = useState<TeamStatistics[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  const fixtureId = Number(id);
  const fixture = fixtures.find(f => f.fixture.id === fixtureId);

  useEffect(() => {
    async function load() {
      setLoadingStats(true);
      setStatsError(null);
      try {
        const data = await fetchFixtureStatistics(fixtureId);
        setStats(data);
      } catch (e: any) {
        setStatsError(e?.message ?? 'Failed to load statistics');
      } finally {
        setLoadingStats(false);
      }
    }
    load();
  }, [fixtureId]);

  if (!fixture) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
        <Text style={styles.loadingText}>Loading match…</Text>
      </View>
    );
  }

  const homeStats = stats[0];
  const awayStats = stats[1];
  const hasStats = homeStats && awayStats;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Stack.Screen
        options={{
          title: `${fixture.teams.home.name} vs ${fixture.teams.away.name}`,
        }}
      />
      <ScoreHeader fixture={fixture} />

      {/* Stats Section */}
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Match Statistics</Text>

        {loadingStats && (
          <View style={styles.statsLoading}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.loadingText}>Loading stats…</Text>
          </View>
        )}

        {!loadingStats && statsError && (
          <Text style={styles.errorText}>⚠ {statsError}</Text>
        )}

        {!loadingStats && !statsError && !hasStats && (
          <Text style={styles.noStats}>
            Statistics not yet available for this match.
          </Text>
        )}

        {hasStats && (
          <>
            <View style={styles.teamLabels}>
              <Text style={styles.teamLabelText} numberOfLines={1}>
                {fixture.teams.home.name}
              </Text>
              <Text style={[styles.teamLabelText, { textAlign: 'right' }]} numberOfLines={1}>
                {fixture.teams.away.name}
              </Text>
            </View>
            {STAT_KEYS.map(key => {
              const h = getStatValue(homeStats, key);
              const a = getStatValue(awayStats, key);
              if (h === null && a === null) return null;
              return (
                <StatBar
                  key={key}
                  label={STAT_LABELS[key] ?? key}
                  home={h}
                  away={a}
                />
              );
            })}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { paddingBottom: 40 },
  center: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: { color: Colors.textSecondary, fontSize: 13 },
  errorText: { color: Colors.live, fontSize: 13, textAlign: 'center', padding: 16 },
  header: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    alignItems: 'center',
    gap: 16,
  },
  round: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  teamCol: { flex: 1, alignItems: 'center', gap: 8 },
  teamColAway: { alignItems: 'center' },
  teamLogo: { width: 56, height: 56, resizeMode: 'contain' },
  teamName: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 18,
  },
  scoreCol: { flex: 1, alignItems: 'center', gap: 6 },
  scoreText: { color: Colors.text, fontSize: 42, fontWeight: '900', letterSpacing: -1 },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.liveBackground,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.live },
  liveText: { color: Colors.live, fontSize: 12, fontWeight: '700' },
  statusText: { color: Colors.textMuted, fontSize: 12, fontWeight: '500' },
  htText: { color: Colors.textMuted, fontSize: 12 },
  statsCard: {
    margin: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statsTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsLoading: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  noStats: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', paddingVertical: 16 },
  teamLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  teamLabelText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
});
