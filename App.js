import React, { useEffect, useState, useCallback } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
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
import OTPScreen from './src/screens/OTPScreen';
import ProfileSetupScreen from './src/screens/ProfileSetupScreen';
import TabNavigator from './src/navigation/TabNavigator';

const Stack = createNativeStackNavigator();

SplashScreen.preventAutoHideAsync();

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

  useEffect(() => {
    if (!checking && !loading) {
      SplashScreen.hideAsync();
    }
  }, [checking, loading]);

  if (checking || (firebaseUser && loading)) {
    return null;
  }

  const isLoggedIn = firebaseUser !== null;

  return (
    <NavigationContainer key={firebaseUser ? 'app' : 'auth'}>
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

  if (!fontsLoaded) {
    return null;
  }

  return (
    <View style={{ flex: 1 }}>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </View>
  );
}