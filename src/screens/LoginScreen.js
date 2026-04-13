// src/screens/LoginScreen.js
// ─── Updated: Real phone OTP ────────────────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, Animated } from 'react-native';
import COLORS from '../constants/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Icon from '../components/Icon';
import { sendOTP } from '../services/authService';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Animations
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(30)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1, tension: 50, friction: 7, useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1, duration: 500, useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(cardTranslate, {
          toValue: 0, duration: 400, useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1, duration: 400, useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const handleSendOTP = async () => {
    if (!phone) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    setIsLoading(true);
    const result = await sendOTP(phone);
    setIsLoading(false);

    if (result.success) {
      // Pass the confirmation object to OTP screen
      navigation.navigate('OTP', {
        phone,
        confirmation: result.confirmation,
      });
    } else {
      Alert.alert('Error', result.error || 'Failed to send OTP');
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.logoArea,
        { opacity: logoOpacity, transform: [{ scale: logoScale }] },
      ]}>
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
          <Icon name="phone" size={20} color={COLORS.primary} />
          <Text style={styles.cardTitle}>Enter Phone Number</Text>
        </View>

        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          placeholder="+250 780 580 740"
          keyboardType="phone-pad"
        />

        <Button
          title={isLoading ? 'Sending...' : 'Send OTP'}
          onPress={handleSendOTP}
        />

        <Text style={styles.helpText}>
          We'll send a verification code to this number
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoArea: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: COLORS.white, alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 6,
  },
  title: {
    fontSize: 32, fontFamily: COLORS.fontExtraBold,
    color: COLORS.text, letterSpacing: -1,
  },
  subtitle: {
    fontSize: 15, color: COLORS.textSecondary,
    marginTop: 4, fontFamily: COLORS.fontMedium,
  },
  card: {
    backgroundColor: COLORS.white, borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18, fontFamily: COLORS.fontBold, color: COLORS.text,
  },
  helpText: {
    textAlign: 'center', color: COLORS.textMuted,
    fontSize: 13, marginTop: 16, fontFamily: COLORS.fontRegular,
  },
});