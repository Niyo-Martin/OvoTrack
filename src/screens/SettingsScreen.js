// src/screens/SettingsScreen.js
// ─── Updated: Icons, fonts, animations ──────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import COLORS from '../constants/colors';
import Button from '../components/Button';
import Input from '../components/Input';
import Icon from '../components/Icon';
import { useData } from '../context/DataContext';
import { logOut } from '../services/authService';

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

export default function SettingsScreen({ navigation }) {
  const { farmer, setFarmer } = useData();

  const [name, setName] = useState(farmer.name);
  const [farm, setFarm] = useState(farmer.farm);
  const [showToast, setShowToast] = useState(false);

  const handleSave = () => {
    setFarmer({ ...farmer, name, farm });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            const result = await logOut();
            if (!result.success) {
              Alert.alert('Error', 'Failed to log out. Try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <FadeInView delay={0}>
          <Text style={styles.title}>Settings</Text>
        </FadeInView>

        <FadeInView delay={100} style={styles.card}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Icon name="user" size={26} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.profileName}>{farmer.name}</Text>
              <View style={styles.phoneRow}>
                <Icon name="phone" size={13} color={COLORS.textSecondary} />
                <Text style={styles.profilePhone}>{farmer.phone}</Text>
              </View>
            </View>
          </View>

          <Input label="Farmer Name" value={name} onChangeText={setName} />
          <Input label="Farm Name" value={farm} onChangeText={setFarm} />
          <Button title="Save Changes" onPress={handleSave} />
        </FadeInView>

        <FadeInView delay={200}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Icon name="logout" size={18} color={COLORS.danger} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </FadeInView>

        <View style={{ height: 30 }} />
      </ScrollView>

      {showToast && (
        <View style={styles.toast}>
          <Icon name="check" size={16} color="#FFFFFF" />
          <Text style={styles.toastText}>Settings saved!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, paddingHorizontal: 20, paddingTop: 60 },
  title: { fontSize: 26, fontFamily: COLORS.fontExtraBold, color: COLORS.text, letterSpacing: -0.5, marginBottom: 24 },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center' },
  profileName: { fontSize: 18, fontFamily: COLORS.fontBold, color: COLORS.text },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  profilePhone: { fontSize: 13, color: COLORS.textSecondary, fontFamily: COLORS.fontRegular },
  logoutButton: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 14, paddingVertical: 16, alignItems: 'center', backgroundColor: COLORS.white, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  logoutText: { fontSize: 16, fontFamily: COLORS.fontSemiBold, color: COLORS.danger },
  toast: { position: 'absolute', bottom: 80, left: 20, right: 20, backgroundColor: COLORS.primaryDark, padding: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 8 },
  toastText: { color: COLORS.white, fontSize: 14, fontFamily: COLORS.fontSemiBold },
});