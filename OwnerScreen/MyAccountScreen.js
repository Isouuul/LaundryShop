import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  SafeAreaView,
  Platform,
  Alert,
  Modal,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { db } from '../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';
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
  inputBg: '#FAF9F7',
  gradientStart: '#0F1B2D',
  gradientEnd: '#1E3055',
  gold: '#D4A853',
  goldDark: '#B8912E',
  success: '#34C77B',
  error: '#E74C3C',
  info: '#4A90D9',
};

// Default coords (Bacolod City)
const DEFAULT_LAT = 10.6840;
const DEFAULT_LNG = 122.9740;

export default function MyAccountScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [savedLocation, setSavedLocation] = useState(null);
  const [pinCoords, setPinCoords] = useState({ latitude: DEFAULT_LAT, longitude: DEFAULT_LNG });
  const [loadingLocation, setLoadingLocation] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    if (ownerData.latitude && ownerData.longitude) {
      setSavedLocation({ latitude: ownerData.latitude, longitude: ownerData.longitude });
      setPinCoords({ latitude: ownerData.latitude, longitude: ownerData.longitude });
    }
  }, []);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          navigation.reset({ index: 0, routes: [{ name: 'OwnerLogin' }] });
        },
      },
    ]);
  };

  const initials = () => {
    const name = ownerData.shopName || ownerData.fullName || 'Owner';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const handleUseCurrentLocation = async () => {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Toast.show({ type: 'error', text1: 'Permission Denied', text2: 'Allow location access to use this feature.' });
        setLoadingLocation(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const newCoords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setPinCoords(newCoords);
      mapRef.current?.animateToRegion({
        ...newCoords,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }, 800);
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Location Error', text2: 'Could not get your location. Try again.' });
      console.log('Location error:', e);
    }
    setLoadingLocation(false);
  };

  const handleSavePin = async () => {
    try {
      if (ownerData.id) {
        const ref = doc(db, 'shopOwners', ownerData.id);
        await updateDoc(ref, {
          latitude: pinCoords.latitude,
          longitude: pinCoords.longitude,
        });
      }
      setSavedLocation({ ...pinCoords });
      setPinModalVisible(false);
      Toast.show({ type: 'success', text1: 'Location Saved', text2: 'Your shop pin location has been updated.' });
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Save Failed', text2: 'Failed to save location. Try again.' });
      console.log('Save pin error:', error);
    }
  };

  const mapRegion = savedLocation
    ? { ...savedLocation, latitudeDelta: 0.008, longitudeDelta: 0.008 }
    : { latitude: DEFAULT_LAT, longitude: DEFAULT_LNG, latitudeDelta: 0.03, longitudeDelta: 0.03 };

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

        <View style={styles.headerRow}>
          <View>
            <View style={styles.headerBadge}>
              <Ionicons name="person" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>ACCOUNT</Text>
            </View>
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          {/* Avatar */}
          <View style={styles.avatarWrapper}>
            <LinearGradient colors={[COLORS.accent, COLORS.goldDark]} style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials()}</Text>
            </LinearGradient>
            <View style={styles.onlineBadge} />
          </View>
        </View>

        <View style={styles.goldAccentLine} />
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ─── Profile Info Card ─── */}
        <View style={styles.profileCard}>
          {/* Shop Name */}
          <View style={styles.infoItem}>
            <View style={[styles.infoIcon, { backgroundColor: COLORS.accentSoft }]}>
              <Ionicons name="storefront" size={18} color={COLORS.goldDark} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Shop Name</Text>
              <Text style={styles.infoValue}>{ownerData.shopName || '—'}</Text>
            </View>
          </View>
          <View style={styles.divider} />

          {/* Owner Name */}
          <View style={styles.infoItem}>
            <View style={[styles.infoIcon, { backgroundColor: '#EBF3FC' }]}>
              <Ionicons name="person" size={18} color={COLORS.info} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Owner Name</Text>
              <Text style={styles.infoValue}>{ownerData.fullName || '—'}</Text>
            </View>
          </View>
          <View style={styles.divider} />

          {/* Phone Number */}
          <View style={styles.infoItem}>
            <View style={[styles.infoIcon, { backgroundColor: '#E8FAF0' }]}>
              <Ionicons name="call" size={18} color={COLORS.success} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <Text style={styles.infoValue}>{ownerData.phone || '—'}</Text>
            </View>
          </View>
          <View style={styles.divider} />

          {/* Location */}
          <View style={styles.infoItem}>
            <View style={[styles.infoIcon, { backgroundColor: '#FFF0EE' }]}>
              <Ionicons name="location" size={18} color={COLORS.error} />
            </View>
            <View style={styles.infoTextCol}>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue} numberOfLines={2}>
                {ownerData.address || ownerData.shopAddress || 'No address set'}
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Map Preview ─── */}
        <View style={styles.mapSection}>
          <View style={styles.mapSectionHeader}>
            <Ionicons name="map-outline" size={16} color={COLORS.primary} />
            <Text style={styles.mapSectionTitle}>Shop Location</Text>
            {savedLocation && (
              <View style={styles.pinnedBadge}>
                <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
                <Text style={styles.pinnedBadgeText}>Pinned</Text>
              </View>
            )}
          </View>
          <View style={styles.mapPreviewContainer}>
            <MapView
              style={styles.mapPreview}
              region={mapRegion}
              scrollEnabled={false}
              zoomEnabled={false}
              rotateEnabled={false}
              pitchEnabled={false}
            >
              {savedLocation && (
                <Marker coordinate={savedLocation}>
                  <View style={styles.markerCustom}>
                    <LinearGradient colors={[COLORS.accent, COLORS.goldDark]} style={styles.markerPin}>
                      <Ionicons name="storefront" size={14} color={COLORS.primary} />
                    </LinearGradient>
                    <View style={styles.markerTail} />
                  </View>
                </Marker>
              )}
            </MapView>

            {!savedLocation && (
              <View style={styles.mapOverlay}>
                <Ionicons name="location-outline" size={28} color={COLORS.textMuted} />
                <Text style={styles.mapOverlayText}>No location pinned yet</Text>
              </View>
            )}
          </View>

          {/* Pin Location Button */}
          <TouchableOpacity
            style={styles.pinLocationBtn}
            onPress={() => {
              if (savedLocation) {
                setPinCoords({ ...savedLocation });
              }
              setPinModalVisible(true);
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[COLORS.accent, COLORS.goldDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.pinLocationBtnGrad}
            >
              <Ionicons name="navigate" size={18} color={COLORS.primary} style={{ marginRight: 8 }} />
              <Text style={styles.pinLocationBtnText}>
                {savedLocation ? 'Update Pin Location' : 'Pin Location'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* ─── Logout ─── */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <View style={styles.logoutInner}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
            <Text style={styles.logoutText}>Logout</Text>
          </View>
        </TouchableOpacity>

        {/* ─── Footer ─── */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>LaundryShop Manager v1.0</Text>
          <Text style={styles.footerSub}>Made with ♥ in the Philippines</Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ═══════════ Pin Location Modal ═══════════ */}
      <Modal
        visible={pinModalVisible}
        animationType="slide"
        onRequestClose={() => setPinModalVisible(false)}
      >
        <SafeAreaView style={styles.pinModal}>
          <StatusBar barStyle="light-content" />

          {/* Pin Modal Header */}
          <LinearGradient
            colors={[COLORS.gradientStart, COLORS.gradientEnd]}
            style={styles.pinHeader}
          >
            <TouchableOpacity style={styles.pinBackBtn} onPress={() => setPinModalVisible(false)} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={20} color={COLORS.accentLight} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.pinHeaderTitle}>Pin Location</Text>
              <Text style={styles.pinHeaderSub}>Drag the map to set your shop location</Text>
            </View>
          </LinearGradient>

          {/* Full-screen Map */}
          <View style={styles.pinMapContainer}>
            <MapView
              ref={mapRef}
              style={styles.pinMap}
              initialRegion={{
                ...pinCoords,
                latitudeDelta: 0.008,
                longitudeDelta: 0.008,
              }}
              onRegionChangeComplete={(region) => {
                setPinCoords({ latitude: region.latitude, longitude: region.longitude });
              }}
            />
            {/* Center pin marker (stays in center) */}
            <View style={styles.centerPinWrapper} pointerEvents="none">
              <View style={styles.centerPin}>
                <LinearGradient colors={[COLORS.accent, COLORS.goldDark]} style={styles.centerPinHead}>
                  <Ionicons name="storefront" size={16} color={COLORS.primary} />
                </LinearGradient>
                <View style={styles.centerPinTail} />
              </View>
              <View style={styles.centerPinShadow} />
            </View>
          </View>

          {/* Bottom Action Bar */}
          <View style={styles.pinActions}>
            {/* Use current location */}
            <TouchableOpacity
              style={styles.currentLocBtn}
              onPress={handleUseCurrentLocation}
              activeOpacity={0.8}
              disabled={loadingLocation}
            >
              {loadingLocation ? (
                <ActivityIndicator size="small" color={COLORS.accent} />
              ) : (
                <Ionicons name="locate" size={18} color={COLORS.accent} />
              )}
              <Text style={styles.currentLocText}>Use current location</Text>
            </TouchableOpacity>

            {/* Save Pin Button */}
            <TouchableOpacity
              style={styles.savePinBtn}
              onPress={handleSavePin}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[COLORS.accent, COLORS.goldDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.savePinBtnGrad}
              >
                <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                <Text style={styles.savePinBtnText}>Pin Location</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  // ─── Header ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 22,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  decorCircle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(212,168,83,0.04)' },
  decorCircle1: { width: 160, height: 160, top: -50, right: -30, borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)', backgroundColor: 'transparent' },
  decorCircle2: { width: 100, height: 100, bottom: -30, left: -20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,168,83,0.12)', paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(212,168,83,0.2)', marginBottom: 8,
  },
  headerBadgeText: { fontSize: 8, fontWeight: '800', color: COLORS.accent, letterSpacing: 2, marginLeft: 4 },
  headerTitle: { fontSize: 30, fontWeight: '900', color: COLORS.white, letterSpacing: -0.5, fontStyle: 'italic' },

  // ─── Avatar ───
  avatarWrapper: { position: 'relative' },
  avatarCircle: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '900', color: COLORS.primary },
  onlineBadge: {
    position: 'absolute', bottom: -1, right: -1, width: 14, height: 14, borderRadius: 7,
    backgroundColor: COLORS.success, borderWidth: 3, borderColor: COLORS.primaryLight,
  },
  goldAccentLine: {
    position: 'absolute', bottom: 0, left: '30%', right: '30%', height: 2,
    backgroundColor: COLORS.accent, borderRadius: 1, opacity: 0.25,
  },

  // ─── Scroll ───
  scrollView: { flex: 1 },
  scrollContent: { padding: 20 },

  // ─── Profile Card ───
  profileCard: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 4, marginBottom: 18,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04, shadowRadius: 12, elevation: 2,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  infoItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, gap: 14 },
  infoIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  infoTextCol: { flex: 1 },
  infoLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 0.3, textTransform: 'uppercase', marginBottom: 3 },
  infoValue: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 16 },

  // ─── Map Section ───
  mapSection: {
    backgroundColor: COLORS.white, borderRadius: 20, overflow: 'hidden', marginBottom: 18,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04, shadowRadius: 12, elevation: 2,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  mapSectionHeader: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, gap: 8,
  },
  mapSectionTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: COLORS.primary },
  pinnedBadge: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8FAF0',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, gap: 4,
  },
  pinnedBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.success },
  mapPreviewContainer: {
    marginHorizontal: 16, height: 180, borderRadius: 16, overflow: 'hidden',
    backgroundColor: COLORS.inputBg, position: 'relative',
  },
  mapPreview: { width: '100%', height: '100%' },
  mapOverlay: {
    ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(245,243,239,0.85)',
  },
  mapOverlayText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginTop: 6 },

  // ─── Map Preview Marker ───
  markerCustom: { alignItems: 'center' },
  markerPin: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  markerTail: {
    width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: COLORS.goldDark,
    marginTop: -2,
  },

  // ─── Pin Location Button ───
  pinLocationBtn: { margin: 16, borderRadius: 14, overflow: 'hidden' },
  pinLocationBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 15, borderRadius: 14,
  },
  pinLocationBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },

  // ─── Logout ───
  logoutButton: {
    backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.12)',
    shadowColor: '#E74C3C', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 1,
  },
  logoutInner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.error },

  // ─── Footer ───
  footer: { alignItems: 'center', marginTop: 28 },
  footerText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  footerSub: { fontSize: 10, color: COLORS.textMuted, marginTop: 3, opacity: 0.6 },

  // ═══════════ Pin Location Modal ═══════════
  pinModal: { flex: 1, backgroundColor: COLORS.background },
  pinHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 16, paddingHorizontal: 20, gap: 14,
  },
  pinBackBtn: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.15)', alignItems: 'center', justifyContent: 'center',
  },
  pinHeaderTitle: { fontSize: 20, fontWeight: '900', color: COLORS.white, fontStyle: 'italic' },
  pinHeaderSub: { fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.45)', marginTop: 2 },

  pinMapContainer: { flex: 1, position: 'relative' },
  pinMap: { flex: 1 },

  // Center pin (floating above map)
  centerPinWrapper: {
    position: 'absolute', top: '50%', left: '50%',
    marginLeft: -20, marginTop: -50, alignItems: 'center', width: 40,
  },
  centerPin: { alignItems: 'center' },
  centerPinHead: {
    width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 6,
  },
  centerPinTail: {
    width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 10,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: COLORS.goldDark,
    marginTop: -2,
  },
  centerPinShadow: {
    width: 14, height: 6, borderRadius: 7, backgroundColor: 'rgba(0,0,0,0.15)', marginTop: 4,
  },

  // ─── Bottom Bar ───
  pinActions: {
    backgroundColor: COLORS.white, paddingHorizontal: 20, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 8,
  },
  currentLocBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.inputBg, borderRadius: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 12, gap: 8,
  },
  currentLocText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  savePinBtn: { borderRadius: 14, overflow: 'hidden' },
  savePinBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 14,
  },
  savePinBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
});
