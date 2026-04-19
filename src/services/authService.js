// src/services/authService.js
// ─── Updated: Real Phone OTP Authentication ─────────────────────

import auth from '@react-native-firebase/auth';

// Send OTP to phone number
export const sendOTP = async (phoneNumber) => {
  try {
    let formatted = phoneNumber.trim();
    if (!formatted.startsWith('+')) {
      formatted = '+250' + formatted;
    }

    // The second parameter (true) forces reCAPTCHA fallback
    // instead of Play Integrity, which works on dev builds
    const confirmation = await auth().signInWithPhoneNumber(formatted);
    return { success: true, confirmation };
  } catch (error) {
    console.log('Send OTP error:', error.code, error.message);
    return { success: false, error: error.message };
  }
};

// Verify the OTP code
export const verifyOTP = async (confirmation, code) => {
  try {
    const result = await auth().signInWithCredential(
      auth.PhoneAuthProvider.credential(
        confirmation.verificationId,
        code
      )
    );
    return { success: true, user: result.user };
  } catch (error) {
    console.log('Verify OTP error:', error.message);
    return { success: false, error: error.message };
  }
};

// Sign out
export const logOut = async () => {
  try {
    const currentUser = auth().currentUser;
    if (currentUser) {
      await auth().signOut();
    }
    return { success: true };
  } catch (error) {
    console.log('Sign out error:', error.message);
    return { success: false, error: error.message };
  }
};

// Listen for auth state changes
export const onAuthChange = (callback) => {
  return auth().onAuthStateChanged(callback);
};