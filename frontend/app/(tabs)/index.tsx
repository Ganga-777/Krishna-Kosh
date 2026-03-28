import React, { useEffect, useRef, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated, useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  format, parseISO, startOfWeek, endOfWeek, startOfMonth,
  isSameMonth, isSameDay, getDate, addDays, isWithinInterval,
  eachDayOfInterval,
} from 'date-fns';
import { useApp } from '../../src/store';
import { COLORS, FONTS, SHADOWS, formatAmount } from '../../src/theme';
import GlowCard from '../../src/components/GlowCard';
import DonutChart from '../../src/components/DonutChart';
import BarChart from '../../src/components/BarChart';
import LineChart from '../../src/components/LineChart';
import ProgressBar from '../../src/components/ProgressBar';

function AnimatedCard({ children, delay, style }: { children: React.ReactNode; delay: number; style?: any }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {children}
    </Animated.View>
  );
}

export default function DashboardScreen() {
  const { expenses, categories, budgets, isLoaded } = useApp();
  const { width } = useWindowDimensions();
  const today = new Date();

  const monthExpenses = useMemo(
    () => expenses.filter(e => isSameMonth(parseISO(e.date), today)),
    [expenses]
  );

  const totalSpent = useMemo(
    () => monthExpenses.reduce((s, e) => s + e.amount, 0),
    [monthExpenses]
  );

  const dailyAvg = useMemo(() => {
    const days = getDate(today);
    return days > 0 ? totalSpent / days : 0;
  }, [totalSpent]);

  const weekData = useMemo(() => {
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    return days.map(day => {
      const dayTotal = expenses
        .filter(e => isSameDay(parseISO(e.date), day))
        .reduce((s, e) => s + e.amount, 0);
      return { label: format(day, 'EEE'), amount: dayTotal };
    });
  }, [expenses]);

  const weekTotal = useMemo(() => weekData.reduce((s, d) => s + d.amount, 0), [weekData]);

  const globalBudget = useMemo(() => budgets.find(b => b.categoryId === 'global'), [budgets]);
  const budgetRemaining = globalBudget ? globalBudget.limit - totalSpent : null;

  const categorySpend = useMemo(() => {
    const map: Record<string, number> = {};
    monthExpenses.forEach(e => {
      map[e.categoryId] = (map[e.categoryId] || 0) + e.amount;
    });
    return map;
  }, [monthExpenses]);

  const donutData = useMemo(() => {
    return Object.entries(categorySpend)
      .sort((a, b) => b[1] - a[1])
      .map(([catId, value]) => {
        const cat = categories.find(c => c.id === catId);
        return { value, color: cat?.color || '#888', label: cat?.name || 'Unknown' };
      });
  }, [categorySpend, categories]);

  const highestCat = useMemo(() => {
    if (donutData.length === 0) return null;
    const top = Object.entries(categorySpend).sort((a, b) => b[1] - a[1])[0];
    if (!top) return null;
    const cat = categories.find(c => c.id === top[0]);
    const budget = budgets.find(b => b.categoryId === top[0]);
    let statusColor = COLORS.success;
    if (budget) {
      const pct = (top[1] / budget.limit) * 100;
      if (pct > 90) statusColor = COLORS.danger;
      else if (pct > 60) statusColor = COLORS.warning;
    }
    return { name: cat?.name || 'Unknown', amount: top[1], color: cat?.color, statusColor };
  }, [categorySpend, categories, budgets]);

  const budgetProgressData = useMemo(() => {
    return budgets
      .filter(b => b.categoryId !== 'global')
      .map(b => {
        const cat = categories.find(c => c.id === b.categoryId);
        const spent = categorySpend[b.categoryId] || 0;
        return { label: cat?.name || 'Unknown', current: spent, max: b.limit };
      });
  }, [budgets, categories, categorySpend]);

  const trendData = useMemo(() => {
    const monthStart = startOfMonth(today);
    const daysElapsed = getDate(today);
    return Array.from({ length: daysElapsed }, (_, i) => {
      const day = addDays(monthStart, i);
      const dayTotal = expenses
        .filter(e => isSameDay(parseISO(e.date), day))
        .reduce((s, e) => s + e.amount, 0);
      return { day: i + 1, amount: dayTotal };
    });
  }, [expenses]);

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </SafeAreaView>
    );
  }

  const chartWidth = Math.min(width - 72, 340);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <AnimatedCard delay={0}>
          <Text testID="app-title" style={styles.title}>KrishnaKosh</Text>
          <Text style={styles.subtitle}>Divine Treasury</Text>
        </AnimatedCard>

        {/* Stats Grid */}
        <AnimatedCard delay={100} style={styles.statsGrid}>
          <StatCard
            testID="stat-total-spent"
            icon="cash-outline"
            label="Total Spent"
            value={`₹${formatAmount(totalSpent)}`}
            color={COLORS.gold}
          />
          <StatCard
            testID="stat-daily-avg"
            icon="trending-up-outline"
            label="Daily Avg"
            value={`₹${formatAmount(dailyAvg)}`}
            color={COLORS.cream}
          />
          <StatCard
            testID="stat-week-total"
            icon="calendar-outline"
            label="This Week"
            value={`₹${formatAmount(weekTotal)}`}
            color="#4ECDC4"
          />
          <StatCard
            testID="stat-budget-remaining"
            icon="wallet-outline"
            label="Budget Left"
            value={budgetRemaining !== null ? `₹${formatAmount(budgetRemaining)}` : 'Not Set'}
            color={
              budgetRemaining === null
                ? COLORS.creamFaded
                : budgetRemaining < 0
                  ? COLORS.danger
                  : COLORS.success
            }
          />
        </AnimatedCard>

        {/* Highest Category */}
        {highestCat && (
          <AnimatedCard delay={200}>
            <GlowCard testID="highest-category-card" style={styles.highestCard}>
              <View style={styles.highestRow}>
                <View>
                  <Text style={styles.sectionLabel}>Highest Spending</Text>
                  <Text style={[styles.highestName, { color: highestCat.statusColor }]}>
                    {highestCat.name}
                  </Text>
                </View>
                <View style={[styles.highestBadge, { backgroundColor: highestCat.statusColor }]}>
                  <Text style={styles.highestAmount}>₹{formatAmount(highestCat.amount)}</Text>
                </View>
              </View>
            </GlowCard>
          </AnimatedCard>
        )}

        {/* Donut Chart */}
        <AnimatedCard delay={300}>
          <GlowCard testID="category-donut-card" style={styles.section}>
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            <DonutChart data={donutData} size={Math.min(width - 80, 210)} />
          </GlowCard>
        </AnimatedCard>

        {/* Weekly Bar Chart */}
        <AnimatedCard delay={400}>
          <GlowCard testID="weekly-bar-card" style={styles.section}>
            <Text style={styles.sectionTitle}>This Week</Text>
            <BarChart data={weekData} />
          </GlowCard>
        </AnimatedCard>

        {/* Budget Progress */}
        {budgetProgressData.length > 0 && (
          <AnimatedCard delay={500}>
            <GlowCard testID="budget-progress-card" style={styles.section}>
              <Text style={styles.sectionTitle}>Spent vs Limit</Text>
              {budgetProgressData.map((b, i) => (
                <ProgressBar key={i} label={b.label} current={b.current} max={b.max} />
              ))}
            </GlowCard>
          </AnimatedCard>
        )}

        {/* Monthly Trend */}
        <AnimatedCard delay={600}>
          <GlowCard testID="monthly-trend-card" style={styles.section}>
            <Text style={styles.sectionTitle}>
              Monthly Trend — {format(today, 'MMMM yyyy')}
            </Text>
            <LineChart data={trendData} width={chartWidth} />
          </GlowCard>
        </AnimatedCard>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ testID, icon, label, value, color }: {
  testID: string; icon: string; label: string; value: string; color: string;
}) {
  return (
    <View testID={testID} style={styles.statCard}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primaryBg },
  loadingContainer: {
    flex: 1, backgroundColor: COLORS.primaryBg, justifyContent: 'center', alignItems: 'center',
  },
  scrollContent: { padding: 20 },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.gold,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.creamFaded,
    textAlign: 'center',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    marginHorizontal: '1%',
    backgroundColor: COLORS.cardBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    ...SHADOWS.cardGlow,
  },
  statValue: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    marginTop: 6,
  },
  statLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.creamFaded,
    marginTop: 2,
  },
  highestCard: { marginBottom: 16 },
  highestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.creamFaded,
  },
  highestName: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    marginTop: 2,
  },
  highestBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  highestAmount: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: '#fff',
  },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    color: COLORS.gold,
    marginBottom: 14,
  },
});
