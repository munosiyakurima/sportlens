import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Fixture } from '@/types/football';
import Colors from '@/constants/Colors';

interface Props {
  fixture: Fixture;
  signals?: string[];
  onPress?: () => void;
  featured?: boolean;
}

function StatusBadge({ status, elapsed }: { status: string; elapsed: number | null }) {
  const isLive = ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(status);
  const label = isLive ? `${elapsed ?? status}'` : status;

  return (
    <View style={[styles.statusBadge, isLive && styles.statusBadgeLive]}>
      {isLive && <View style={styles.liveDot} />}
      <Text style={[styles.statusText, isLive && styles.statusTextLive]}>{label}</Text>
    </View>
  );
}

export default function MatchCard({ fixture, signals = [], onPress, featured = false }: Props) {
  const { teams, goals, league, fixture: fi } = fixture;
  const isFinished = ['FT', 'AET', 'PEN'].includes(fi.status.short);
  const isLive = ['1H', '2H', 'ET', 'BT', 'P', 'INT'].includes(fi.status.short);
  const kickoff = new Date(fi.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const homeWin = teams.home.winner === true;
  const awayWin = teams.away.winner === true;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        featured && styles.cardFeatured,
        pressed && styles.cardPressed,
      ]}>
      {/* Round label */}
      <View style={styles.topRow}>
        <Text style={styles.roundText}>{league.round}</Text>
        <StatusBadge status={fi.status.short} elapsed={fi.status.elapsed} />
      </View>

      {/* Teams + Score */}
      <View style={styles.matchRow}>
        {/* Home */}
        <View style={styles.teamBlock}>
          <Image source={{ uri: teams.home.logo }} style={featured ? styles.logoLarge : styles.logo} />
          <Text
            style={[styles.teamName, featured && styles.teamNameLarge, homeWin && styles.teamNameWin]}
            numberOfLines={1}>
            {teams.home.name}
          </Text>
        </View>

        {/* Score */}
        <View style={styles.scoreBlock}>
          {isFinished || isLive ? (
            <Text style={[styles.score, featured && styles.scoreLarge]}>
              {goals.home ?? 0} – {goals.away ?? 0}
            </Text>
          ) : (
            <Text style={styles.kickoff}>{kickoff}</Text>
          )}
          {fi.status.short === 'PEN' && (
            <Text style={styles.penText}>
              ({fixture.score.penalty.home} – {fixture.score.penalty.away}) pens
            </Text>
          )}
          {fi.status.short === 'AET' && (
            <Text style={styles.aetText}>AET</Text>
          )}
        </View>

        {/* Away */}
        <View style={[styles.teamBlock, styles.teamBlockAway]}>
          <Image source={{ uri: teams.away.logo }} style={featured ? styles.logoLarge : styles.logo} />
          <Text
            style={[styles.teamName, featured && styles.teamNameLarge, awayWin && styles.teamNameWin]}
            numberOfLines={1}>
            {teams.away.name}
          </Text>
        </View>
      </View>

      {/* Signals */}
      {signals.length > 0 && (
        <View style={styles.signals}>
          {signals.map((s) => (
            <View key={s} style={styles.signalTag}>
              <Text style={styles.signalText}>{s}</Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardFeatured: {
    borderColor: Colors.accentDim,
    borderWidth: 1.5,
    padding: 20,
  },
  cardPressed: { opacity: 0.8 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  roundText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  statusBadgeLive: {
    backgroundColor: Colors.liveBackground,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.live,
  },
  statusText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextLive: { color: Colors.live },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamBlock: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  teamBlockAway: { alignItems: 'center' },
  logo: { width: 36, height: 36, resizeMode: 'contain' },
  logoLarge: { width: 52, height: 52, resizeMode: 'contain' },
  teamName: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  teamNameLarge: { fontSize: 15 },
  teamNameWin: { color: Colors.text },
  scoreBlock: { alignItems: 'center', paddingHorizontal: 16 },
  score: { color: Colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  scoreLarge: { fontSize: 40 },
  kickoff: { color: Colors.textSecondary, fontSize: 18, fontWeight: '700' },
  penText: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  aetText: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  signals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  signalTag: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.accentDim,
  },
  signalText: { color: Colors.accent, fontSize: 11, fontWeight: '600' },
});
