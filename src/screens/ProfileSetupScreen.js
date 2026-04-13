// src/screens/ProfileSetupScreen.js
// ─── Updated: Icons, fonts, animations ──────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import COLORS from '../constants/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';

export default function ProfileSetupScreen({ navigation, route }) {
  const phone = route.params?.phone || '';
  const [farmerName, setFarmerName] = useState('');
  const [farmName, setFarmName] = useState('');
  const { setFarmer } = useData();

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(cardTranslate, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const handleGetStarted = () => {
    setFarmer({
      name: farmerName || 'Eric',
      farm: farmName || 'My Farm',
      phone: phone || '0780580740',
    });

    navigation.reset({
      index: 0,
      routes: [{ name: 'MainApp' }],
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoArea, { opacity: logoOpacity }]}>
        <View style={styles.logoCircle}>
          <Icon name="egg" size={48} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>OvoTrack</Text>
        <Text style={styles.subtitle}>Poultry Farm Management</Text>
      </Animated.View>

      <Animated.View style={[
        styles.card,
        { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
      ]}>
        <View style={styles.cardHeader}>
          <Icon name="user" size={20} color={COLORS.primary} />
          <Text style={styles.cardTitle}>Complete Profile</Text>
        </View>

        <Input
          label="Farmer Name"
          value={farmerName}
          onChangeText={setFarmerName}
          placeholder="John Doe"
        />

        <Input
          label="Farm Name"
          value={farmName}
          onChangeText={setFarmName}
          placeholder="Green Valley Farm"
        />

        <Button title="Get Started" onPress={handleGetStarted} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, justifyContent: 'center', paddingHorizontal: 24 },
  logoArea: { alignItems: 'center', marginBottom: 36 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  title: { fontSize: 30, fontFamily: COLORS.fontExtraBold, color: COLORS.text, letterSpacing: -1 },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, marginTop: 4, fontFamily: COLORS.fontMedium },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  cardTitle: { fontSize: 18, fontFamily: COLORS.fontBold, color: COLORS.text },
});