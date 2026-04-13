// src/screens/SalesScreen.js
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
import Select from '../components/Select';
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
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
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
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [showToast, setShowToast] = useState(false);

  const quantityNum = parseInt(quantity) || 0;
  const priceNum = parseFloat(price) || 0;
  const total = (quantityNum * priceNum).toFixed(2);

  const totalSold = sales.reduce((sum, s) => sum + s.quantity, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + s.quantity * s.price, 0);

  const handleSave = () => {
    if (!quantity || !price || quantityNum === 0) return;

    addSale({
      id: Date.now(),
      date: todayISO(),
      eggSize,
      quantity: quantityNum,
      price: priceNum,
    });

    setQuantity('');
    setPrice('');
    setShowForm(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Sales</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="settings" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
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
        </View>
      </FadeInView>

      {/* Summary Cards */}
      <FadeInView delay={80} style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Icon name="sales" size={14} color={COLORS.textMuted} />
            <Text style={styles.summaryLabel}>Total Sold</Text>
          </View>
          <Text style={styles.summaryValue}>{totalSold}</Text>
          <Text style={styles.summarySub}>eggs</Text>
        </View>
        <View style={[styles.summaryCard, styles.summaryCardGold]}>
          <View style={styles.summaryHeader}>
            <Icon name="sales" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.summaryLabelLight}>Revenue</Text>
          </View>
          <Text style={styles.summaryValueLight}>
            ${totalRevenue.toLocaleString()}
          </Text>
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

            <Select
              label="Egg Size"
              value={eggSize}
              onValueChange={setEggSize}
              options={[
                { value: 'Large', label: 'Large' },
                { value: 'Small', label: 'Small' },
              ]}
            />

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Input
                  label="Quantity"
                  value={quantity}
                  onChangeText={setQuantity}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.halfField}>
                <Input
                  label="Price/Egg ($)"
                  value={price}
                  onChangeText={setPrice}
                  placeholder="0"
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total}</Text>
            </View>

            <Button
              title="Record Sale"
              onPress={handleSave}
              style={{ backgroundColor: COLORS.accent }}
            />
          </FadeInView>
        )}

        {sales.length === 0 ? (
          <FadeInView delay={150} style={styles.emptyState}>
            <Icon name="sales" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No sales recorded yet</Text>
          </FadeInView>
        ) : (
          sales.map((sale, index) => (
            <FadeInView key={sale.id} delay={index * 60} style={styles.recordCard}>
              <View>
                <Text style={styles.recordDate}>{sale.date}</Text>
                <Text style={styles.recordDetails}>
                  {sale.eggSize} · {sale.quantity} eggs @ ${sale.price}
                </Text>
              </View>
              <Text style={styles.recordTotal}>
                ${(sale.quantity * sale.price).toFixed(2)}
              </Text>
            </FadeInView>
          ))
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
  headerButtons: { flexDirection: 'row', gap: 8 },
  iconButton: { width: 42, height: 42, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  sellButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  sellButtonText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
  summaryRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  summaryCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  summaryCardGold: { backgroundColor: COLORS.accent },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  summaryLabel: { fontSize: 12, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  summaryValue: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text },
  summarySub: { fontSize: 12, fontFamily: COLORS.fontRegular, color: COLORS.textMuted },
  summaryLabelLight: { fontSize: 12, fontFamily: COLORS.fontMedium, color: 'rgba(255,255,255,0.85)' },
  summaryValueLight: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: '#FFFFFF' },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  fieldRow: { marginBottom: 16 },
  label: { fontSize: 14, fontFamily: COLORS.fontSemiBold, color: COLORS.text, marginBottom: 6 },
  dateBox: { backgroundColor: COLORS.cream, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateText: { fontSize: 16, color: COLORS.text, fontFamily: COLORS.fontRegular },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.cream, borderRadius: 12, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: COLORS.borderLight },
  totalLabel: { fontSize: 14, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },
  totalValue: { fontSize: 16, fontFamily: COLORS.fontBold, color: COLORS.text },
  emptyState: { alignItems: 'center', paddingVertical: 60, opacity: 0.5 },
  emptyText: { fontSize: 15, color: COLORS.textMuted, fontFamily: COLORS.fontMedium, marginTop: 12 },
  recordCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  recordDate: { fontSize: 15, fontFamily: COLORS.fontBold, color: COLORS.text },
  recordDetails: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, fontFamily: COLORS.fontRegular },
  recordTotal: { fontSize: 17, fontFamily: COLORS.fontExtraBold, color: COLORS.primary },
  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});