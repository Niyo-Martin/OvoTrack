// src/components/Button.js
// ─── Reusable Button Component ──────────────────────────────────
// This button is used across every screen in OvoTrack.
// Instead of writing button code 20 times, we write it once here.

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import COLORS from '../constants/colors';

// "props" are inputs you pass to a component from outside.
// Think of them like function parameters.
// Example: <Button title="Send OTP" onPress={handleSend} />
//   → title = "Send OTP"
//   → onPress = the function to run when tapped

export default function Button({ title, onPress, style, textStyle }) {
  return (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: COLORS.fontSemiBold,
  },
});