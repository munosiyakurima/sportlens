import { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useFootballStore } from '@/stores/useFootballStore';
import MatchCard from '@/components/MatchCard';
import Colors from '@/constants/Colors';
import { Fixture } from '@/types/football';
import { API_FOOTBALL_KEY } from '@/constants/Config';

function NoKeyBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerTitle}>API Key Not Set</Text>
      <Text style={styles.bannerBody}>
        Copy .env.example to .env and add your API-Football key from RapidAPI to see live World Cup data.
      </Text>
    </View>
  );
}

function NextUpCard({ fixture, onPress }: { fixture: Fixture; onPress: () => void }) {
  const kickoff = new Date(fixture.fixture.date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  return (
    <Pressable onPress={onPress} style={styles.nextCard}>
      <Text style={styles.nextLabel}>NEXT UP TODAY</Text>
      <Text style={styles.nextTeams}>
        {fixture.teams.home.name} vs {fixture.teams.away.name}
      </Text>
      <Text style={styles.nextTime}>Kicks off at {kickoff}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { fetchToday, motd, fixtures, isLoadingFixtures, error } = useFootballStore();
  const router = useRouter();

  useEffect(() => {
    fetchToday();
  }, []);

  const hasKey = !!API_FOOTBALL_KEY;

  const upcoming = fixtures
    .filter(f => f.fixture.status.short === 'NS')
    .sort((a, b) => a.fixture.timestamp - b.fixture.timestamp);

  function goToMatch(id: number) {
    router.push(`/match/${id}` as any);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      {!hasKey && <NoKeyBanner />}

      {isLoadingFixtures && (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.accent} size="large" />
          <Text style={styles.loadingText}>Loading today's matches…</Text>
        </View>
      )}

      {!isLoadingFixtures && error && (
        <View style={styles.center}>
          <Text style={styles.errorText}>⚠ {error}</Text>
          <Pressable onPress={fetchToday} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {!isLoadingFixtures && !error && (
        <>
          {motd ? (
            <>
              <Text style={styles.sectionLabel}>MATCH OF THE DAY</Text>
              <MatchCard
                fixture={motd.fixture}
                signals={motd.signals}
                featured
                onPress={() => goToMatch(motd.fixture.fixture.id)}
              />
              <Pressable
                style={styles.statsBtn}
                onPress={() => goToMatch(motd.fixture.fixture.id)}>
                <Text style={styles.statsBtnText}>View Full Stats →</Text>
              </Pressable>
            </>
          ) : upcoming.length > 0 ? (
            <>
              <Text style={styles.sectionLabel}>COMING UP TODAY</Text>
              <NextUpCard
                fixture={upcoming[0]}
                onPress={() => goToMatch(upcoming[0].fixture.id)}
              />
              <Text style={styles.motdNote}>Match of the Day will be selected once results are in.</Text>
            </>
          ) : fixtures.length === 0 && hasKey ? (
            <View style={styles.center}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={styles.emptyTitle}>No World Cup matches today</Text>
              <Text style={styles.emptyBody}>Check the Fixtures tab for upcoming schedule.</Text>
            </View>
          ) : null}

          {motd && upcoming.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { marginTop: 24 }]}>STILL TO COME</Text>
              {upcoming.map(f => (
                <MatchCard
                  key={f.fixture.id}
                  fixture={f}
                  onPress={() => goToMatch(f.fixture.id)}
                />
              ))}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.background },
  container: { padding: 16, paddingBottom: 32, gap: 12 },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  center: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  loadingText: { color: Colors.textSecondary, marginTop: 12 },
  errorText: { color: Colors.live, textAlign: 'center', fontSize: 14 },
  retryBtn: {
    marginTop: 8,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  retryText: { color: Colors.text, fontWeight: '600' },
  statsBtn: {
    backgroundColor: Colors.accentDim,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  statsBtnText: { color: Colors.text, fontWeight: '700', fontSize: 15 },
  motdNote: { color: Colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 8 },
  banner: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 3,
    borderLeftColor: Colors.draw,
    gap: 6,
  },
  bannerTitle: { color: Colors.draw, fontWeight: '700', fontSize: 13 },
  bannerBody: { color: Colors.textSecondary, fontSize: 12, lineHeight: 18 },
  nextCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  nextLabel: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nextTeams: { color: Colors.text, fontSize: 20, fontWeight: '800' },
  nextTime: { color: Colors.textSecondary, fontSize: 14 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  emptyBody: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center' },
});
