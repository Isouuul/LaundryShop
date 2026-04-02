import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Hide all default POI markers (food, schools, businesses, etc.)
const CLEAN_MAP_STYLE = [
  {
    featureType: 'poi',
    elementType: 'labels',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.business',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.school',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.medical',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.government',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.place_of_worship',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.sports_complex',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'transit',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
];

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
};

export default function DirectionsScreen({ route, navigation }) {
  const { shop } = route.params;
  const mapRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [estimatedTime, setEstimatedTime] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is needed for directions.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setUserLocation(coords);

      const midLat = (coords.latitude + shop.latitude) / 2;
      const midLng = (coords.longitude + shop.longitude) / 2;

      const waypoint1 = {
        latitude: coords.latitude + (midLat - coords.latitude) * 0.5,
        longitude: coords.longitude + (shop.longitude - coords.longitude) * 0.3,
      };
      const waypoint2 = {
        latitude: midLat,
        longitude: midLng + 0.002,
      };
      const waypoint3 = {
        latitude: shop.latitude - (shop.latitude - midLat) * 0.4,
        longitude: shop.longitude - (shop.longitude - midLng) * 0.2,
      };

      setRouteCoords([coords, waypoint1, waypoint2, waypoint3, {
        latitude: shop.latitude,
        longitude: shop.longitude,
      }]);

      const distance = Math.sqrt(
        Math.pow(shop.latitude - coords.latitude, 2) +
        Math.pow(shop.longitude - coords.longitude, 2)
      );
      const minutes = Math.max(1, Math.round(distance * 500));
      setEstimatedTime(minutes);

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.fitToCoordinates(
            [coords, { latitude: shop.latitude, longitude: shop.longitude }],
            {
              edgePadding: { top: 100, right: 60, bottom: 250, left: 60 },
              animated: true,
            }
          );
        }
      }, 500);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Directions</Text>
          <Text style={styles.headerSubtitle}>Route to destination</Text>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <Ionicons name="share-outline" size={20} color={COLORS.accent} />
        </TouchableOpacity>
      </View>

      {/* Map with Route */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          customMapStyle={CLEAN_MAP_STYLE}
          initialRegion={{
            latitude: shop.latitude,
            longitude: shop.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
          showsUserLocation={false}
        >
          {/* User Location Marker */}
          {userLocation && (
            <Marker
              coordinate={userLocation}
              title="My Location"
              description="You are here"
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={styles.userMarkerContainer}>
                <View style={styles.userMarkerPulse} />
                <View style={styles.userMarkerDot}>
                  <Ionicons name="person" size={14} color={COLORS.white} />
                </View>
                <View style={styles.userMarkerLabel}>
                  <Text style={styles.userMarkerLabelText}>You</Text>
                </View>
              </View>
            </Marker>
          )}

          {/* Destination marker */}
          <Marker
            coordinate={{
              latitude: shop.latitude,
              longitude: shop.longitude,
            }}
            title={shop.name}
          >
            <View style={styles.destinationMarker}>
              <View style={styles.markerPin}>
                <Ionicons name="storefront" size={16} color={COLORS.white} />
              </View>
              <View style={styles.markerTail} />
            </View>
          </Marker>

          {/* Route line */}
          {routeCoords.length > 0 && (
            <Polyline
              coordinates={routeCoords}
              strokeColor={COLORS.accent}
              strokeWidth={4}
              lineDashPattern={[0]}
            />
          )}
        </MapView>

        {/* ETA Badge */}
        {estimatedTime && (
          <View style={styles.etaBadge}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.etaGradient}
            >
              <Ionicons name="time-outline" size={16} color={COLORS.accentLight} />
              <Text style={styles.etaText}>{estimatedTime} min</Text>
            </LinearGradient>
          </View>
        )}

        {/* Recenter FAB */}
        <TouchableOpacity
          style={styles.recenterFab}
          activeOpacity={0.8}
          onPress={() => {
            if (mapRef.current && userLocation) {
              mapRef.current.fitToCoordinates(
                [userLocation, { latitude: shop.latitude, longitude: shop.longitude }],
                { edgePadding: { top: 100, right: 60, bottom: 250, left: 60 }, animated: true }
              );
            }
          }}
        >
          <Ionicons name="locate" size={22} color={COLORS.accent} />
        </TouchableOpacity>
      </View>

      {/* Bottom Info Card */}
      <View style={styles.bottomCard}>
        <View style={styles.bottomCardHandle} />

        <View style={styles.shopInfoRow}>
          <View style={styles.shopIconCircle}>
            <Ionicons name="storefront" size={22} color={COLORS.accent} />
          </View>
          <View style={styles.shopInfo}>
            <Text style={styles.shopName}>{shop.name}</Text>
            <View style={styles.shopAddressRow}>
              <Ionicons name="location-outline" size={12} color={COLORS.textMuted} />
              <Text style={styles.shopAddress}>{shop.address}</Text>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.accentSoft }]}>
              <Ionicons name="time-outline" size={16} color={COLORS.accent} />
            </View>
            <View>
              <Text style={styles.statValue}>{estimatedTime || '—'} min</Text>
              <Text style={styles.statLabel}>ETA</Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: '#E8FAF0' }]}>
              <Ionicons name="car-outline" size={16} color={COLORS.success} />
            </View>
            <View>
              <Text style={styles.statValue}>By car</Text>
              <Text style={styles.statLabel}>Mode</Text>
            </View>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="cash-outline" size={16} color="#FF9800" />
            </View>
            <View>
              <Text style={styles.statValue}>₱{shop.price.toFixed(0)}</Text>
              <Text style={styles.statLabel}>/{shop.unit}</Text>
            </View>
          </View>
        </View>

        {/* Open in Google Maps Button */}
        <TouchableOpacity
          style={styles.openMapsButton}
          activeOpacity={0.85}
          onPress={() => {
            const url = Platform.select({
              ios: `maps://app?saddr=${userLocation ? `${userLocation.latitude},${userLocation.longitude}` : 'Current+Location'}&daddr=${shop.latitude},${shop.longitude}`,
              android: `google.navigation:q=${shop.latitude},${shop.longitude}&mode=d`,
            });
            Linking.canOpenURL(url)
              .then((supported) => {
                if (supported) {
                  Linking.openURL(url);
                } else {
                  // Fallback to Google Maps web
                  const webUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocation ? `${userLocation.latitude},${userLocation.longitude}` : ''}&destination=${shop.latitude},${shop.longitude}&travelmode=driving`;
                  Linking.openURL(webUrl);
                }
              })
              .catch(() => {
                const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}&travelmode=driving`;
                Linking.openURL(webUrl);
              });
          }}
        >
          <LinearGradient
            colors={[COLORS.accent, COLORS.accentLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.openMapsGradient}
          >
            <Ionicons name="map-outline" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
            <Text style={styles.openMapsText}>Open in Google Maps</Text>
            <Ionicons name="open-outline" size={16} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  // ─── Header ───
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 12 : 56,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 1,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Map ───
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  destinationMarker: {
    alignItems: 'center',
  },
  markerPin: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
  },
  markerTail: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLORS.accent,
    marginTop: -1,
  },

  // ─── ETA Badge ───
  etaBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  etaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  etaText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  // ─── Recenter ───
  recenterFab: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  // ─── Bottom Card ───
  bottomCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 10,
  },
  bottomCardHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  shopInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  shopIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  shopInfo: {
    flex: 1,
  },
  shopName: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: -0.2,
  },
  shopAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 4,
  },
  shopAddress: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },

  // ─── Stats ───
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 14,
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
    marginHorizontal: 6,
  },

  // ─── Open in Maps Button ───
  openMapsButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 14,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  openMapsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  openMapsText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },

  // ─── User Location Marker ───
  userMarkerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMarkerPulse: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(74, 144, 217, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 217, 0.25)',
    top: 0,
  },
  userMarkerDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    borderWidth: 3,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  userMarkerLabel: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  userMarkerLabelText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
});
