import React, { useState, useMemo } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Modal,
  TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO, isSameMonth, parse, isValid } from 'date-fns';
import { useApp } from '../../src/store';
import { COLORS, FONTS, SHADOWS, formatAmount } from '../../src/theme';
import GlowCard from '../../src/components/GlowCard';

export default function ExpensesScreen() {
  const { expenses, categories, updateExpense, deleteExpense } = useApp();
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [editDate, setEditDate] = useState('');
  const [editCatId, setEditCatId] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editNote, setEditNote] = useState('');

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return d;
    });
  }, []);

  const filtered = useMemo(() => {
    let result = expenses.filter(e => isSameMonth(parseISO(e.date), selectedMonth));
    if (selectedCats.length > 0) {
      result = result.filter(e => selectedCats.includes(e.categoryId));
    }
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, selectedCats, selectedMonth]);

  const toggleCat = (catId: string) => {
    setSelectedCats(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const openEdit = (expense: any) => {
    setEditingExpense(expense);
    setEditDate(format(parseISO(expense.date), 'dd/MM/yyyy'));
    setEditCatId(expense.categoryId);
    setEditAmount(expense.amount.toString());
    setEditNote(expense.note);
  };

  const saveEdit = () => {
    if (!editingExpense) return;
    const parsedDate = parse(editDate, 'dd/MM/yyyy', new Date());
    if (!isValid(parsedDate)) {
      Alert.alert('Invalid Date', 'Use DD/MM/YYYY format');
      return;
    }
    const amt = parseFloat(editAmount);
    if (isNaN(amt) || amt <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid amount');
      return;
    }
    updateExpense({
      ...editingExpense,
      date: parsedDate.toISOString(),
      categoryId: editCatId,
      amount: amt,
      note: editNote,
    });
    setEditingExpense(null);
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };

  const getCatName = (catId: string) => categories.find(c => c.id === catId)?.name || 'Unknown';
  const getCatColor = (catId: string) => categories.find(c => c.id === catId)?.color || '#888';

  const monthTotal = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.title}>Expenses</Text>

      {/* Month Filter */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.monthRow}
      >
        {months.map((m, i) => {
          const active = isSameMonth(m, selectedMonth);
          return (
            <TouchableOpacity
              key={i}
              testID={`month-filter-${i}`}
              onPress={() => setSelectedMonth(m)}
              style={[styles.monthChip, active && styles.monthChipActive]}
            >
              <Text style={[styles.monthChipText, active && styles.monthChipTextActive]}>
                {format(m, 'MMM yy')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Category Filter */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {categories.map(cat => {
          const active = selectedCats.includes(cat.id);
          return (
            <TouchableOpacity
              key={cat.id}
              testID={`cat-filter-${cat.id}`}
              onPress={() => toggleCat(cat.id)}
              style={[styles.catChip, active && { backgroundColor: cat.color + '33', borderColor: cat.color }]}
            >
              <View style={[styles.catDot, { backgroundColor: cat.color }]} />
              <Text style={[styles.catChipText, active && { color: cat.color }]}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>{filtered.length} expenses</Text>
        <Text style={styles.totalAmount}>₹{formatAmount(monthTotal)}</Text>
      </View>

      {/* Expense List */}
      <FlatList
        testID="expenses-list"
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={48} color={COLORS.borderGold} />
            <Text style={styles.emptyText}>No expenses found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <GlowCard testID={`expense-item-${item.id}`} style={styles.expenseCard}>
            <View style={styles.expenseRow}>
              <View style={[styles.catIndicator, { backgroundColor: getCatColor(item.categoryId) }]} />
              <View style={styles.expenseInfo}>
                <Text style={styles.expenseCat}>{getCatName(item.categoryId)}</Text>
                <Text style={styles.expenseNote} numberOfLines={1}>{item.note || '—'}</Text>
                <Text style={styles.expenseDate}>{format(parseISO(item.date), 'dd MMM yyyy')}</Text>
              </View>
              <View style={styles.expenseRight}>
                <Text style={styles.expenseAmount}>₹{formatAmount(item.amount)}</Text>
                <View style={styles.actionRow}>
                  <TouchableOpacity testID={`edit-btn-${item.id}`} onPress={() => openEdit(item)} style={styles.iconBtn}>
                    <Ionicons name="pencil" size={16} color={COLORS.gold} />
                  </TouchableOpacity>
                  <TouchableOpacity testID={`delete-btn-${item.id}`} onPress={() => confirmDelete(item.id)} style={styles.iconBtn}>
                    <Ionicons name="trash" size={16} color={COLORS.pink} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </GlowCard>
        )}
      />

      {/* Edit Modal */}
      <Modal visible={!!editingExpense} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Expense</Text>

            <Text style={styles.inputLabel}>Date (DD/MM/YYYY)</Text>
            <TextInput
              testID="edit-date-input"
              style={styles.input}
              value={editDate}
              onChangeText={setEditDate}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={COLORS.creamFaded}
            />

            <Text style={styles.inputLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.editCatScroll}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  testID={`edit-cat-${cat.id}`}
                  onPress={() => setEditCatId(cat.id)}
                  style={[
                    styles.editCatChip,
                    editCatId === cat.id && { backgroundColor: cat.color + '44', borderColor: cat.color },
                  ]}
                >
                  <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                  <Text style={[styles.editCatText, editCatId === cat.id && { color: cat.color }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.inputLabel}>Amount (₹)</Text>
            <TextInput
              testID="edit-amount-input"
              style={styles.input}
              value={editAmount}
              onChangeText={setEditAmount}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={COLORS.creamFaded}
            />

            <Text style={styles.inputLabel}>Note</Text>
            <TextInput
              testID="edit-note-input"
              style={styles.input}
              value={editNote}
              onChangeText={setEditNote}
              placeholder="Optional note"
              placeholderTextColor={COLORS.creamFaded}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity testID="edit-cancel-btn" onPress={() => setEditingExpense(null)} style={styles.cancelBtn}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="edit-save-btn" onPress={saveEdit} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primaryBg },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    color: COLORS.gold,
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 12,
  },
  monthRow: { paddingHorizontal: 16, gap: 8, marginBottom: 10 },
  monthChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    backgroundColor: COLORS.cardBg,
  },
  monthChipActive: { backgroundColor: COLORS.gold },
  monthChipText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.cream },
  monthChipTextActive: { color: COLORS.primaryBg },
  catRow: { paddingHorizontal: 16, gap: 6, marginBottom: 10 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    backgroundColor: COLORS.cardBg,
  },
  catDot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  catChipText: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.cream },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderGold,
    marginBottom: 4,
  },
  totalLabel: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.creamFaded },
  totalAmount: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.gold },
  listContent: { paddingHorizontal: 16, paddingBottom: 20, gap: 10, paddingTop: 8 },
  expenseCard: { padding: 12 },
  expenseRow: { flexDirection: 'row', alignItems: 'center' },
  catIndicator: { width: 4, height: 44, borderRadius: 2, marginRight: 12 },
  expenseInfo: { flex: 1 },
  expenseCat: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.cream },
  expenseNote: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.creamFaded, marginTop: 1 },
  expenseDate: { fontFamily: FONTS.regular, fontSize: 10, color: COLORS.creamFaded, marginTop: 2 },
  expenseRight: { alignItems: 'flex-end' },
  expenseAmount: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.gold },
  actionRow: { flexDirection: 'row', marginTop: 6, gap: 10 },
  iconBtn: { padding: 4 },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.creamFaded, marginTop: 10 },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 2,
    borderColor: COLORS.borderGold,
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    color: COLORS.gold,
    marginBottom: 16,
  },
  inputLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.creamFaded,
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    padding: 12,
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.cream,
  },
  editCatScroll: { marginVertical: 6, maxHeight: 40 },
  editCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    marginRight: 6,
  },
  editCatText: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.cream },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: 'center',
  },
  cancelBtnText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.cream },
  saveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
  },
  saveBtnText: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.primaryBg },
});
