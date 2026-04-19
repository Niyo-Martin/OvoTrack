// src/screens/ChickensScreen.js
// ─── Chicken Management Screen ──────────────────────────────────
// Track total chickens, laying hens, and see productivity stats.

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

export default function ChickensScreen() {
  const { chickens, layingHens, updateChickens, productions } = useData();

  const [editing, setEditing] = useState(false);
  const [totalInput, setTotalInput] = useState(chickens.toString());
  const [layingInput, setLayingInput] = useState(layingHens.toString());
  const [showToast, setShowToast] = useState(false);

  // Update inputs when context values change
  useEffect(() => {
    setTotalInput(chickens.toString());
    setLayingInput(layingHens.toString());
  }, [chickens, layingHens]);

  // Calculate productivity
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const todayProductions = productions.filter((p) => p.date === todayISO());
  const eggsToday = todayProductions.reduce(
    (sum, p) => sum + (p.total - p.broken - p.defective), 0
  );

  const totalNum = parseInt(totalInput) || 0;
  const layingNum = parseInt(layingInput) || 0;
  const nonLaying = Math.max(0, totalNum - layingNum);
  const productivity = layingHens > 0 ? (eggsToday / layingHens).toFixed(1) : '0.0';
  const layingRate = totalNum > 0 ? ((layingNum / totalNum) * 100).toFixed(0) : '0';

  const handleSave = () => {
    if (layingNum > totalNum) {
      Alert.alert('Error', 'Laying hens cannot exceed total chickens');
      return;
    }

    updateChickens(totalNum, layingNum);
    setEditing(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <FadeInView delay={0} style={styles.header}>
          <Text style={styles.title}>Chickens</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setEditing(!editing)}
            activeOpacity={0.8}
          >
            <Icon name={editing ? 'close' : 'edit'} size={16} color="#FFFFFF" />
            <Text style={styles.editButtonText}>
              {editing ? 'Cancel' : 'Update'}
            </Text>
          </TouchableOpacity>
        </FadeInView>

        {/* Main Stats */}
        <FadeInView delay={80} style={styles.mainCard}>
          <View style={styles.chickenIconArea}>
            <View style={styles.chickenCircle}>
              <Icon name="chicken" size={40} color={COLORS.primary} />
            </View>
          </View>
          <Text style={styles.mainNumber}>{chickens}</Text>
          <Text style={styles.mainLabel}>Total Chickens</Text>
        </FadeInView>

        {/* Laying vs Non-Laying */}
        <FadeInView delay={150} style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardGreen]}>
            <Icon name="egg" size={18} color="rgba(255,255,255,0.85)" />
            <Text style={styles.statValueLight}>{layingHens}</Text>
            <Text style={styles.statLabelLight}>Laying hens</Text>
          </View>
          <View style={styles.statCard}>
            <Icon name="chicken" size={18} color={COLORS.textMuted} />
            <Text style={styles.statValue}>{nonLaying}</Text>
            <Text style={styles.statLabel}>Non-laying</Text>
          </View>
        </FadeInView>

        {/* Productivity Stats */}
        <FadeInView delay={200} style={styles.statsRow}>
          <View style={styles.statCard}>
            <Icon name="trendUp" size={18} color={COLORS.textMuted} />
            <Text style={styles.statValue}>{productivity}</Text>
            <Text style={styles.statLabel}>Eggs/hen today</Text>
          </View>
          <View style={[styles.statCard, styles.statCardGold]}>
            <Icon name="barChart" size={18} color="rgba(255,255,255,0.85)" />
            <Text style={styles.statValueLight}>{layingRate}%</Text>
            <Text style={styles.statLabelLight}>Laying rate</Text>
          </View>
        </FadeInView>

        {/* Edit Form */}
        {editing && (
          <FadeInView delay={0} style={styles.editCard}>
            <Text style={styles.editTitle}>Update Chicken Count</Text>

            <Input
              label="Total Chickens"
              value={totalInput}
              onChangeText={setTotalInput}
              placeholder="0"
              keyboardType="number-pad"
            />

            <Input
              label="Laying Hens"
              value={layingInput}
              onChangeText={setLayingInput}
              placeholder="0"
              keyboardType="number-pad"
            />

            {/* Visual indicator */}
            <View style={styles.breakdownRow}>
              <View style={styles.breakdownItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
                <Text style={styles.breakdownText}>Laying: {layingNum}</Text>
              </View>
              <View style={styles.breakdownItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.textMuted }]} />
                <Text style={styles.breakdownText}>Non-laying: {Math.max(0, totalNum - layingNum)}</Text>
              </View>
            </View>

            <Button title="Save Changes" onPress={handleSave} />
          </FadeInView>
        )}

        {/*{/* Tips *
        <FadeInView delay={280} style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <Icon name="trendUp" size={16} color={COLORS.primary} />
            <Text style={styles.tipTitle}>Productivity tip</Text>
          </View>
          <Text style={styles.tipText}>
            A healthy laying hen produces about 0.8–1.0 eggs per day.
            If your productivity is below 0.7, check feed quality,
            water supply, and hen health.
          </Text>
        </FadeInView> */}

        <View style={{ height: 40 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>Chicken count updated!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingHorizontal: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text, letterSpacing: -0.5 },
  editButton: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 6 },
  editButtonText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },

  // Main card
  mainCard: { backgroundColor: COLORS.white, borderRadius: 20, padding: 28, alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  chickenIconArea: { marginBottom: 12 },
  chickenCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center' },
  mainNumber: { fontSize: 48, fontFamily: COLORS.fontExtraBold, color: COLORS.text },
  mainLabel: { fontSize: 14, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary, marginTop: 4 },

  // Stat cards
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  statCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 2, elevation: 1 },
  statCardGreen: { backgroundColor: COLORS.primary },
  statCardGold: { backgroundColor: COLORS.accent },
  statValue: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text, marginTop: 8 },
  statLabel: { fontSize: 11, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary, marginTop: 2 },
  statValueLight: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: '#FFFFFF', marginTop: 8 },
  statLabelLight: { fontSize: 11, fontFamily: COLORS.fontMedium, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  // Edit card
  editCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  editTitle: { fontSize: 16, fontFamily: COLORS.fontBold, color: COLORS.text, marginBottom: 16 },
  breakdownRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16, paddingVertical: 12, backgroundColor: COLORS.cream, borderRadius: 12 },
  breakdownItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  breakdownText: { fontSize: 13, fontFamily: COLORS.fontMedium, color: COLORS.textSecondary },

  // Tip card
  //tipCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 16, borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  //tipHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  //tipTitle: { fontSize: 13, fontFamily: COLORS.fontSemiBold, color: COLORS.primary },
  //tipText: { fontSize: 13, fontFamily: COLORS.fontRegular, color: COLORS.textSecondary, lineHeight: 20 },

  // Toast
  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});