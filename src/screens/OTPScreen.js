// src/screens/OTPScreen.js
// ─── Updated: Real OTP verification ─────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import COLORS from '../constants/colors';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { verifyOTP } from '../services/authService';
import { useData } from '../context/DataContext';
import { getProfile } from '../services/dbService';

export default function OTPScreen({ navigation, route }) {
  const phone = route.params?.phone || '';
  const confirmation = route.params?.confirmation;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef([]);
  const { setUserId, setFarmer } = useData();

  // Animation
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslate = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1, duration: 400, useNativeDriver: true,
      }),
      Animated.timing(cardTranslate, {
        toValue: 0, duration: 400, useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleChange = (text, index) => {
    if (text.length > 1) text = text[text.length - 1];
    if (text && !/^\d$/.test(text)) return;

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      Alert.alert('Error', 'Please enter the full 6-digit code');
      return;
    }

    if (!confirmation) {
      Alert.alert('Error', 'No verification session. Please go back and try again.');
      return;
    }

    setIsLoading(true);
    const result = await verifyOTP(confirmation, code);
    setIsLoading(false);

    if (result.success) {
      const uid = result.user.uid;
      setUserId(uid);

      // Check if user has a profile
      const profileResult = await getProfile(uid);

      if (profileResult.success && profileResult.data) {
        // Returning user
        setFarmer(profileResult.data);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainApp' }],
        });
      } else {
        // New user — go to profile setup
        navigation.navigate('ProfileSetup', { phone });
      }
    } else {
      Alert.alert('Verification Failed', result.error || 'Invalid code');
    }
  };

  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logoArea}>
        <View style={styles.logoCircle}>
          <Icon name="egg" size={48} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>OvoTrack</Text>
        <Text style={styles.subtitle}>Poultry Farm Management</Text>
      </View>

      {/* OTP Card */}
      <Animated.View style={[
        styles.card,
        { opacity: cardOpacity, transform: [{ translateY: cardTranslate }] },
      ]}>
        <View style={styles.cardHeader}>
          <Icon name="key" size={20} color={COLORS.primary} />
          <Text style={styles.cardTitle}>Verify OTP</Text>
        </View>

        <Text style={styles.sentText}>Code sent to {phone}</Text>
        <Text style={styles.label}>Enter 6-digit code</Text>

        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              style={[styles.otpBox, digit ? styles.otpBoxFilled : null]}
              value={digit}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
            />
          ))}
        </View>

        <Button
          title={isLoading ? 'Verifying...' : 'Verify'}
          onPress={handleVerify}
        />

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.changeNumber}>Change number</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: COLORS.cream,
    justifyContent: 'center', paddingHorizontal: 24,
  },
  logoArea: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: COLORS.white, alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 12, elevation: 6,
  },
  title: {
    fontSize: 30, fontFamily: COLORS.fontExtraBold,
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
    gap: 10, marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18, fontFamily: COLORS.fontBold, color: COLORS.text,
  },
  sentText: {
    fontSize: 13, color: COLORS.textSecondary,
    marginBottom: 20, fontFamily: COLORS.fontRegular,
  },
  label: {
    fontSize: 14, fontFamily: COLORS.fontSemiBold,
    color: COLORS.text, marginBottom: 10,
  },
  otpRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    gap: 8, marginBottom: 20,
  },
  otpBox: {
    flex: 1, height: 52, borderRadius: 12, borderWidth: 1.5,
    borderColor: COLORS.border, backgroundColor: COLORS.cream,
    fontSize: 22, fontFamily: COLORS.fontBold, color: COLORS.text,
  },
  otpBoxFilled: {
    borderColor: COLORS.primary, backgroundColor: COLORS.white,
  },
  changeNumber: {
    textAlign: 'center', color: COLORS.primary,
    fontSize: 14, fontFamily: COLORS.fontSemiBold, marginTop: 16,
  },
});