import React, { useState, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { isSameMonth, parseISO } from 'date-fns';
import { useApp } from '../../src/store';
import { COLORS, FONTS, SHADOWS, formatAmount } from '../../src/theme';
import GlowCard from '../../src/components/GlowCard';
import ProgressBar from '../../src/components/ProgressBar';

export default function BudgetScreen() {
  const { categories, budgets, expenses, setBudget, removeBudget } = useApp();
  const [globalInput, setGlobalInput] = useState('');
  const [catInputs, setCatInputs] = useState<Record<string, string>>({});

  const globalBudget = budgets.find(b => b.categoryId === 'global');
  const today = new Date();

  const monthExpenses = useMemo(
    () => expenses.filter(e => isSameMonth(parseISO(e.date), today)),
    [expenses]
  );

  const totalSpent = useMemo(
    () => monthExpenses.reduce((s, e) => s + e.amount, 0),
    [monthExpenses]
  );

  const categorySpend = useMemo(() => {
    const map: Record<string, number> = {};
    monthExpenses.forEach(e => {
      map[e.categoryId] = (map[e.categoryId] || 0) + e.amount;
    });
    return map;
  }, [monthExpenses]);

  const handleSetGlobal = () => {
    const val = parseFloat(globalInput);
    if (!isNaN(val) && val > 0) {
      setBudget('global', val);
      setGlobalInput('');
    }
  };

  const handleSetCatBudget = (catId: string) => {
    const val = parseFloat(catInputs[catId] || '');
    if (!isNaN(val) && val > 0) {
      setBudget(catId, val);
      setCatInputs(prev => ({ ...prev, [catId]: '' }));
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Budget Limits</Text>
          <Text style={styles.subtitle}>Set spending boundaries</Text>

          {/* Global Budget */}
          <GlowCard testID="global-budget-card" style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="globe-outline" size={20} color={COLORS.gold} />
              <Text style={styles.sectionTitle}>Global Monthly Budget</Text>
            </View>
            {globalBudget ? (
              <View style={styles.budgetDisplay}>
                <ProgressBar label="Total" current={totalSpent} max={globalBudget.limit} />
                <View style={styles.budgetActions}>
                  <TouchableOpacity
                    testID="remove-global-budget"
                    onPress={() => removeBudget('global')}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="close-circle" size={18} color={COLORS.pink} />
                    <Text style={styles.removeBtnText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
            <View style={styles.setRow}>
              <TextInput
                testID="global-budget-input"
                style={styles.budgetInput}
                value={globalInput}
                onChangeText={setGlobalInput}
                keyboardType="numeric"
                placeholder={globalBudget ? `Current: ₹${formatAmount(globalBudget.limit)}` : 'Enter limit (₹)'}
                placeholderTextColor={COLORS.creamFaded}
              />
              <TouchableOpacity testID="set-global-budget-btn" style={styles.setBtn} onPress={handleSetGlobal}>
                <Text style={styles.setBtnText}>{globalBudget ? 'Update' : 'Set'}</Text>
              </TouchableOpacity>
            </View>
          </GlowCard>

          {/* Per Category */}
          <Text style={styles.categoryHeading}>Per-Category Limits</Text>

          {categories.map(cat => {
            const catBudget = budgets.find(b => b.categoryId === cat.id);
            const spent = categorySpend[cat.id] || 0;

            return (
              <GlowCard key={cat.id} testID={`budget-card-${cat.id}`} style={styles.catCard}>
                <View style={styles.catHeader}>
                  <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catSpent}>Spent: ₹{formatAmount(spent)}</Text>
                </View>

                {catBudget && (
                  <View style={styles.progressWrap}>
                    <ProgressBar label="" current={spent} max={catBudget.limit} />
                    <TouchableOpacity
                      testID={`remove-budget-${cat.id}`}
                      onPress={() => removeBudget(cat.id)}
                      style={styles.removeBtnSmall}
                    >
                      <Ionicons name="close-circle" size={16} color={COLORS.pink} />
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.setRow}>
                  <TextInput
                    testID={`budget-input-${cat.id}`}
                    style={styles.budgetInput}
                    value={catInputs[cat.id] || ''}
                    onChangeText={v => setCatInputs(prev => ({ ...prev, [cat.id]: v }))}
                    keyboardType="numeric"
                    placeholder={catBudget ? `Limit: ₹${formatAmount(catBudget.limit)}` : 'Set limit (₹)'}
                    placeholderTextColor={COLORS.creamFaded}
                  />
                  <TouchableOpacity
                    testID={`set-budget-${cat.id}`}
                    style={styles.setBtnSmall}
                    onPress={() => handleSetCatBudget(cat.id)}
                  >
                    <Ionicons name="checkmark" size={18} color={COLORS.primaryBg} />
                  </TouchableOpacity>
                </View>
              </GlowCard>
            );
          })}

          <View style={{ height: 30 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primaryBg },
  scrollContent: { padding: 20 },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 28,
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
  section: { marginBottom: 20 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    color: COLORS.gold,
  },
  budgetDisplay: { marginBottom: 8 },
  budgetActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  removeBtnText: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.pink },
  setRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  budgetInput: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.cream,
  },
  setBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  setBtnText: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.primaryBg },
  setBtnSmall: {
    backgroundColor: COLORS.gold,
    width: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryHeading: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    color: COLORS.gold,
    marginBottom: 14,
  },
  catCard: { marginBottom: 12, padding: 14 },
  catHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  catName: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.cream, flex: 1 },
  catSpent: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.creamFaded },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  removeBtnSmall: { marginLeft: 8, padding: 2 },
});
