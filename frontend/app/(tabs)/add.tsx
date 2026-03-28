import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  Modal, FlatList, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, parse, isValid } from 'date-fns';
import { useApp } from '../../src/store';
import { COLORS, FONTS, SHADOWS } from '../../src/theme';

export default function AddExpenseScreen() {
  const { categories, addExpense, addCategory } = useApp();
  const [dateStr, setDateStr] = useState(format(new Date(), 'dd/MM/yyyy'));
  const [selectedCatId, setSelectedCatId] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const selectedCat = categories.find(c => c.id === selectedCatId);

  const handleSubmit = () => {
    const parsedDate = parse(dateStr, 'dd/MM/yyyy', new Date());
    if (!isValid(parsedDate)) {
      Alert.alert('Invalid Date', 'Please enter date in DD/MM/YYYY format');
      return;
    }
    if (!selectedCatId) {
      Alert.alert('Category Required', 'Please select a category');
      return;
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    addExpense({
      date: parsedDate.toISOString(),
      categoryId: selectedCatId,
      amount: amt,
      note: note.trim(),
    });

    // Reset form
    setDateStr(format(new Date(), 'dd/MM/yyyy'));
    setSelectedCatId('');
    setAmount('');
    setNote('');
  };

  const handleCreateCategory = () => {
    if (!newCatName.trim()) return;
    const newCat = addCategory(newCatName.trim());
    setSelectedCatId(newCat.id);
    setNewCatName('');
    setShowCatPicker(false);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Add Expense</Text>
          <Text style={styles.subtitle}>Record your spending</Text>

          {/* Date */}
          <View style={styles.fieldCard}>
            <View style={styles.fieldHeader}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.gold} />
              <Text style={styles.fieldLabel}>Date</Text>
            </View>
            <TextInput
              testID="add-date-input"
              style={styles.input}
              value={dateStr}
              onChangeText={setDateStr}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={COLORS.creamFaded}
            />
          </View>

          {/* Category */}
          <View style={styles.fieldCard}>
            <View style={styles.fieldHeader}>
              <Ionicons name="pricetag-outline" size={18} color={COLORS.gold} />
              <Text style={styles.fieldLabel}>Category</Text>
            </View>
            <TouchableOpacity
              testID="add-category-picker-btn"
              style={styles.catButton}
              onPress={() => setShowCatPicker(true)}
            >
              {selectedCat ? (
                <View style={styles.catButtonInner}>
                  <View style={[styles.catDot, { backgroundColor: selectedCat.color }]} />
                  <Text style={styles.catButtonText}>{selectedCat.name}</Text>
                </View>
              ) : (
                <Text style={styles.catPlaceholder}>Select a category</Text>
              )}
              <Ionicons name="chevron-down" size={18} color={COLORS.gold} />
            </TouchableOpacity>
          </View>

          {/* Amount */}
          <View style={styles.fieldCard}>
            <View style={styles.fieldHeader}>
              <Ionicons name="cash-outline" size={18} color={COLORS.gold} />
              <Text style={styles.fieldLabel}>Amount</Text>
            </View>
            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                testID="add-amount-input"
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={COLORS.creamFaded}
              />
            </View>
          </View>

          {/* Note */}
          <View style={styles.fieldCard}>
            <View style={styles.fieldHeader}>
              <Ionicons name="create-outline" size={18} color={COLORS.gold} />
              <Text style={styles.fieldLabel}>Note (optional)</Text>
            </View>
            <TextInput
              testID="add-note-input"
              style={[styles.input, { minHeight: 60 }]}
              value={note}
              onChangeText={setNote}
              placeholder="What was this for?"
              placeholderTextColor={COLORS.creamFaded}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Submit */}
          <TouchableOpacity testID="add-submit-btn" style={styles.submitBtn} onPress={handleSubmit}>
            <Ionicons name="checkmark-circle" size={22} color={COLORS.primaryBg} />
            <Text style={styles.submitText}>Save Expense</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category Picker Modal */}
      <Modal visible={showCatPicker} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity testID="close-cat-picker" onPress={() => setShowCatPicker(false)}>
                <Ionicons name="close" size={24} color={COLORS.cream} />
              </TouchableOpacity>
            </View>

            {/* Create New */}
            <View style={styles.newCatRow}>
              <TextInput
                testID="new-category-input"
                style={styles.newCatInput}
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="New category name..."
                placeholderTextColor={COLORS.creamFaded}
              />
              <TouchableOpacity testID="create-category-btn" style={styles.newCatBtn} onPress={handleCreateCategory}>
                <Ionicons name="add" size={20} color={COLORS.primaryBg} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={categories}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  testID={`pick-cat-${item.id}`}
                  style={[
                    styles.catPickerItem,
                    selectedCatId === item.id && styles.catPickerItemActive,
                  ]}
                  onPress={() => {
                    setSelectedCatId(item.id);
                    setShowCatPicker(false);
                  }}
                >
                  <View style={[styles.catPickerDot, { backgroundColor: item.color }]} />
                  <Text style={styles.catPickerName}>{item.name}</Text>
                  {selectedCatId === item.id && (
                    <Ionicons name="checkmark" size={18} color={COLORS.gold} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primaryBg },
  scrollContent: { padding: 20, paddingBottom: 40 },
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
    marginBottom: 24,
  },
  fieldCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.cardGlow,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  fieldLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.gold,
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
  catButton: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catButtonInner: { flexDirection: 'row', alignItems: 'center' },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  catButtonText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.cream },
  catPlaceholder: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.creamFaded },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  currencySymbol: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    color: COLORS.gold,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    padding: 12,
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.cream,
  },
  submitBtn: {
    backgroundColor: COLORS.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    ...SHADOWS.cardGlow,
  },
  submitText: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primaryBg,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: COLORS.cardBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '70%',
    borderTopWidth: 2,
    borderColor: COLORS.borderGold,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    color: COLORS.gold,
  },
  newCatRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  newCatInput: {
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
  newCatBtn: {
    backgroundColor: COLORS.gold,
    width: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderGold,
  },
  catPickerItemActive: {
    backgroundColor: 'rgba(245,197,24,0.08)',
  },
  catPickerDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  catPickerName: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.cream, flex: 1 },
});
