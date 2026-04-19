// src/screens/CostsScreen.js
// ─── Updated: Budget setting + consistent RWF currency ──────────

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import COLORS from '../constants/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const todayDisplay = () => {
  const d = new Date();
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
};

function FadeInView({ delay = 0, children, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 350, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export default function CostsScreen() {
  const { costs, addCost, budget, updateBudget } = useData();

  const [showForm, setShowForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [qty, setQty] = useState('');
  const [cost, setCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [budgetInput, setBudgetInput] = useState(budget.toString());
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    setBudgetInput(budget.toString());
  }, [budget]);

  const totalCosts = costs.reduce((sum, c) => sum + c.cost, 0);
  const remaining = budget - totalCosts;
  const budgetUsedPercent = budget > 0 ? Math.min((totalCosts / budget) * 100, 100) : 0;

  const handleSave = () => {
    const costNum = parseFloat(cost) || 0;
    if (costNum === 0) return;

    // Warn if over budget
    if (budget > 0 && (totalCosts + costNum) > budget) {
      Alert.alert(
        'Over Budget',
        `This purchase will exceed your budget by ${((totalCosts + costNum) - budget).toLocaleString()} RWF. Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: () => savePurchase(costNum),
          },
        ]
      );
    } else {
      savePurchase(costNum);
    }
  };

  const savePurchase = (costNum) => {
    addCost({
      id: Date.now(),
      date: todayISO(),
      qty: parseFloat(qty) || 0,
      cost: costNum,
      supplier: supplier || 'Unknown',
    });

    setQty('');
    setCost('');
    setSupplier('');
    setShowForm(false);
    setToastMessage('Purchase recorded!');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const handleSaveBudget = () => {
    const budgetNum = parseFloat(budgetInput) || 0;
    updateBudget(budgetNum);
    setShowBudgetForm(false);
    setToastMessage('Budget updated!');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Costs & Budget</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.budgetButton}
            onPress={() => {
              setShowBudgetForm(!showBudgetForm);
              setShowForm(false);
            }}
            activeOpacity={0.8}
          >
            <Icon name="edit" size={14} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setShowForm(!showForm);
              setShowBudgetForm(false);
            }}
            activeOpacity={0.8}
          >
            <Icon name={showForm ? 'close' : 'plus'} size={16} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              {showForm ? 'Close' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </FadeInView>

      {/* Summary Cards */}
      <FadeInView delay={80} style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Icon name="dollarSign" size={14} color={COLORS.textMuted} />
            <Text style={styles.summaryLabel}>Food Costs</Text>
          </View>
          <Text style={styles.summaryValue}>{totalCosts.toLocaleString()} RWF</Text>
        </View>
        <View style={[styles.summaryCard, remaining >= 0 ? styles.summaryCardGreen : styles.summaryCardRed]}>
          <View style={styles.summaryHeader}>
            <Icon name="save" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.summaryLabelLight}>Remaining</Text>
          </View>
          <Text style={styles.summaryValueLight}>
            {remaining.toLocaleString()} RWF
          </Text>
        </View>
      </FadeInView>

      {/* Budget Progress Bar */}
      {budget > 0 && (
        <FadeInView delay={120} style={styles.budgetBar}>
          <View style={styles.budgetBarHeader}>
            <Text style={styles.budgetBarLabel}>
              Budget: {budget.toLocaleString()} RWF
            </Text>
            <Text style={[
              styles.budgetBarPercent,
              budgetUsedPercent > 90 ? { color: COLORS.danger } : {},
            ]}>
              {budgetUsedPercent.toFixed(0)}% used
            </Text>
          </View>
          <View style={styles.budgetBarTrack}>
            <View style={[
              styles.budgetBarFill,
              {
                width: `${budgetUsedPercent}%`,
                backgroundColor: budgetUsedPercent > 90 ? COLORS.danger : budgetUsedPercent > 70 ? COLORS.accent : COLORS.primary,
              },
            ]} />
          </View>
        </FadeInView>
      )}

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Budget Form */}
        {showBudgetForm && (
          <FadeInView delay={0} style={styles.card}>
            <Text style={styles.cardTitle}>Set Monthly Budget</Text>
            <Input
              label="Budget Amount (RWF)"
              value={budgetInput}
              onChangeText={setBudgetInput}
              placeholder="e.g. 50000"
              keyboardType="number-pad"
            />
            <Button title="Save Budget" onPress={handleSaveBudget} />
          </FadeInView>
        )}

        {/* Cost Form */}
        {showForm && (
          <FadeInView delay={0} style={styles.card}>
            <View style={styles.fieldRow}>
              <Text style={styles.label}>Date</Text>
              <View style={styles.dateBox}>
                <Icon name="calendar" size={16} color={COLORS.textSecondary} />
                <Text style={styles.dateText}>{todayDisplay()}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Input label="Quantity (kg)" value={qty} onChangeText={setQty} placeholder="0" keyboardType="decimal-pad" />
              </View>
              <View style={styles.halfField}>
                <Input label="Cost (RWF)" value={cost} onChangeText={setCost} placeholder="0" keyboardType="number-pad" />
              </View>
            </View>

            <Input label="Supplier" value={supplier} onChangeText={setSupplier} placeholder="Supplier name" />

            <Button title="Save Purchase" onPress={handleSave} />
          </FadeInView>
        )}

        {/* Records */}
        {costs.length === 0 ? (
          <FadeInView delay={150} style={styles.emptyState}>
            <Icon name="dollarSign" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No food purchases recorded yet</Text>
          </FadeInView>
        ) : (
          costs.map((record, index) => (
            <FadeInView key={record.id} delay={index * 60} style={styles.recordCard}>
              <View>
                <Text style={styles.recordDate}>{record.date}</Text>
                <Text style={styles.recordDetails}>{record.qty}kg · {record.supplier}</Text>
              </View>
              <Text style={styles.recordCost}>-{record.cost.toLocaleString()} RWF</Text>
            </FadeInView>
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingHorizontal: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text, letterSpacing: -0.5 },
  headerButtons: { flexDirection: 'row', gap: 8 },
  budgetButton: { width: 42, height: 42, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  addButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  addButtonText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },

  // Summary
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  summaryCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  summaryCardGreen: { backgroundColor: COLORS.primary },
  summaryCardRed: { backgroundColor: COLORS.danger },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  summaryLabel: { fontSize: 12, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  summaryValue: { fontSize: 22, fontFamily: COLORS.fontExtraBold, color: COLORS.text },
  summaryLabelLight: { fontSize: 12, fontFamily: COLORS.fontMedium, color: 'rgba(255,255,255,0.85)' },
  summaryValueLight: { fontSize: 22, fontFamily: COLORS.fontExtraBold, color: '#FFFFFF' },

  // Budget bar
  budgetBar: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  budgetBarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  budgetBarLabel: { fontSize: 12, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  budgetBarPercent: { fontSize: 12, fontFamily: COLORS.fontSemiBold, color: COLORS.primary },
  budgetBarTrack: { height: 8, backgroundColor: COLORS.borderLight, borderRadius: 4, overflow: 'hidden' },
  budgetBarFill: { height: '100%', borderRadius: 4 },

  // Card
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  cardTitle: { fontSize: 16, fontFamily: COLORS.fontBold, color: COLORS.text, marginBottom: 16 },
  fieldRow: { marginBottom: 16 },
  label: { fontSize: 14, fontFamily: COLORS.fontSemiBold, color: COLORS.text, marginBottom: 6 },
  dateBox: { backgroundColor: COLORS.cream, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateText: { fontSize: 16, color: COLORS.text, fontFamily: COLORS.fontRegular },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },

  // Empty + Records
  emptyState: { alignItems: 'center', paddingVertical: 60, opacity: 0.5 },
  emptyText: { fontSize: 15, color: COLORS.textMuted, fontFamily: COLORS.fontMedium, marginTop: 12 },
  recordCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  recordDate: { fontSize: 15, fontFamily: COLORS.fontBold, color: COLORS.text },
  recordDetails: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, fontFamily: COLORS.fontRegular },
  recordCost: { fontSize: 15, fontFamily: COLORS.fontExtraBold, color: COLORS.danger },

  // Toast
  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});