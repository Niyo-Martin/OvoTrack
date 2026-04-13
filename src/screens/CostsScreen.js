// src/screens/CostsScreen.js
// ─── Updated: Icons, fonts, animations ──────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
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
  const { sales, costs, addCost } = useData();

  const [showForm, setShowForm] = useState(false);
  const [qty, setQty] = useState('');
  const [cost, setCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [showToast, setShowToast] = useState(false);

  const totalCosts = costs.reduce((sum, c) => sum + c.cost, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + s.quantity * s.price, 0);
  const remaining = totalRevenue - totalCosts;

  const handleSave = () => {
    const costNum = parseFloat(cost) || 0;
    if (costNum === 0) return;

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
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Costs & Budget</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="calendar" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowForm(!showForm)}
            activeOpacity={0.8}
          >
            <Icon name={showForm ? 'close' : 'plus'} size={16} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              {showForm ? 'Close' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </FadeInView>

      <FadeInView delay={80} style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Icon name="dollarSign" size={14} color={COLORS.textMuted} />
            <Text style={styles.summaryLabel}>Food Costs</Text>
          </View>
          <Text style={styles.summaryValue}>${totalCosts.toLocaleString()}</Text>
        </View>
        <View style={[styles.summaryCard, styles.summaryCardGreen]}>
          <View style={styles.summaryHeader}>
            <Icon name="save" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.summaryLabelLight}>Remaining</Text>
          </View>
          <Text style={styles.summaryValueLight}>${remaining.toLocaleString()}</Text>
        </View>
      </FadeInView>

      <ScrollView showsVerticalScrollIndicator={false}>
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
                <Input label="Cost ($)" value={cost} onChangeText={setCost} placeholder="0" keyboardType="decimal-pad" />
              </View>
            </View>

            <Input label="Supplier" value={supplier} onChangeText={setSupplier} placeholder="Supplier name" />

            <Button title="Save Purchase" onPress={handleSave} />
          </FadeInView>
        )}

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
              <Text style={styles.recordCost}>-${record.cost.toFixed(2)}</Text>
            </FadeInView>
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>Purchase recorded!</Text>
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
  iconButton: { width: 42, height: 42, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  addButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  addButtonText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  summaryCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  summaryCardGreen: { backgroundColor: COLORS.primary },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  summaryLabel: { fontSize: 12, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  summaryValue: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text },
  summaryLabelLight: { fontSize: 12, fontFamily: COLORS.fontMedium, color: 'rgba(255,255,255,0.85)' },
  summaryValueLight: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: '#FFFFFF' },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  fieldRow: { marginBottom: 16 },
  label: { fontSize: 14, fontFamily: COLORS.fontSemiBold, color: COLORS.text, marginBottom: 6 },
  dateBox: { backgroundColor: COLORS.cream, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateText: { fontSize: 16, color: COLORS.text, fontFamily: COLORS.fontRegular },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  emptyState: { alignItems: 'center', paddingVertical: 60, opacity: 0.5 },
  emptyText: { fontSize: 15, color: COLORS.textMuted, fontFamily: COLORS.fontMedium, marginTop: 12 },
  recordCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  recordDate: { fontSize: 15, fontFamily: COLORS.fontBold, color: COLORS.text },
  recordDetails: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, fontFamily: COLORS.fontRegular },
  recordCost: { fontSize: 17, fontFamily: COLORS.fontExtraBold, color: COLORS.danger },
  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});