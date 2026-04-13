// src/screens/ProductionScreen.js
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

export default function ProductionScreen() {
  const { productions, addProduction } = useData();

  const [showForm, setShowForm] = useState(false);
  const [total, setTotal] = useState('');
  const [broken, setBroken] = useState('');
  const [defective, setDefective] = useState('');
  const [showToast, setShowToast] = useState(false);

  const totalNum = parseInt(total) || 0;
  const brokenNum = parseInt(broken) || 0;
  const defectiveNum = parseInt(defective) || 0;
  const usableEggs = Math.max(0, totalNum - brokenNum - defectiveNum);
  const trays = Math.floor(usableEggs / 30);

  const handleSave = () => {
    if (!total || totalNum === 0) return;

    addProduction({
      id: Date.now(),
      date: todayISO(),
      total: totalNum,
      broken: brokenNum,
      defective: defectiveNum,
    });

    setTotal('');
    setBroken('');
    setDefective('');
    setShowForm(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <FadeInView delay={0} style={styles.header}>
        <Text style={styles.title}>Egg Production</Text>
        <TouchableOpacity
          style={styles.recordButton}
          onPress={() => setShowForm(!showForm)}
          activeOpacity={0.8}
        >
          <Icon name={showForm ? 'close' : 'plus'} size={16} color="#FFFFFF" />
          <Text style={styles.recordButtonText}>
            {showForm ? 'Close' : 'Record'}
          </Text>
        </TouchableOpacity>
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

            <Input
              label="Total Eggs Collected"
              value={total}
              onChangeText={setTotal}
              placeholder="0"
              keyboardType="number-pad"
            />

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Input
                  label="Broken"
                  value={broken}
                  onChangeText={setBroken}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.halfField}>
                <Input
                  label="Defective"
                  value={defective}
                  onChangeText={setDefective}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Usable eggs</Text>
              <Text style={styles.summaryValue}>
                {usableEggs} ({trays} trays)
              </Text>
            </View>

            <Button title="Save Collection" onPress={handleSave} />
          </FadeInView>
        )}

        {productions.length === 0 ? (
          <FadeInView delay={100} style={styles.emptyState}>
            <Icon name="egg" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No collections recorded yet</Text>
          </FadeInView>
        ) : (
          productions.map((record, index) => {
            const recordUsable = record.total - record.broken - record.defective;
            const recordTrays = Math.floor(recordUsable / 30);

            return (
              <FadeInView key={record.id} delay={index * 60} style={styles.recordCard}>
                <View>
                  <Text style={styles.recordDate}>{record.date}</Text>
                  <Text style={styles.recordDetails}>
                    ~{recordUsable} usable · {record.broken} broken · {record.defective} defective
                  </Text>
                </View>
                <View style={styles.recordRight}>
                  <Text style={styles.recordTotal}>{record.total} eggs</Text>
                  <Text style={styles.recordTrays}>~{recordTrays} trays</Text>
                </View>
              </FadeInView>
            );
          })
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>Egg collection recorded!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  recordButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recordButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  fieldRow: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.text,
    marginBottom: 6,
  },
  dateBox: {
    backgroundColor: COLORS.cream,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.text,
    fontFamily: COLORS.fontRegular,
  },
  row: { flexDirection: 'row', gap: 12 },
  halfField: { flex: 1 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: COLORS.fontMedium,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: COLORS.fontBold,
    color: COLORS.text,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textMuted,
    fontFamily: COLORS.fontMedium,
    marginTop: 12,
  },
  recordCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  recordDate: {
    fontSize: 15,
    fontFamily: COLORS.fontBold,
    color: COLORS.text,
  },
  recordDetails: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    fontFamily: COLORS.fontRegular,
  },
  recordRight: { alignItems: 'flex-end' },
  recordTotal: {
    fontSize: 17,
    fontFamily: COLORS.fontExtraBold,
    color: COLORS.text,
  },
  recordTrays: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: COLORS.fontRegular,
  },
  toast: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    right: 20,
    backgroundColor: COLORS.primaryDark,
    padding: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
  },
});