import React, { useState, useRef } from 'react';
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
  Modal,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';

const { width, height } = Dimensions.get('window');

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
  inputBg: '#FAF9F7',
  gradientStart: '#0F1B2D',
  gradientEnd: '#1E3055',
  gold: '#D4A853',
  goldDark: '#B8912E',
  success: '#34C77B',
  successLight: '#E8FAF0',
  error: '#E74C3C',
};

const PRICE_PER_KILO = 30;

export default function OwnerOrderScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [focusedField, setFocusedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    kilos: '',
  });

  const updateForm = (key, value) => setForm({ ...form, [key]: value });

  const total = form.kilos ? (parseFloat(form.kilos) * PRICE_PER_KILO).toFixed(0) : '0';

  const handleConfirm = async () => {
    if (!form.customerName.trim() || !form.kilos.trim()) return;
    setIsSubmitting(true);
    try {
      const ordersRef = collection(db, 'shopOwners', ownerData.id || 'demo', 'orders');
      await addDoc(ordersRef, {
        customerName: form.customerName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        kilos: parseFloat(form.kilos),
        total: parseFloat(total),
        priority: false,
        status: 'queued',
        createdAt: new Date().toISOString(),
      });

      // Show success modal
      setShowSuccess(true);
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error('Order error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToDashboard = () => {
    setShowSuccess(false);
    scaleAnim.setValue(0);
    navigation.goBack();
  };

  const InputField = ({ icon, label, placeholder, value, onChangeText, keyboardType, fieldKey, prefix }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[
        styles.inputWrapper,
        focusedField === fieldKey && styles.inputWrapperFocused,
      ]}>
        <View style={styles.inputIconBox}>
          <Ionicons name={icon} size={18} color={focusedField === fieldKey ? COLORS.accent : COLORS.textMuted} />
        </View>
        {prefix && (
          <View style={styles.prefixBox}>
            <Text style={styles.prefixText}>{prefix}</Text>
            <View style={styles.prefixDivider} />
          </View>
        )}
        <TextInput
          style={styles.inputField}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || 'default'}
          onFocus={() => setFocusedField(fieldKey)}
          onBlur={() => setFocusedField(null)}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ─── Header ─── */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />

        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.accentLight} />
          </TouchableOpacity>
          <View style={styles.headerTextBlock}>
            <View style={styles.headerBadge}>
              <Ionicons name="cart" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>NEW ORDER</Text>
            </View>
            <Text style={styles.headerTitle}>Order</Text>
            <Text style={styles.headerSubtitle}>Fill in customer details and laundry info</Text>
          </View>
        </View>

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
          {/* ─── Form Card ─── */}
          <View style={styles.card}>
            {/* Customer Name */}
            <InputField
              icon="person-outline"
              label="Customer name"
              placeholder="Enter customer name"
              value={form.customerName}
              onChangeText={(v) => updateForm('customerName', v)}
              fieldKey="customerName"
            />

            {/* Email */}
            <InputField
              icon="mail-outline"
              label="Email"
              placeholder="Example@gmail.com"
              value={form.email}
              onChangeText={(v) => updateForm('email', v)}
              keyboardType="email-address"
              fieldKey="email"
            />

            {/* Phone */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={[
                styles.inputWrapper,
                focusedField === 'phone' && styles.inputWrapperFocused,
              ]}>
                <View style={styles.prefixBox}>
                  <Text style={styles.flagText}>🇵🇭</Text>
                  <Text style={styles.prefixText}>+63</Text>
                  <View style={styles.prefixDivider} />
                </View>
                <TextInput
                  style={styles.inputField}
                  placeholder="9123456789"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="phone-pad"
                  value={form.phone}
                  onChangeText={(v) => updateForm('phone', v)}
                  onFocus={() => setFocusedField('phone')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Divider with label */}
            <View style={styles.sectionDivider}>
              <View style={styles.sectionDividerLine} />
              <Text style={styles.sectionDividerText}>LAUNDRY DETAILS</Text>
              <View style={styles.sectionDividerLine} />
            </View>

            {/* Kilos */}
            <InputField
              icon="scale-outline"
              label="Kilos of laundry"
              placeholder="Enter weight in kilos"
              value={form.kilos}
              onChangeText={(v) => updateForm('kilos', v)}
              keyboardType="numeric"
              fieldKey="kilos"
            />

            {/* Total */}
            <View style={styles.totalSection}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <View style={styles.totalValueBox}>
                  <Text style={styles.totalCurrency}>₱</Text>
                  <Text style={styles.totalValue}>{total}</Text>
                </View>
              </View>
              <View style={styles.totalBreakdown}>
                <Ionicons name="information-circle-outline" size={14} color={COLORS.textMuted} />
                <Text style={styles.totalBreakdownText}>
                  {form.kilos || 0} kg × ₱{PRICE_PER_KILO}/kg
                </Text>
              </View>
            </View>

            {/* Confirm Button */}
            <TouchableOpacity
              style={[styles.confirmButton, isSubmitting && styles.buttonDisabled]}
              onPress={handleConfirm}
              disabled={isSubmitting || !form.customerName.trim() || !form.kilos.trim()}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={(!form.customerName.trim() || !form.kilos.trim()) ? [COLORS.textMuted, COLORS.textMuted] : [COLORS.accent, COLORS.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.confirmGradient}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={COLORS.primary} size="small" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                    <Text style={styles.confirmText}>Confirm</Text>
                    <View style={styles.confirmArrow}>
                      <Ionicons name="arrow-forward" size={16} color={COLORS.accent} />
                    </View>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ─── Success Modal ─── */}
      <Modal
        visible={showSuccess}
        transparent
        animationType="fade"
        onRequestClose={handleBackToDashboard}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalCard, { transform: [{ scale: scaleAnim }] }]}>
            <TouchableOpacity style={styles.modalClose} onPress={handleBackToDashboard}>
              <Ionicons name="close" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>

            <View style={styles.successIconCircle}>
              <Ionicons name="checkmark" size={48} color={COLORS.success} />
            </View>

            <Text style={styles.successTitle}>Submitted</Text>
            <Text style={styles.successSubtitle}>Customer is already in queue.</Text>

            <TouchableOpacity
              style={styles.backToDashBtn}
              onPress={handleBackToDashboard}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[COLORS.primary, COLORS.primaryLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.backToDashGradient}
              >
                <Text style={styles.backToDashText}>Back to dashboard</Text>
                <Ionicons name="arrow-forward" size={16} color={COLORS.accent} style={{ marginLeft: 6 }} />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ─── Header ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 32,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  decorCircle1: {
    width: 180,
    height: 180,
    top: -60,
    right: -40,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.08)',
    backgroundColor: 'transparent',
  },
  decorCircle2: {
    width: 100,
    height: 100,
    bottom: -30,
    left: -20,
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
    marginBottom: 16,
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
    marginBottom: 8,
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
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    lineHeight: 18,
  },
  goldAccentLine: {
    position: 'absolute',
    bottom: 0,
    left: '25%',
    right: '25%',
    height: 2,
    backgroundColor: COLORS.accent,
    borderRadius: 1,
    opacity: 0.25,
  },

  // ─── Scroll ───
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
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

  // ─── Inputs ───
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
  prefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 4,
  },
  flagText: {
    fontSize: 18,
    marginRight: 6,
  },
  prefixText: {
    fontWeight: '700',
    color: COLORS.primary,
    fontSize: 14,
  },
  prefixDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
    marginLeft: 10,
    marginRight: 6,
  },

  // ─── Section Divider ───
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    marginBottom: 16,
  },
  sectionDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  sectionDividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginHorizontal: 12,
  },

  // ─── Total ───
  totalSection: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.15)',
    marginBottom: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  totalValueBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalCurrency: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.goldDark,
    marginRight: 2,
  },
  totalValue: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.primary,
  },
  totalBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  totalBreakdownText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  // ─── Confirm Button ───
  confirmButton: {
    marginTop: 20,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  confirmGradient: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  confirmText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  confirmArrow: {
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

  // ─── Success Modal ───
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,27,45,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 12,
  },
  modalClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: COLORS.success,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 20,
  },
  backToDashBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    width: '100%',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  backToDashGradient: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  backToDashText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
