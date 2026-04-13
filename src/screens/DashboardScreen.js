// src/screens/DashboardScreen.js
// ─── Updated: Icons, fonts, fade-in animations ─────────────────

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import COLORS from '../constants/colors';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Animated card component — fades in with a staggered delay
function FadeInView({ delay = 0, children, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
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

export default function DashboardScreen({ navigation }) {
  const { farmer, productions, sales, costs, chickens } = useData();

  // KPI calculations
  const todayProductions = productions.filter((p) => p.date === todayISO());
  const eggsToday = todayProductions.reduce(
    (sum, p) => sum + (p.total - p.broken - p.defective), 0
  );
  const traysToday = Math.floor(eggsToday / 30);
  const totalSold = sales.reduce((sum, s) => sum + s.quantity, 0);
  const totalRevenue = sales.reduce((sum, s) => sum + s.quantity * s.price, 0);
  const totalCosts = costs.reduce((sum, c) => sum + c.cost, 0);
  const profit = totalRevenue - totalCosts;
  const totalUsableEggs = productions.reduce(
    (sum, p) => sum + (p.total - p.broken - p.defective), 0
  );
  const inventoryEggs = Math.max(0, totalUsableEggs - totalSold);
  const inventoryTrays = Math.floor(inventoryEggs / 30);
  const productivity = chickens > 0 ? (eggsToday / chickens).toFixed(1) : '0.0';

  const quickActions = [
    { label: 'Record Eggs', icon: 'egg', bg: COLORS.primary, tab: 'Production' },
    { label: 'Record Sale', icon: 'dollarSign', bg: COLORS.accent, tab: 'Sales' },
    { label: 'Chickens', icon: 'chicken', bg: COLORS.success, tab: null },
    { label: 'Reports', icon: 'barChart', bg: '#5B7FD6', tab: null },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <FadeInView delay={0}>
        <Text style={styles.welcome}>Welcome back, {farmer.name} 👋</Text>
        <Text style={styles.farmName}>{farmer.farm}</Text>
      </FadeInView>

      {/* Quick Actions */}
      <FadeInView delay={100} style={styles.actionsRow}>
        {quickActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={styles.actionButton}
            onPress={() => action.tab && navigation.navigate(action.tab)}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
              <Icon name={action.icon} size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </FadeInView>

      {/* Section Title */}
      <FadeInView delay={200}>
        <Text style={styles.sectionTitle}>Farm Overview</Text>
      </FadeInView>

      {/* KPI Grid */}
      <View style={styles.kpiGrid}>
        {/* Total Chickens */}
        <FadeInView delay={250} style={[styles.kpiCard, styles.kpiCardGreen]}>
          <View style={styles.kpiHeader}>
            <Icon name="chicken" size={16} color="rgba(255,255,255,0.85)" />
            <Text style={styles.kpiLabelLight}>Total Chickens</Text>
          </View>
          <Text style={styles.kpiValueLight}>{chickens}</Text>
          <Text style={styles.kpiSubLight}>0 laying</Text>
        </FadeInView>

        {/* Eggs Today */}
        <FadeInView delay={300} style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Icon name="egg" size={16} color={COLORS.textMuted} />
            <Text style={styles.kpiLabel}>Eggs Today</Text>
          </View>
          <Text style={styles.kpiValue}>{eggsToday}</Text>
          <Text style={styles.kpiSub}>{traysToday} trays</Text>
        </FadeInView>

        {/* Inventory */}
        <FadeInView delay={350} style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Icon name="package" size={16} color={COLORS.textMuted} />
            <Text style={styles.kpiLabel}>Inventory</Text>
          </View>
          <Text style={styles.kpiValue}>{inventoryEggs}</Text>
          <Text style={styles.kpiSub}>{inventoryTrays} trays</Text>
        </FadeInView>

        {/* Revenue */}
        <FadeInView delay={400} style={[styles.kpiCard, styles.kpiCardGold]}>
          <View style={styles.kpiHeader}>
            <Icon name="dollarSign" size={16} color="rgba(255,255,255,0.85)" />
            <Text style={styles.kpiLabelLight}>Revenue</Text>
          </View>
          <Text style={styles.kpiValueLight}>${totalRevenue.toLocaleString()}</Text>
        </FadeInView>

        {/* Productivity */}
        <FadeInView delay={450} style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Icon name="trendUp" size={16} color={COLORS.textMuted} />
            <Text style={styles.kpiLabel}>Productivity</Text>
          </View>
          <Text style={styles.kpiValue}>{productivity}</Text>
          <Text style={styles.kpiSub}>eggs/hen</Text>
        </FadeInView>

        {/* Profit */}
        <FadeInView delay={500} style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Icon name="dollarSign" size={16} color={COLORS.textMuted} />
            <Text style={styles.kpiLabel}>Profit</Text>
          </View>
          <Text style={[
            styles.kpiValue,
            { color: profit >= 0 ? COLORS.primary : COLORS.danger },
          ]}>
            ${profit.toLocaleString()}
          </Text>
          <Text style={styles.kpiSub}>Costs: ${totalCosts.toLocaleString()}</Text>
        </FadeInView>
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  welcome: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontFamily: COLORS.fontMedium,
  },
  farmName: {
    fontSize: 28,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  actionButton: {
    alignItems: 'center',
    gap: 8,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 11,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: COLORS.fontBold,
    color: COLORS.text,
    marginBottom: 14,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  kpiCardGreen: { backgroundColor: COLORS.primary },
  kpiCardGold: { backgroundColor: COLORS.accent },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 12,
    fontFamily: COLORS.fontMedium,
    color: COLORS.textSecondary,
  },
  kpiValue: {
    fontSize: 28,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
  },
  kpiSub: {
    fontSize: 12,
    fontFamily: COLORS.fontRegular,
    color: COLORS.textMuted,
  },
  kpiLabelLight: {
    fontSize: 12,
    fontFamily: COLORS.fontMedium,
    color: 'rgba(255,255,255,0.85)',
  },
  kpiValueLight: {
    fontSize: 28,
    fontFamily: COLORS.fontExtraBold,
    color: '#FFFFFF',
  },
  kpiSubLight: {
    fontSize: 12,
    fontFamily: COLORS.fontRegular,
    color: 'rgba(255,255,255,0.7)',
  },
});