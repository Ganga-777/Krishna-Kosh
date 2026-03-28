import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';
import { COLORS, FONTS, formatAmount } from '../theme';

interface Segment {
  value: number;
  color: string;
  label: string;
}

interface Props {
  data: Segment[];
  size?: number;
}

export default function DonutChart({ data, size = 200 }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const radius = (size / 2) - 25;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={cx} cy={cy} r={radius}
            fill="none"
            stroke={COLORS.borderGold}
            strokeWidth={strokeWidth}
            opacity={0.3}
          />
          <SvgText x={cx} y={cy + 5} textAnchor="middle" fill={COLORS.creamFaded} fontSize={14}>
            No Data
          </SvgText>
        </Svg>
      </View>
    );
  }

  let accumulated = 0;
  const segments = data.map((seg, i) => {
    const segLength = (seg.value / total) * circumference;
    const offset = accumulated;
    accumulated += segLength;
    return { ...seg, segLength, offset, index: i };
  });

  const selectedSeg = selectedIndex !== null ? data[selectedIndex] : null;

  return (
    <View style={styles.container}>
      <View style={{ position: 'relative', width: size, height: size, alignSelf: 'center' }}>
        <Svg width={size} height={size}>
          {segments.map((seg) => (
            <Circle
              key={seg.index}
              cx={cx} cy={cy} r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={selectedIndex === seg.index ? strokeWidth + 6 : strokeWidth}
              strokeDasharray={`${seg.segLength} ${circumference - seg.segLength}`}
              strokeDashoffset={-seg.offset}
              transform={`rotate(-90, ${cx}, ${cy})`}
              opacity={selectedIndex !== null && selectedIndex !== seg.index ? 0.4 : 1}
              onPress={() => setSelectedIndex(selectedIndex === seg.index ? null : seg.index)}
            />
          ))}
          <SvgText
            x={cx} y={cy - 6}
            textAnchor="middle"
            fill={COLORS.gold}
            fontSize={20}
            fontWeight="bold"
          >
            {selectedSeg ? `₹${formatAmount(selectedSeg.value)}` : `₹${formatAmount(total)}`}
          </SvgText>
          <SvgText
            x={cx} y={cy + 14}
            textAnchor="middle"
            fill={COLORS.creamFaded}
            fontSize={11}
          >
            {selectedSeg ? selectedSeg.label : 'Total'}
          </SvgText>
        </Svg>
      </View>
      <View style={styles.legend}>
        {data.map((seg, i) => (
          <TouchableOpacity
            key={i}
            testID={`donut-legend-${i}`}
            style={styles.legendItem}
            onPress={() => setSelectedIndex(selectedIndex === i ? null : i)}
          >
            <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
            <Text style={styles.legendLabel}>{seg.label}</Text>
            <Text style={styles.legendValue}>
              {Math.round((seg.value / total) * 100)}%
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 12,
    gap: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(253,243,227,0.05)',
    borderRadius: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.cream,
    marginRight: 4,
  },
  legendValue: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.gold,
  },
});
