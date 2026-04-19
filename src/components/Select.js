// src/components/Select.js
// ─── Simple Select / Dropdown Component ─────────────────────────
// React Native doesn't have a native <select> like web HTML.
// This component shows the options as tappable buttons.
//
// PATTERN: Controlled component
// Just like Input, the parent controls the value and handles changes.
// The Select just displays options and reports which one was tapped.

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import COLORS from '../constants/colors';
import Icon from './Icon';

export default function Select({ label, value, onValueChange, options }) {
  // Controls whether the dropdown menu is visible
  const [open, setOpen] = useState(false);

  // Find the label text for the currently selected value
  const selectedLabel = options.find((o) => o.value === value)?.label || value;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      {/* The "button" that shows current selection */}
      <TouchableOpacity
        style={styles.selectBox}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.selectText}>{selectedLabel}</Text>
        <View style={styles.arrow}>
  <Icon name="chevronDown" size={16} color={COLORS.textMuted} />
</View>
      </TouchableOpacity>

      {/* Dropdown modal */}
      <Modal
        visible={open}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.dropdown}>
            <Text style={styles.dropdownTitle}>{label || 'Select'}</Text>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  value === option.value && styles.optionSelected,
                ]}
                onPress={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
              >
                <Text style={[
                  styles.optionText,
                  value === option.value && styles.optionTextSelected,
                ]}>
                  {option.label}
                </Text>
                {value === option.value && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.text,
    marginBottom: 6,
  },
  selectBox: {
    backgroundColor: COLORS.cream,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectText: {
    fontSize: 16,
    color: COLORS.text,
    fontFamily: COLORS.fontRegular,
  },
  arrow: {
    
  },

  // Modal overlay
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  dropdown: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  dropdownTitle: {
    fontSize: 14,
    fontFamily: COLORS.fontSemiBold,
    color: COLORS.textSecondary,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    
  },
  optionSelected: {
    backgroundColor: COLORS.cream,
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
    fontFamily: COLORS.fontRegular,
  },
  optionTextSelected: {
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: COLORS.fontBold,
  },
  checkmark: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '700',
  },
});