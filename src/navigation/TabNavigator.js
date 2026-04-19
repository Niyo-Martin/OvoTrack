import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import COLORS from '../constants/colors';
import Icon from '../components/Icon';

import DashboardScreen from '../screens/DashboardScreen';
import ProductionScreen from '../screens/ProductionScreen';
import SalesScreen from '../screens/SalesScreen';
import CostsScreen from '../screens/CostsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ChickensScreen from '../screens/ChickensScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.borderLight,
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 10,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0.04,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: COLORS.fontSemiBold,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="dashboard" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Production"
        component={ProductionScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="production" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Sales"
        component={SalesScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="sales" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Costs"
        component={CostsScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="costs" size={20} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          tabBarIcon: ({ color }) => (
            <Icon name="barChart" size={20} color={color} />
          ),
        }}
      />
      {/* Hidden screens — accessible via navigation but not shown in tab bar */}
      <Tab.Screen
       name="Chickens"
       component={ChickensScreen}
       options={{
       tabBarItemStyle: { display: 'none' },
      tabBarButton: () => null,
  }}
      />
      <Tab.Screen
        name="Settings"
  component={SettingsScreen}
  options={{
    tabBarItemStyle: { display: 'none' },
    tabBarButton: () => null,
        }}
      />
    </Tab.Navigator>
  );
}