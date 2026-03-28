import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, formatAmount } from '../theme';

interface Props {
  label: string;
  current: number;
  max: number;
  color?: string;
}

const getProgressColor = (pct: number) => {
  if (pct < 60) return COLORS.success;
  if (pct < 90) return COLORS.warning;
  return COLORS.danger;
};

export default function ProgressBar({ label, current, max, color }: Props) {
  const pct = max > 0 ? (current / max) * 100 : 0;
  const barColor = color || getProgressColor(pct);
  const displayPct = Math.min(pct, 100);

  return (
    <View testID={`progress-${label}`} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.amount, { color: barColor }]}>
          ₹{formatAmount(current)} / ₹{formatAmount(max)}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${displayPct}%`, backgroundColor: barColor }]} />
      </View>
      <Text style={[styles.pctText, { color: barColor }]}>
        {Math.round(pct)}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.cream,
  },
  amount: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
  track: {
    height: 8,
    backgroundColor: 'rgba(253,243,227,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  pctText: {
    fontFamily: FONTS.regular,
    fontSize: 10,
    marginTop: 2,
    textAlign: 'right',
  },
});
