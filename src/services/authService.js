// src/services/authService.js
// ─── Updated: Real Phone OTP Authentication ─────────────────────
// Now uses React Native Firebase for phone auth.
//
// FLOW:
// 1. User enters phone number
// 2. Firebase sends an SMS with a 6-digit code
// 3. User enters the code
// 4. Firebase verifies and logs them in
//
// The "confirmation" object is returned from step 2 and used
// in step 3 to verify the code.

import auth from '@react-native-firebase/auth';

// Send OTP to phone number
// Returns a confirmation object that we use to verify the code later
export const sendOTP = async (phoneNumber) => {
  try {
    // Make sure phone number has country code
    let formatted = phoneNumber.trim();
    if (!formatted.startsWith('+')) {
      // Default to Rwanda country code if no + prefix
      formatted = '+250' + formatted;
    }

    const confirmation = await auth().signInWithPhoneNumber(formatted);
    return { success: true, confirmation };
  } catch (error) {
    console.log('Send OTP error:', error.message);
    return { success: false, error: error.message };
  }
};

// Verify the OTP code
// Takes the confirmation object from sendOTP and the code the user typed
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
    await auth().signOut();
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