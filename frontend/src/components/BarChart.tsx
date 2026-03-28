import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, formatAmount } from '../theme';

interface BarData {
  label: string;
  amount: number;
}

interface Props {
  data: BarData[];
  height?: number;
}

export default function BarChart({ data, height = 180 }: Props) {
  const maxVal = Math.max(...data.map(d => d.amount), 100);
  const barAreaHeight = height - 40;

  return (
    <View testID="weekly-bar-chart" style={[styles.container, { height }]}>
      {data.map((item, i) => {
        const barH = Math.max((item.amount / maxVal) * barAreaHeight, 2);
        return (
          <View key={i} style={styles.barColumn}>
            <Text style={styles.amountLabel}>
              {item.amount > 0 ? `₹${formatAmount(item.amount)}` : ''}
            </Text>
            <View style={styles.barWrapper}>
              <View
                style={[
                  styles.bar,
                  {
                    height: barH,
                    backgroundColor: item.amount > 0 ? COLORS.gold : COLORS.borderGold,
                  },
                ]}
              />
            </View>
            <Text style={styles.dayLabel}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    justifyContent: 'flex-end',
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  bar: {
    width: '55%',
    borderRadius: 4,
    minHeight: 2,
  },
  amountLabel: {
    fontFamily: FONTS.regular,
    fontSize: 9,
    color: COLORS.creamFaded,
    marginBottom: 2,
    textAlign: 'center',
  },
  dayLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.cream,
    marginTop: 6,
  },
});
