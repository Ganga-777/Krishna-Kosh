import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';
import { COLORS, FONTS } from '../theme';

interface DataPoint {
  day: number;
  amount: number;
}

interface Props {
  data: DataPoint[];
  width?: number;
  height?: number;
}

export default function LineChart({ data, width = 320, height = 160 }: Props) {
  if (data.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <Text style={styles.emptyText}>No data yet</Text>
      </View>
    );
  }

  const paddingLeft = 35;
  const paddingRight = 10;
  const paddingTop = 15;
  const paddingBottom = 25;
  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;
  const maxVal = Math.max(...data.map(d => d.amount), 100);

  const points = data.map((d, i) => {
    const x = paddingLeft + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
    const y = paddingTop + chartH - (d.amount / maxVal) * chartH;
    return { x, y, ...d };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <View testID="monthly-line-chart" style={styles.container}>
      <Svg width={width} height={height}>
        {gridLines.map((pct, i) => {
          const y = paddingTop + chartH * (1 - pct);
          return (
            <React.Fragment key={i}>
              <Line
                x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y}
                stroke={COLORS.borderGold} strokeWidth={0.5}
              />
              <SvgText x={paddingLeft - 4} y={y + 4} textAnchor="end" fill={COLORS.creamFaded} fontSize={9}>
                {Math.round(maxVal * pct)}
              </SvgText>
            </React.Fragment>
          );
        })}
        {data.length > 1 && (
          <Polyline
            points={polylinePoints}
            fill="none"
            stroke={COLORS.gold}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={3} fill={COLORS.gold} />
        ))}
        {points.filter((_, i) => i % Math.ceil(data.length / 7) === 0 || i === data.length - 1).map((p, i) => (
          <SvgText
            key={`label-${i}`}
            x={p.x} y={height - 5}
            textAnchor="middle"
            fill={COLORS.creamFaded}
            fontSize={9}
          >
            {p.day}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.creamFaded,
    textAlign: 'center',
    paddingVertical: 40,
  },
});
