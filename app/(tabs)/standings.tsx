import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  Pressable, Image,
} from 'react-native';
import { useFootballStore } from '@/stores/useFootballStore';
import { fetchStandings } from '@/services/api';
import Colors from '@/constants/Colors';
import { StandingEntry } from '@/types/football';

function StandingRow({ entry, index }: { entry: StandingEntry; index: number }) {
  const { team, points, goalsDiff, all } = entry;
  const isTop2 = index < 2;

  return (
    <View style={[styles.row, isTop2 && styles.rowQualified]}>
      <Text style={[styles.rank, isTop2 && styles.rankQualified]}>{index + 1}</Text>
      <Image source={{ uri: team.logo }} style={styles.logo} />
      <Text style={styles.teamName} numberOfLines={1}>{team.name}</Text>
      <Text style={styles.stat}>{all.played}</Text>
      <Text style={styles.stat}>{all.win}</Text>
      <Text style={styles.stat}>{all.draw}</Text>
      <Text style={styles.stat}>{all.lose}</Text>
      <Text style={styles.stat}>{goalsDiff > 0 ? `+${goalsDiff}` : goalsDiff}</Text>
      <Text style={[styles.points, isTop2 && styles.pointsQualified]}>{points}</Text>
    </View>
  );
}

function GroupTable({ group, entries }: { group: string; entries: StandingEntry[] }) {
  return (
    <View style={styles.groupCard}>
      <Text style={styles.groupTitle}>{group}</Text>
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 3 }]}>Team</Text>
        <Text style={styles.headerCell}>P</Text>
        <Text style={styles.headerCell}>W</Text>
        <Text style={styles.headerCell}>D</Text>
        <Text style={styles.headerCell}>L</Text>
        <Text style={styles.headerCell}>GD</Text>
        <Text style={[styles.headerCell, styles.ptsHeader]}>Pts</Text>
      </View>
      {entries.map((e, i) => (
        <StandingRow key={e.team.id} entry={e} index={i} />
      ))}
    </View>
  );
}

export default function StandingsScreen() {
  const { standings, setStandings, setLoadingStandings, isLoadingStandings } = useFootballStore();
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoadingStandings(true);
    setError(null);
    try {
      const groups = await fetchStandings();
      setStandings(groups);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load standings');
      setLoadingStandings(false);
    }
  }

  useEffect(() => {
    if (standings.length === 0) load();
  }, []);

  if (isLoadingStandings) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
        <Text style={styles.loadingText}>Loading standings…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>⚠ {error}</Text>
        <Pressable onPress={load} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (standings.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>🏆</Text>
        <Text style={styles.emptyTitle}>Standings not available yet</Text>
        <Text style={styles.emptyBody}>Group standings will appear once the tournament begins.</Text>
        <Pressable onPress={load} style={styles.retryBtn}>
          <Text style={styles.retryText}>Refresh</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.qualNote}>Top 2 from each group advance</Text>
      {standings.map((group, i) => {
        const groupName = group[0]?.group ?? `Group ${i + 1}`;
        return <GroupTable key={groupName} group={groupName} entries={group} />;
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 16, paddingBottom: 32, gap: 12 },
  center: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  loadingText: { color: Colors.textSecondary, marginTop: 8 },
  errorText: { color: Colors.live, fontSize: 14, textAlign: 'center' },
  retryBtn: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  retryText: { color: Colors.text, fontWeight: '600' },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  emptyBody: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center' },
  qualNote: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  groupTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    padding: 14,
    paddingBottom: 10,
    backgroundColor: Colors.surfaceElevated,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerCell: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  ptsHeader: { color: Colors.accent },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowQualified: { backgroundColor: `${Colors.accent}0D` },
  rank: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    width: 20,
    textAlign: 'center',
  },
  rankQualified: { color: Colors.accent },
  logo: { width: 20, height: 20, resizeMode: 'contain', marginHorizontal: 8 },
  teamName: { color: Colors.text, fontSize: 13, fontWeight: '600', flex: 3 },
  stat: {
    color: Colors.textSecondary,
    fontSize: 12,
    flex: 1,
    textAlign: 'center',
  },
  points: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
  },
  pointsQualified: { color: Colors.accent },
});
