import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Platform,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const COLORS = {
  primary: '#1B2A4A',
  primaryLight: '#2C3E6B',
  accent: '#4A90D9',
  accentLight: '#6BA3E8',
  accentSoft: '#EBF3FC',
  background: '#F0F2F5',
  white: '#FFFFFF',
  text: '#1A1D26',
  textSecondary: '#5A6178',
  textMuted: '#9CA3B8',
  border: '#E4E7F0',
  success: '#34C77B',
  danger: '#E94F5C',
  dangerSoft: '#FFF0F1',
  gradientStart: '#1B2A4A',
  gradientEnd: '#2E4A7A',
};

export default function ProfileScreen({ navigation }) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]
    );
  };

  const MenuItem = ({ icon, iconBg, label, subtitle, onPress, trailing, danger }) => (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={0.6}
      onPress={onPress}
      disabled={!onPress && !trailing}
    >
      <View style={[styles.menuIconBox, { backgroundColor: iconBg || COLORS.accentSoft }]}>
        <Ionicons name={icon} size={18} color={danger ? COLORS.danger : COLORS.accent} />
      </View>
      <View style={styles.menuContent}>
        <Text style={[styles.menuLabel, danger && { color: COLORS.danger }]}>{label}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      {trailing || (
        <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Gradient Header */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        {/* Decorative circles */}
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />

        <Text style={styles.headerTagline}>MY ACCOUNT</Text>
        <Text style={styles.headerTitle}>Profile</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={[COLORS.accent, COLORS.accentLight]}
              style={styles.avatar}
            >
              <Ionicons name="person" size={36} color={COLORS.white} />
            </LinearGradient>
            <View style={styles.onlineDot} />
          </View>
          <Text style={styles.profileName}>Laundry User</Text>
          <Text style={styles.profileEmail}>user@freshstart.com</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statBlock}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
            <View style={styles.statSeparator} />
            <View style={styles.statBlock}>
              <Text style={styles.statNumber}>5</Text>
              <Text style={styles.statLabel}>Shops</Text>
            </View>
            <View style={styles.statSeparator} />
            <View style={styles.statBlock}>
              <Text style={styles.statNumber}>4.8</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>
        </View>

        {/* General Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>General</Text>

          <MenuItem
            icon="person-outline"
            label="Edit Profile"
            subtitle="Name, email, phone"
            onPress={() => {}}
          />
          <MenuItem
            icon="location-outline"
            iconBg="#E8FAF0"
            label="Saved Addresses"
            subtitle="Home, work, favorites"
            onPress={() => {}}
          />
          <MenuItem
            icon="card-outline"
            iconBg="#FFF3E0"
            label="Payment Methods"
            subtitle="Cards, wallets"
            onPress={() => {}}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Preferences</Text>

          <MenuItem
            icon="notifications-outline"
            iconBg="#FFF0F5"
            label="Notifications"
            subtitle={notificationsEnabled ? 'Enabled' : 'Disabled'}
            trailing={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: COLORS.border, true: COLORS.accentLight }}
                thumbColor={notificationsEnabled ? COLORS.accent : COLORS.textMuted}
              />
            }
          />
          <MenuItem
            icon="moon-outline"
            label="Dark Mode"
            subtitle={darkMode ? 'On' : 'Off'}
            trailing={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: COLORS.border, true: COLORS.accentLight }}
                thumbColor={darkMode ? COLORS.accent : COLORS.textMuted}
              />
            }
          />
          <MenuItem
            icon="language-outline"
            iconBg="#E8F0FF"
            label="Language"
            subtitle="English"
            onPress={() => {}}
          />
        </View>

        {/* Support Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Support</Text>

          <MenuItem
            icon="help-circle-outline"
            iconBg="#F0F0FF"
            label="Help Center"
            onPress={() => {}}
          />
          <MenuItem
            icon="shield-checkmark-outline"
            iconBg="#E8FAF0"
            label="Privacy Policy"
            onPress={() => {}}
          />
          <MenuItem
            icon="document-text-outline"
            iconBg="#FFF3E0"
            label="Terms of Service"
            onPress={() => {}}
          />
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7} onPress={handleLogout}>
          <View style={styles.logoutIconBox}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          </View>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Fresh Start Laundry v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ─── Header ───
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 16 : 60,
    paddingBottom: 28,
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  circle1: { width: 180, height: 180, top: -40, right: -50 },
  circle2: { width: 120, height: 120, bottom: -30, left: -20 },
  headerTagline: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },

  // ─── Scroll ───
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // ─── Profile Card ───
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 14,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.success,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 18,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    width: '100%',
  },
  statBlock: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  statSeparator: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },

  // ─── Section Card ───
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },

  // ─── Menu Item ───
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  menuIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  menuSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '400',
    marginTop: 1,
  },

  // ─── Logout ───
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.dangerSoft,
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 4,
    marginBottom: 12,
  },
  logoutIconBox: {
    marginRight: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.danger,
  },

  // ─── Footer ───
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});
