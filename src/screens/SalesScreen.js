// src/screens/SalesScreen.js
// ─── Updated: Sell by trays with price per tray ─────────────────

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
import Select from '../components/Select';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';

const EGGS_PER_TRAY = 30;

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

export default function SalesScreen() {
  const { sales, addSale } = useData();

  const [showForm, setShowForm] = useState(false);
  const [eggSize, setEggSize] = useState('Large');
  const [trays, setTrays] = useState('');
  const [pricePerTray, setPricePerTray] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Auto-calculations
  const traysNum = parseInt(trays) || 0;
  const priceNum = parseFloat(pricePerTray) || 0;
  const totalEggs = traysNum * EGGS_PER_TRAY;
  const totalAmount = traysNum * priceNum;

  // Aggregate stats
  const totalSoldTrays = sales.reduce((sum, s) => sum + (s.trays || Math.floor(s.quantity / EGGS_PER_TRAY)), 0);
  const totalSoldEggs = sales.reduce((sum, s) => sum + s.quantity, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + (s.totalAmount || s.quantity * s.price), 0);

  const handleSave = () => {
    if (traysNum === 0 || priceNum === 0) return;

    addSale({
      id: Date.now(),
      date: todayISO(),
      eggSize,
      trays: traysNum,
      quantity: totalEggs,
      price: priceNum / EGGS_PER_TRAY,
      pricePerTray: priceNum,
      totalAmount: totalAmount,
    });

    setTrays('');
    setPricePerTray('');
    setShowForm(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Sales</Text>
        <TouchableOpacity
          style={styles.sellButton}
          onPress={() => setShowForm(!showForm)}
          activeOpacity={0.8}
        >
          <Icon name={showForm ? 'close' : 'plus'} size={16} color="#FFFFFF" />
          <Text style={styles.sellButtonText}>
            {showForm ? 'Close' : 'Sell'}
          </Text>
        </TouchableOpacity>
      </FadeInView>

      {/* Summary Cards */}
      <FadeInView delay={80} style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Icon name="sales" size={14} color={COLORS.textMuted} />
            <Text style={styles.summaryLabel}>Total Sold</Text>
          </View>
          <Text style={styles.summaryValue}>{totalSoldTrays}</Text>
          <Text style={styles.summarySub}>trays ({totalSoldEggs} eggs)</Text>
        </View>
        <View style={[styles.summaryCard, styles.summaryCardGold]}>
          <View style={styles.summaryHeader}>
            <Icon name="dollarSign" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.summaryLabelLight}>Revenue</Text>
          </View>
          <Text style={styles.summaryValueLight}>
            {totalRevenue.toLocaleString()}
          </Text>
          <Text style={styles.summarySubLight}>RWF</Text>
        </View>
      </FadeInView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {showForm && (
          <FadeInView delay={0} style={styles.card}>
            {/* Date */}
            <View style={styles.fieldRow}>
              <Text style={styles.label}>Date</Text>
              <View style={styles.dateBox}>
                <Icon name="calendar" size={16} color={COLORS.textSecondary} />
                <Text style={styles.dateText}>{todayDisplay()}</Text>
              </View>
            </View>

            {/* Egg Size */}
            <Select
              label="Egg Size"
              value={eggSize}
              onValueChange={setEggSize}
              options={[
                { value: 'Large', label: 'Large' },
                { value: 'Small', label: 'Small' },
              ]}
            />

            {/* Trays + Price per Tray */}
            <View style={styles.row}>
              <View style={styles.halfField}>
                <Input
                  label="Number of Trays"
                  value={trays}
                  onChangeText={setTrays}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.halfField}>
                <Input
                  label="Price/Tray (RWF)"
                  value={pricePerTray}
                  onChangeText={setPricePerTray}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            {/* Auto-calculated info */}
            <View style={styles.calcRow}>
              <Text style={styles.calcLabel}>Eggs</Text>
              <Text style={styles.calcValue}>{totalEggs} eggs ({traysNum} × {EGGS_PER_TRAY})</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{totalAmount.toLocaleString()} RWF</Text>
            </View>

            <Button
              title="Record Sale"
              onPress={handleSave}
              style={{ backgroundColor: COLORS.accent }}
            />
          </FadeInView>
        )}

        {/* Records List */}
        {sales.length === 0 ? (
          <FadeInView delay={150} style={styles.emptyState}>
            <Icon name="sales" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No sales recorded yet</Text>
          </FadeInView>
        ) : (
          sales.map((sale, index) => {
            const saleTrays = sale.trays || Math.floor(sale.quantity / EGGS_PER_TRAY);
            const saleTotal = sale.totalAmount || (sale.quantity * sale.price);

            return (
              <FadeInView key={sale.id} delay={index * 60} style={styles.recordCard}>
                <View>
                  <Text style={styles.recordDate}>{sale.date}</Text>
                  <Text style={styles.recordDetails}>
                    {sale.eggSize} · {saleTrays} trays @ {(sale.pricePerTray || sale.price * EGGS_PER_TRAY).toLocaleString()} RWF
                  </Text>
                </View>
                <Text style={styles.recordTotal}>
                  {saleTotal.toLocaleString()} RWF
                </Text>
              </FadeInView>
            );
          })
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>Sale recorded!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingHorizontal: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text, letterSpacing: -0.5 },
  sellButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  sellButtonText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },

  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  summaryCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  summaryCardGold: { backgroundColor: COLORS.accent },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  summaryLabel: { fontSize: 12, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  summaryValue: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text },
  summarySub: { fontSize: 11, fontFamily: COLORS.fontRegular, color: COLORS.textMuted },
  summaryLabelLight: { fontSize: 12, fontFamily: COLORS.fontMedium, color: 'rgba(255,255,255,0.85)' },
  summaryValueLight: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: '#FFFFFF' },
  summarySubLight: { fontSize: 11, fontFamily: COLORS.fontRegular, color: 'rgba(255,255,255,0.7)' },

  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  fieldRow: { marginBottom: 16 },
  label: { fontSize: 14, fontFamily: COLORS.fontSemiBold, color: COLORS.text, marginBottom: 6 },
  dateBox: { backgroundColor: COLORS.cream, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateText: { fontSize: 16, color: COLORS.text, fontFamily: COLORS.fontRegular },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },

  calcRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.cream, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8 },
  calcLabel: { fontSize: 13, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  calcValue: { fontSize: 13, fontFamily: COLORS.fontSemiBold, color: COLORS.text },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.primary + '10', borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: COLORS.primary + '20' },
  totalLabel: { fontSize: 14, fontFamily: COLORS.fontMedium, color: COLORS.primary },
  totalValue: { fontSize: 16, fontFamily: COLORS.fontBold, color: COLORS.primary },

  emptyState: { alignItems: 'center', paddingVertical: 60, opacity: 0.5 },
  emptyText: { fontSize: 15, color: COLORS.textMuted, fontFamily: COLORS.fontMedium, marginTop: 12 },

  recordCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  recordDate: { fontSize: 15, fontFamily: COLORS.fontBold, color: COLORS.text },
  recordDetails: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, fontFamily: COLORS.fontRegular },
  recordTotal: { fontSize: 15, fontFamily: COLORS.fontExtraBold, color: COLORS.primary },

  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});