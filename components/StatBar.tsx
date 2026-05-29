import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/Colors';

interface Props {
  label: string;
  home: number | string | null;
  away: number | string | null;
}

function parseNum(v: number | string | null): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === 'number') return v;
  return parseFloat(v.replace('%', '')) || 0;
}

export default function StatBar({ label, home, away }: Props) {
  const h = parseNum(home);
  const a = parseNum(away);
  const total = h + a;
  const homeRatio = total > 0 ? h / total : 0.5;

  const isPercent = typeof home === 'string' && home?.includes('%');

  const homeDisplay = isPercent ? `${Math.round(h)}%` : String(home ?? 0);
  const awayDisplay = isPercent ? `${Math.round(a)}%` : String(away ?? 0);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.value}>{homeDisplay}</Text>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{awayDisplay}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.barHome, { flex: homeRatio }]} />
        <View style={[styles.barAway, { flex: 1 - homeRatio }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  value: { color: Colors.text, fontSize: 13, fontWeight: '700', minWidth: 36, textAlign: 'center' },
  track: { flexDirection: 'row', height: 5, borderRadius: 3, overflow: 'hidden', gap: 2 },
  barHome: { backgroundColor: Colors.accent, borderRadius: 3 },
  barAway: { backgroundColor: Colors.draw, borderRadius: 3 },
});
