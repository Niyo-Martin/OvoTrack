// src/components/Icon.js
// ─── Centralized Icon Component ─────────────────────────────────
// All icons used in OvoTrack are defined here. This means:
// 1. Consistent sizing and color across the app
// 2. Easy to swap icon sets later
// 3. One import instead of many
//
// We use Feather icons (clean, minimal) as the primary set
// and MaterialCommunityIcons for specific ones like eggs.

import React from 'react';
import {
  Feather,
  MaterialCommunityIcons,
  Ionicons,
} from '@expo/vector-icons';

// Map of all icons used in the app
// This makes it easy to see every icon at a glance
const ICON_MAP = {
  // Navigation & tabs
  dashboard: { set: 'feather', name: 'grid' },
  production: { set: 'material', name: 'egg-outline' },
  sales: { set: 'feather', name: 'shopping-cart' },
  costs: { set: 'feather', name: 'dollar-sign' },
  settings: { set: 'feather', name: 'settings' },
  report: { set: 'feather', name: 'file-text' },

  // Actions
  plus: { set: 'feather', name: 'plus' },
  save: { set: 'feather', name: 'save' },
  check: { set: 'feather', name: 'check' },
  close: { set: 'feather', name: 'x' },
  logout: { set: 'feather', name: 'log-out' },
  edit: { set: 'feather', name: 'edit-2' },
  calendar: { set: 'feather', name: 'calendar' },
  chevronDown: { set: 'feather', name: 'chevron-down' },

  // Dashboard KPIs
  chicken: { set: 'material', name: 'bird' },
  egg: { set: 'material', name: 'egg-outline' },
  trendUp: { set: 'feather', name: 'trending-up' },
  dollarSign: { set: 'feather', name: 'dollar-sign' },
  package: { set: 'feather', name: 'package' },
  barChart: { set: 'feather', name: 'bar-chart-2' },

  // Auth
  phone: { set: 'feather', name: 'phone' },
  key: { set: 'feather', name: 'key' },
  user: { set: 'feather', name: 'user' },
  home: { set: 'feather', name: 'home' },
};

export default function Icon({ name, size = 22, color = '#1A1A1A' }) {
  const icon = ICON_MAP[name];

  if (!icon) {
    console.warn(`Icon "${name}" not found in ICON_MAP`);
    return null;
  }

  switch (icon.set) {
    case 'feather':
      return <Feather name={icon.name} size={size} color={color} />;
    case 'material':
      return <MaterialCommunityIcons name={icon.name} size={size} color={color} />;
    case 'ionicons':
      return <Ionicons name={icon.name} size={size} color={color} />;
    default:
      return null;
  }
}