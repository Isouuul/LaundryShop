import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';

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
  success: '#34C77B',
  successLight: '#E8FAF0',
  inputBg: '#FAF9F7',
  gradientStart: '#0F1B2D',
  gradientEnd: '#1E3055',
  gold: '#D4A853',
  goldDark: '#B8912E',
};

const InputWithIcon = ({ icon, label, placeholder, value, onChangeText, keyboardType, autoCapitalize, fieldKey, focusedField, setFocusedField }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={[
      styles.inputWrapper,
      focusedField === fieldKey && styles.inputWrapperFocused,
    ]}>
      <View style={styles.inputIconBox}>
        <Ionicons name={icon} size={18} color={focusedField === fieldKey ? COLORS.accent : COLORS.textMuted} />
      </View>
      <TextInput
        style={styles.inputField}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocusedField(fieldKey)}
        onBlur={() => setFocusedField(null)}
      />
    </View>
  </View>
);

export default function OwnerRegistrationScreen({ navigation }) {
  const [step, setStep] = useState(1);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    shopName: '',
    ownerName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    shopAddress: '',
    businessPermit: '',
    gender: '',
  });

  const updateForm = (key, value) => setForm({ ...form, [key]: value });

  const handleFinish = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { confirmPassword, ...submitData } = form;
      await addDoc(collection(db, 'shopOwners'), {
        ...submitData,
        email: form.email.trim().toLowerCase(),
        createdAt: new Date().toISOString(),
        status: 'pending',
      });
      navigation.navigate('OwnerLogin');
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepLabels = ['Shop Details', 'Owner Info', 'Confirmation'];

  const renderStepIndicator = () => (
    <View style={styles.stepIndicatorContainer}>
      {stepLabels.map((label, index) => {
        const stepNum = index + 1;
        const isActive = step >= stepNum;
        const isCurrent = step === stepNum;
        return (
          <React.Fragment key={label}>
            {index > 0 && (
              <View style={[styles.stepLine, isActive && styles.stepLineActive]} />
            )}
            <View style={styles.stepItemContainer}>
              <View style={[
                styles.stepCircle,
                isActive && styles.stepCircleActive,
                isCurrent && styles.stepCircleCurrent,
              ]}>
                {step > stepNum ? (
                  <Ionicons name="checkmark" size={14} color={COLORS.primary} />
                ) : (
                  <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
                    {stepNum}
                  </Text>
                )}
              </View>
              <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>
                {label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );

  const confirmFieldMeta = {
    shopName: { icon: 'storefront-outline', label: 'Shop Name' },
    ownerName: { icon: 'person-outline', label: 'Owner Name' },
    phone: { icon: 'call-outline', label: 'Phone' },
    email: { icon: 'mail-outline', label: 'Email' },
    shopAddress: { icon: 'location-outline', label: 'Shop Address' },
    businessPermit: { icon: 'document-text-outline', label: 'Business Permit #' },
    gender: { icon: 'male-female-outline', label: 'Gender' },
    password: { icon: 'lock-closed-outline', label: 'Password', hidden: true },
    confirmPassword: { icon: 'lock-closed-outline', label: 'Confirm Password', hidden: true },
  };

  const getHeaderSubtitle = () => {
    if (step === 1) return 'Enter your laundry shop information';
    if (step === 2) return 'Tell us about yourself';
    return 'Review and confirm your registration';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Premium Gold Header */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />
        <View style={[styles.decorCircle, styles.decorCircle3]} />
        <View style={[styles.decorLine, { top: 20, right: 50, width: 50, transform: [{ rotate: '35deg' }] }]} />

        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (step === 3) setStep(2);
              else if (step === 2) setStep(1);
              else navigation.goBack();
            }}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.accentLight} />
          </TouchableOpacity>
          <View style={styles.headerTextBlock}>
            <View style={styles.headerBadge}>
              <Ionicons name="storefront" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>SHOP OWNER</Text>
            </View>
            <Text style={styles.headerTitle}>Register Shop</Text>
            <Text style={styles.headerSubtitle}>{getHeaderSubtitle()}</Text>
          </View>
        </View>

        {/* Gold accent */}
        <View style={styles.goldAccentLine} />
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Step Indicator */}
          <View style={styles.stepCard}>
            {renderStepIndicator()}
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {step === 1 ? (
              <>
                <InputWithIcon
                  icon="storefront-outline"
                  label="Laundry Shop Name"
                  placeholder="e.g. Fresh Start Laundry"
                  value={form.shopName}
                  onChangeText={(v) => updateForm('shopName', v)}
                  fieldKey="shopName"
                  focusedField={focusedField}
                  setFocusedField={setFocusedField}
                />

                <InputWithIcon
                  icon="location-outline"
                  label="Shop Address"
                  placeholder="Full address of your shop"
                  value={form.shopAddress}
                  onChangeText={(v) => updateForm('shopAddress', v)}
                  fieldKey="shopAddress"
                  focusedField={focusedField}
                  setFocusedField={setFocusedField}
                />

                <InputWithIcon
                  icon="document-text-outline"
                  label="Business Permit No."
                  placeholder="BP-XXXXXXXX"
                  value={form.businessPermit}
                  onChangeText={(v) => updateForm('businessPermit', v)}
                  fieldKey="businessPermit"
                  focusedField={focusedField}
                  setFocusedField={setFocusedField}
                />

                {/* Info Note */}
                <View style={styles.infoNote}>
                  <Ionicons name="information-circle-outline" size={16} color={COLORS.accent} />
                  <Text style={styles.infoNoteText}>
                    Your shop will be verified within 24-48 hours after registration.
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => setStep(2)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={[COLORS.accent, COLORS.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>Continue</Text>
                    <View style={styles.buttonArrow}>
                      <Ionicons name="arrow-forward" size={18} color={COLORS.accent} />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : step === 2 ? (
              <>
                <InputWithIcon
                  icon="person-outline"
                  label="Owner Full Name"
                  placeholder="Juan Dela Cruz"
                  value={form.ownerName}
                  onChangeText={(v) => updateForm('ownerName', v)}
                  fieldKey="ownerName"
                  focusedField={focusedField}
                  setFocusedField={setFocusedField}
                />

                {/* Phone Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Phone Number</Text>
                  <View style={[
                    styles.inputWrapper,
                    focusedField === 'phone' && styles.inputWrapperFocused,
                  ]}>
                    <View style={styles.countryPicker}>
                      <Text style={styles.flagText}>🇵🇭</Text>
                      <Text style={styles.countryCode}>+63</Text>
                      <View style={styles.countryDivider} />
                    </View>
                    <TextInput
                      style={[styles.inputField, { flex: 1 }]}
                      placeholder="912 345 6789"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="phone-pad"
                      value={form.phone}
                      onChangeText={(v) => updateForm('phone', v)}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                    />
                  </View>
                </View>

                <InputWithIcon
                  icon="mail-outline"
                  label="Email Address"
                  placeholder="owner@example.com"
                  value={form.email}
                  onChangeText={(v) => updateForm('email', v)}
                  autoCapitalize="none"
                  fieldKey="email"
                  focusedField={focusedField}
                  setFocusedField={setFocusedField}
                />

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
                      style={styles.inputField}
                      placeholder="Enter password"
                      placeholderTextColor={COLORS.textMuted}
                      secureTextEntry={!showPassword}
                      value={form.password}
                      onChangeText={(v) => updateForm('password', v)}
                      autoCapitalize="none"
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ paddingHorizontal: 14 }}>
                      <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm Password */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Confirm Password</Text>
                  <View style={[
                    styles.inputWrapper,
                    focusedField === 'confirmPassword' && styles.inputWrapperFocused,
                  ]}>
                    <View style={styles.inputIconBox}>
                      <Ionicons name="lock-closed-outline" size={18} color={focusedField === 'confirmPassword' ? COLORS.accent : COLORS.textMuted} />
                    </View>
                    <TextInput
                      style={styles.inputField}
                      placeholder="Re-enter password"
                      placeholderTextColor={COLORS.textMuted}
                      secureTextEntry={!showConfirmPassword}
                      value={form.confirmPassword}
                      onChangeText={(v) => updateForm('confirmPassword', v)}
                      autoCapitalize="none"
                      onFocus={() => setFocusedField('confirmPassword')}
                      onBlur={() => setFocusedField(null)}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={{ paddingHorizontal: 14 }}>
                      <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
                    </TouchableOpacity>
                  </View>
                  {form.confirmPassword !== '' && form.password !== form.confirmPassword && (
                    <Text style={{ color: '#E74C3C', fontSize: 12, marginTop: 6, marginLeft: 4 }}>Passwords do not match</Text>
                  )}
                </View>

                {/* Gender Picker */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Gender</Text>
                  <TouchableOpacity
                    style={[
                      styles.inputWrapper,
                      showGenderPicker && styles.inputWrapperFocused,
                    ]}
                    onPress={() => setShowGenderPicker(!showGenderPicker)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.inputIconBox}>
                      <Ionicons name="male-female-outline" size={18} color={showGenderPicker ? COLORS.accent : COLORS.textMuted} />
                    </View>
                    <Text style={[styles.inputField, { lineHeight: 52, color: form.gender ? COLORS.text : COLORS.textMuted }]}>
                      {form.gender || 'Select Gender'}
                    </Text>
                    <Ionicons
                      name={showGenderPicker ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={COLORS.textMuted}
                      style={{ marginRight: 14 }}
                    />
                  </TouchableOpacity>

                  {showGenderPicker && (
                    <View style={styles.genderDropdown}>
                      {[
                        { label: 'Male', icon: 'male-outline' },
                        { label: 'Female', icon: 'female-outline' },
                        { label: 'Other', icon: 'ellipsis-horizontal-outline' },
                      ].map((opt, i, arr) => (
                        <TouchableOpacity
                          key={opt.label}
                          style={[
                            styles.genderOption,
                            i === arr.length - 1 && { borderBottomWidth: 0 },
                            form.gender === opt.label && styles.genderOptionSelected,
                          ]}
                          onPress={() => { updateForm('gender', opt.label); setShowGenderPicker(false); }}
                          activeOpacity={0.6}
                        >
                          <Ionicons
                            name={opt.icon}
                            size={18}
                            color={form.gender === opt.label ? COLORS.accent : COLORS.textSecondary}
                            style={{ marginRight: 12 }}
                          />
                          <Text style={[
                            styles.genderOptionText,
                            form.gender === opt.label && styles.genderOptionTextActive,
                          ]}>
                            {opt.label}
                          </Text>
                          {form.gender === opt.label && (
                            <Ionicons name="checkmark-circle" size={18} color={COLORS.accent} style={{ marginLeft: 'auto' }} />
                          )}
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => setStep(3)}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={[COLORS.accent, COLORS.goldDark]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>Review Details</Text>
                    <View style={styles.buttonArrow}>
                      <Ionicons name="arrow-forward" size={18} color={COLORS.accent} />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            ) : (
              // Step 3: Confirmation
              <View>
                <View style={styles.confirmHeader}>
                  <View style={styles.confirmIconCircle}>
                    <Ionicons name="shield-checkmark-outline" size={28} color={COLORS.accent} />
                  </View>
                  <Text style={styles.confirmTitle}>Review Registration</Text>
                  <Text style={styles.confirmSubtitle}>
                    Verify your shop details before submitting for approval
                  </Text>
                </View>

                <View style={styles.confirmList}>
                  {Object.entries(form).map(([key, value]) => {
                    const meta = confirmFieldMeta[key] || { icon: 'ellipse-outline', label: key };
                    if (meta.hidden) return null;
                    return (
                      <View key={key} style={styles.confirmRow}>
                        <View style={styles.confirmRowLeft}>
                          <View style={styles.confirmIconBox}>
                            <Ionicons name={meta.icon} size={16} color={COLORS.accent} />
                          </View>
                          <Text style={styles.confirmLabel}>{meta.label}</Text>
                        </View>
                        <Text style={styles.confirmValue}>{value || '—'}</Text>
                      </View>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={[styles.primaryButton, isSubmitting && styles.buttonDisabled]}
                  onPress={handleFinish}
                  disabled={isSubmitting}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={isSubmitting ? [COLORS.textMuted, COLORS.textMuted] : [COLORS.success, '#2EBD6F']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={COLORS.white} size="small" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
                        <Text style={styles.buttonText}>Submit Registration</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={() => setStep(2)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="create-outline" size={18} color={COLORS.accent} style={{ marginRight: 6 }} />
                  <Text style={styles.secondaryButtonText}>Edit Information</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have a shop account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('OwnerLogin')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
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

  // ─── Gradient Header ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 40,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  decorCircle1: { width: 200, height: 200, top: -70, right: -50, borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)' },
  decorCircle2: { width: 130, height: 130, bottom: -40, left: -30 },
  decorCircle3: { width: 80, height: 80, top: 30, right: 70, backgroundColor: 'rgba(212,168,83,0.03)' },
  decorLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
  },
  headerContent: {
    marginTop: 8,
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
    marginBottom: 18,
  },
  headerTextBlock: {},
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,168,83,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
    marginBottom: 10,
  },
  headerBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 2,
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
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

  // ─── Scroll ───
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // ─── Step Indicator ───
  stepCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.06)',
  },
  stepIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepItemContainer: {
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  stepCircleCurrent: {
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  stepNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  stepNumberActive: {
    color: COLORS.primary,
  },
  stepLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 6,
  },
  stepLabelActive: {
    color: COLORS.accent,
  },
  stepLine: {
    width: 36,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
    marginBottom: 20,
    borderRadius: 1,
  },
  stepLineActive: {
    backgroundColor: COLORS.accent,
  },

  // ─── Card ───
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.06)',
  },

  // ─── Input Fields ───
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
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
  inputField: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingRight: 16,
  },

  // ─── Phone Input ───
  countryPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },
  flagText: {
    fontSize: 18,
    marginRight: 6,
  },
  countryCode: {
    fontWeight: '700',
    color: COLORS.primary,
    fontSize: 14,
  },
  countryDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
    marginLeft: 10,
    marginRight: 6,
  },

  // ─── Info Note ───
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.accentSoft,
    padding: 14,
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.15)',
  },
  infoNoteText: {
    fontSize: 12,
    color: COLORS.goldDark,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },

  // ─── Gender Picker ───
  genderDropdown: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginTop: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  genderOptionSelected: {
    backgroundColor: COLORS.accentSoft,
  },
  genderOptionText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  genderOptionTextActive: {
    color: COLORS.accent,
    fontWeight: '600',
  },

  // ─── Buttons ───
  primaryButton: {
    marginTop: 28,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonGradient: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  buttonText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  buttonArrow: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(15,27,45,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
    shadowOpacity: 0,
  },
  secondaryButton: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  secondaryButtonText: {
    color: COLORS.accent,
    fontWeight: '600',
    fontSize: 14,
  },

  // ─── Confirmation View ───
  confirmHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  confirmIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 6,
  },
  confirmSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  confirmList: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    padding: 4,
    overflow: 'hidden',
  },
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  confirmRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confirmIconBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  confirmLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  confirmValue: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
    maxWidth: '50%',
    textAlign: 'right',
  },

  // ─── Footer ───
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  footerLink: {
    fontSize: 14,
    color: COLORS.accent,
    fontWeight: '700',
  },
});
