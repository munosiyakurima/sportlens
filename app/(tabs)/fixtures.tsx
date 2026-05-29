import { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useFootballStore } from '@/stores/useFootballStore';
import MatchCard from '@/components/MatchCard';
import Colors from '@/constants/Colors';
import { Fixture } from '@/types/football';

const STATUS_ORDER: Record<string, number> = {
  '1H': 0, '2H': 0, 'ET': 0, 'BT': 0, 'P': 0, 'INT': 0,
  'NS': 1,
  'FT': 2, 'AET': 2, 'PEN': 2,
};

function sortFixtures(fixtures: Fixture[]): Fixture[] {
  return [...fixtures].sort((a, b) => {
    const oa = STATUS_ORDER[a.fixture.status.short] ?? 3;
    const ob = STATUS_ORDER[b.fixture.status.short] ?? 3;
    if (oa !== ob) return oa - ob;
    return a.fixture.timestamp - b.fixture.timestamp;
  });
}

export default function FixturesScreen() {
  const { fetchToday, fixtures, isLoadingFixtures, error } = useFootballStore();
  const router = useRouter();

  useEffect(() => {
    fetchToday();
  }, []);

  const sorted = sortFixtures(fixtures);

  function goToMatch(id: number) {
    router.push(`/match/${id}`);
  }

  if (isLoadingFixtures) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.accent} size="large" />
        <Text style={styles.loadingText}>Loading fixtures…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>⚠ {error}</Text>
        <Pressable onPress={fetchToday} style={styles.retryBtn}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (sorted.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyIcon}>📅</Text>
        <Text style={styles.emptyTitle}>No matches today</Text>
        <Text style={styles.emptyBody}>There are no World Cup fixtures scheduled for today.</Text>
      </View>
    );
  }

  const live = sorted.filter(f =>
    ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(f.fixture.status.short)
  );
  const upcoming = sorted.filter(f => f.fixture.status.short === 'NS');
  const finished = sorted.filter(f =>
    ['FT', 'AET', 'PEN'].includes(f.fixture.status.short)
  );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      data={[
        ...(live.length > 0 ? [{ type: 'header', label: `🔴 LIVE · ${live.length}` }] : []),
        ...live.map(f => ({ type: 'fixture', fixture: f })),
        ...(upcoming.length > 0 ? [{ type: 'header', label: 'UPCOMING' }] : []),
        ...upcoming.map(f => ({ type: 'fixture', fixture: f })),
        ...(finished.length > 0 ? [{ type: 'header', label: 'FINISHED' }] : []),
        ...finished.map(f => ({ type: 'fixture', fixture: f })),
      ]}
      keyExtractor={(item: any, i) =>
        item.type === 'header' ? `header-${i}` : String(item.fixture.fixture.id)
      }
      renderItem={({ item }: { item: any }) => {
        if (item.type === 'header') {
          return <Text style={styles.sectionLabel}>{item.label}</Text>;
        }
        return (
          <MatchCard
            fixture={item.fixture}
            onPress={() => goToMatch(item.fixture.fixture.id)}
          />
        );
      }}
      ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: Colors.textSecondary, marginTop: 8 },
  errorText: { color: Colors.live, fontSize: 14 },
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
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 8,
  },
});
