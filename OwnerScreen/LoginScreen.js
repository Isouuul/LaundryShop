import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#0F1B2D',
  primaryLight: '#1A2C48',
  accent: '#D4A853',
  accentLight: '#E8C97A',
  accentSoft: '#FFF8E7',
  background: '#F5F3EF',
  white: '#FFFFFF',
  text: '#1A1D26',
  textSecondary: '#5A6178',
  textMuted: '#9CA3B8',
  border: '#E4E0D8',
  borderFocus: '#D4A853',
  inputBg: '#FAF9F7',
  gradientStart: '#0F1B2D',
  gradientMid: '#162440',
  gradientEnd: '#1E3055',
  gold: '#D4A853',
  goldDark: '#B8912E',
  goldLight: '#F0D68A',
  success: '#34C77B',
  error: '#E74C3C',
};

export default function OwnerLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [secureText, setSecureText] = useState(true);
  const [focusedField, setFocusedField] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignIn = async () => {
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const q = query(
        collection(db, 'shopOwners'),
        where('email', '==', email.trim().toLowerCase())
      );
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setErrorMsg('No account found with this email.');
        setIsLoading(false);
        return;
      }

      const ownerDoc = snapshot.docs[0];
      const ownerData = ownerDoc.data();

      if (ownerData.password !== password) {
        setErrorMsg('Incorrect password. Please try again.');
        setIsLoading(false);
        return;
      }

      if (ownerData.status === 'pending') {
        Toast.show({
          type: 'info',
          text1: 'Account Pending',
          text2: 'Your shop registration is still being reviewed. Please wait for approval.',
          visibilityTime: 4000,
        });
        setIsLoading(false);
        return;
      }

      if (ownerData.status === 'rejected') {
        Toast.show({
          type: 'error',
          text1: 'Registration Rejected',
          text2: 'Your shop registration has been rejected. Contact support for details.',
          visibilityTime: 4000,
        });
        setIsLoading(false);
        return;
      }

      if (ownerData.status !== 'approved') {
        setErrorMsg('Your account is not yet approved.');
        setIsLoading(false);
        return;
      }

      navigation.replace('OwnerMainTabs', { ownerData: { ...ownerData, id: ownerDoc.id } });
    } catch (error) {
      console.error('Login error:', error);
      setErrorMsg('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ─── Premium Gradient Header ─── */}
          <LinearGradient
            colors={[COLORS.gradientStart, COLORS.gradientMid, COLORS.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            {/* Decorative elements */}
            <View style={[styles.decorCircle, styles.decorCircle1]} />
            <View style={[styles.decorCircle, styles.decorCircle2]} />
            <View style={[styles.decorCircle, styles.decorCircle3]} />
            <View style={[styles.decorLine, { top: 30, right: 40, width: 60, transform: [{ rotate: '45deg' }] }]} />
            <View style={[styles.decorLine, { bottom: 80, left: 30, width: 40, transform: [{ rotate: '-30deg' }] }]} />
            <View style={[styles.decorLine, { top: 100, left: 60, width: 35, transform: [{ rotate: '15deg' }] }]} />

            {/* Back Button */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.accentLight} />
            </TouchableOpacity>

            {/* Logo Section */}
            <View style={styles.logoSection}>
              <View style={styles.iconCircleOuter}>
                <View style={styles.iconCircle}>
                  <Ionicons name="storefront" size={32} color={COLORS.accent} />
                </View>
              </View>
              <Text style={styles.brandName}>Fresh Start</Text>
              <View style={styles.badgeRow}>
                <View style={styles.ownerBadge}>
                  <Ionicons name="shield-checkmark" size={10} color={COLORS.accent} />
                  <Text style={styles.ownerBadgeText}>SHOP OWNER</Text>
                </View>
              </View>
            </View>

            <View style={styles.welcomeBlock}>
              <Text style={styles.welcomeTitle}>Owner Portal</Text>
              <Text style={styles.welcomeSubtitle}>Sign in to manage your laundry business</Text>
            </View>

            {/* Gold accent line */}
            <View style={styles.goldAccentLine} />
          </LinearGradient>

          {/* ─── Login Card ─── */}
          <View style={styles.loginCard}>
            {/* Card header accent */}
            <View style={styles.cardHeaderAccent}>
              <View style={styles.accentLineLeft} />
              <View style={styles.cardHeaderCenter}>
                <View style={styles.accentDot} />
                <Text style={styles.cardHeaderText}>BUSINESS LOGIN</Text>
                <View style={styles.accentDot} />
              </View>
              <View style={styles.accentLineRight} />
            </View>

            {/* Security note */}
            <View style={styles.securityNote}>
              <View style={styles.securityIconBox}>
                <Ionicons name="shield-checkmark" size={14} color={COLORS.success} />
              </View>
              <Text style={styles.securityText}>Secure encrypted connection</Text>
            </View>

            {/* Error Message */}
            {errorMsg !== '' && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={COLORS.error} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Business Email</Text>
              <View style={[
                styles.inputWrapper,
                focusedField === 'email' && styles.inputWrapperFocused,
              ]}>
                <View style={styles.inputIconBox}>
                  <Ionicons name="mail-outline" size={18} color={focusedField === 'email' ? COLORS.accent : COLORS.textMuted} />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="owner@freshstart.com"
                  placeholderTextColor={COLORS.textMuted}
                  value={email}
                  onChangeText={(v) => { setEmail(v); setErrorMsg(''); }}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                />
                {email.length > 0 && (
                  <TouchableOpacity onPress={() => setEmail('')} style={{ paddingHorizontal: 12 }}>
                    <Ionicons name="close-circle" size={16} color={COLORS.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={[
                styles.inputWrapper,
                focusedField === 'password' && styles.inputWrapperFocused,
              ]}>
                <View style={styles.inputIconBox}>
                  <Ionicons name="lock-closed-outline" size={18} color={focusedField === 'password' ? COLORS.accent : COLORS.textMuted} />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.textMuted}
                  value={password}
                  onChangeText={(v) => { setPassword(v); setErrorMsg(''); }}
                  secureTextEntry={secureText}
                  autoCapitalize="none"
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                />
                <TouchableOpacity onPress={() => setSecureText(!secureText)} style={styles.eyeButton}>
                  <Ionicons
                    name={secureText ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Utilities */}
            <View style={styles.utilsRow}>
              <TouchableOpacity
                style={styles.rememberMe}
                onPress={() => setRememberMe(!rememberMe)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Ionicons name="checkmark" size={12} color={COLORS.primary} />}
                </View>
                <Text style={styles.utilText}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              style={[styles.signInButton, isLoading && styles.buttonDisabled]}
              onPress={handleSignIn}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={isLoading ? [COLORS.textMuted, COLORS.textMuted] : [COLORS.accent, COLORS.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signInGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="storefront-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                    <Text style={styles.signInText}>Sign In to Dashboard</Text>
                    <View style={styles.signInArrow}>
                      <Ionicons name="arrow-forward" size={16} color={COLORS.accent} />
                    </View>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* ...existing code... */}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.noAccountText}>Don't have a shop account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('OwnerRegistration')}>
              <Text style={styles.registerLink}>Register Shop</Text>
            </TouchableOpacity>
          </View>

          {/* Switch to User */}
          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.7}
          >
            <View style={styles.switchInner}>
              <Ionicons name="swap-horizontal-outline" size={16} color={COLORS.accent} />
              <Text style={styles.switchText}>Switch to Customer Login</Text>
            </View>
          </TouchableOpacity>

          {/* Bottom Branding */}
          <View style={styles.bottomBrand}>
            <Ionicons name="lock-closed" size={10} color={COLORS.textMuted} />
            <Text style={styles.bottomBrandText}>Protected by Fresh Start Security</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // ─── Header Gradient ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 16 : 36,
    paddingBottom: 52,
    paddingHorizontal: 28,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  decorCircle1: {
    width: 220,
    height: 220,
    top: -80,
    right: -60,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.08)',
    backgroundColor: 'transparent',
  },
  decorCircle2: {
    width: 160,
    height: 160,
    bottom: -50,
    left: -40,
  },
  decorCircle3: {
    width: 90,
    height: 90,
    top: 50,
    right: 70,
    backgroundColor: 'rgba(212,168,83,0.03)',
  },
  decorLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  iconCircleOuter: {
    width: 82,
    height: 82,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: 'rgba(212,168,83,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(212,168,83,0.2)',
  },
  brandName: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.3,
    marginTop: 4,
  },
  badgeRow: {
    marginTop: 10,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212,168,83,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
  },
  ownerBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 2,
    marginLeft: 5,
  },
  welcomeBlock: {
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 6,
    lineHeight: 20,
  },
  goldAccentLine: {
    position: 'absolute',
    bottom: 0,
    left: '25%',
    right: '25%',
    height: 2,
    backgroundColor: COLORS.accent,
    borderRadius: 1,
    opacity: 0.3,
  },

  // ─── Login Card ───
  loginCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 20,
    marginTop: -28,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 28,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.06)',
  },
  cardHeaderAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardHeaderCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accentLineLeft: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.15)',
  },
  accentLineRight: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.15)',
  },
  accentDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
  },
  cardHeaderText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 3,
    marginHorizontal: 10,
  },

  // ─── Security Note ───
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0FFF6',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(52,199,123,0.12)',
  },
  securityIconBox: {
    marginRight: 6,
  },
  securityText: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  // ─── Error Box ───
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0EE',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.12)',
  },
  errorText: {
    fontSize: 12,
    color: COLORS.error,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },

  // ─── Input Fields ───
  inputGroup: {
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
    marginTop: 14,
    letterSpacing: 0.2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.inputBg,
    overflow: 'hidden',
  },
  inputWrapperFocused: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.white,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  inputIconBox: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '500',
    paddingRight: 12,
  },
  eyeButton: {
    paddingHorizontal: 14,
    height: '100%',
    justifyContent: 'center',
  },

  // ─── Utils ───
  utilsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  rememberMe: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  utilText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 13,
    color: COLORS.accent,
    fontWeight: '600',
  },

  // ─── Sign In Button ───
  signInButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  signInGradient: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  signInText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  signInArrow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(15,27,45,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  buttonDisabled: {
    opacity: 0.7,
    shadowOpacity: 0,
  },

  // ─── Divider ───
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 22,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    marginHorizontal: 14,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },

  // ─── Social ───
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputBg,
  },
  socialBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 8,
  },

  // ─── Footer ───
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  noAccountText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  registerLink: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '700',
  },

  // ─── Switch Button ───
  switchButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  switchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  switchText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginLeft: 6,
  },

  // ─── Bottom Branding ───
  bottomBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  bottomBrandText: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginLeft: 4,
    letterSpacing: 0.3,
  },
});
