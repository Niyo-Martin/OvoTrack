// App.js
// ─── Updated: Custom fonts + icons ──────────────────────────────

import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import OTPScreen from './src/screens/OTPScreen';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
} from '@expo-google-fonts/dm-sans';
import { DataProvider, useData } from './src/context/DataContext';
import { onAuthChange } from './src/services/authService';

import LoginScreen from './src/screens/LoginScreen';
import ProfileSetupScreen from './src/screens/ProfileSetupScreen';
import TabNavigator from './src/navigation/TabNavigator';

const Stack = createNativeStackNavigator();

// Keep splash screen visible while loading fonts
SplashScreen.preventAutoHideAsync();

function LoadingScreen() {
  return (
    <View style={loadStyles.container}>
      <Text style={loadStyles.emoji}>🐔</Text>
      <Text style={loadStyles.text}>Loading OvoTrack...</Text>
    </View>
  );
}

const loadStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF6F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 64, marginBottom: 16 },
  text: { fontSize: 16, color: '#6B7280', fontFamily: 'DMSans_500Medium' },
});

function AppContent() {
  const [checking, setChecking] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const { setUserId, profileLoaded, loading } = useData();

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setFirebaseUser(user);
      setUserId(user ? user.uid : null);
      setChecking(false);
    });
    return unsubscribe;
  }, []);

  if (checking || (firebaseUser && loading)) {
    return <LoadingScreen />;
  }

  const isLoggedIn = firebaseUser !== null;

  return (
    <NavigationContainer key={isLoggedIn ? 'loggedIn' : 'loggedOut'}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {!isLoggedIn ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="OTP" component={OTPScreen} />
            <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
            <Stack.Screen name="MainApp" component={TabNavigator} />
          </>
        ) : !profileLoaded ? (
          <>
            <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
            <Stack.Screen name="MainApp" component={TabNavigator} />
          </>
        ) : (
          <Stack.Screen name="MainApp" component={TabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    DMSans_800ExtraBold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </View>
  );
}