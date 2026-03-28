import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/store';
import { COLORS, FONTS, SHADOWS } from '../../src/theme';
import GlowCard from '../../src/components/GlowCard';

export default function CategoriesScreen() {
  const { categories, addCategory, deleteCategory, expenses } = useApp();
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) {
      Alert.alert('Empty Name', 'Please enter a category name');
      return;
    }
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert('Duplicate', 'This category already exists');
      return;
    }
    addCategory(name);
    setNewName('');
  };

  const handleDelete = (id: string, name: string) => {
    const count = expenses.filter(e => e.categoryId === id).length;
    const msg = count > 0
      ? `"${name}" has ${count} expenses. They will be moved to "Other".`
      : `Delete category "${name}"?`;

    Alert.alert('Delete Category', msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.title}>Categories</Text>
      <Text style={styles.subtitle}>Manage your spending tags</Text>

      {/* Add New */}
      <View style={styles.addRow}>
        <TextInput
          testID="new-category-name-input"
          style={styles.addInput}
          value={newName}
          onChangeText={setNewName}
          placeholder="New category name..."
          placeholderTextColor={COLORS.creamFaded}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity testID="add-category-btn" style={styles.addBtn} onPress={handleAdd}>
          <Ionicons name="add" size={22} color={COLORS.primaryBg} />
        </TouchableOpacity>
      </View>

      <FlatList
        testID="categories-list"
        data={categories}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const count = expenses.filter(e => e.categoryId === item.id).length;
          return (
            <GlowCard testID={`category-item-${item.id}`} style={styles.catCard}>
              <View style={styles.catRow}>
                <View style={[styles.catColor, { backgroundColor: item.color }]} />
                <View style={styles.catInfo}>
                  <Text style={styles.catName}>{item.name}</Text>
                  <Text style={styles.catMeta}>
                    {item.isDefault ? 'Default' : 'Custom'} · {count} expense{count !== 1 ? 's' : ''}
                  </Text>
                </View>
                {!item.isDefault && (
                  <TouchableOpacity
                    testID={`delete-category-${item.id}`}
                    onPress={() => handleDelete(item.id, item.name)}
                    style={styles.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color={COLORS.pink} />
                  </TouchableOpacity>
                )}
              </View>
            </GlowCard>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.primaryBg },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    color: COLORS.gold,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.creamFaded,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  addRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  addInput: {
    flex: 1,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.cream,
  },
  addBtn: {
    backgroundColor: COLORS.gold,
    width: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.cardGlow,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 30, gap: 10 },
  catCard: { padding: 14 },
  catRow: { flexDirection: 'row', alignItems: 'center' },
  catColor: {
    width: 14,
    height: 40,
    borderRadius: 7,
    marginRight: 14,
  },
  catInfo: { flex: 1 },
  catName: { fontFamily: FONTS.semibold, fontSize: 16, color: COLORS.cream },
  catMeta: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.creamFaded, marginTop: 2 },
  deleteBtn: {
    padding: 8,
    backgroundColor: 'rgba(232,116,138,0.1)',
    borderRadius: 10,
  },
});
