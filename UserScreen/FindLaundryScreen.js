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
  ScrollView,
  Animated,
  Linking,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { LAUNDRY_SHOPS } from '../data/sampleData';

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

// Haversine formula to calculate distance between two coordinates in km
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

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
  gradientStart: '#1B2A4A',
  gradientEnd: '#2E4A7A',
};

export default function FindLaundryScreen({ navigation }) {
  const mapRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [sortedShops, setSortedShops] = useState([]);
  const [nearestShop, setNearestShop] = useState(null);
  const [showNearby, setShowNearby] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [region, setRegion] = useState({
    latitude: 10.6840,
    longitude: 122.9740,
    latitudeDelta: 0.04,
    longitudeDelta: 0.04,
  });

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is needed to find nearby shops.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setUserLocation(coords);
      setRegion({
        ...coords,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      });
    })();
  }, []);

  // Sort shops by distance whenever user location changes
  useEffect(() => {
    if (userLocation) {
      const shopsWithDistance = LAUNDRY_SHOPS.map((shop) => ({
        ...shop,
        distance: getDistanceKm(
          userLocation.latitude,
          userLocation.longitude,
          shop.latitude,
          shop.longitude
        ),
      })).sort((a, b) => a.distance - b.distance);
      setSortedShops(shopsWithDistance);
      setNearestShop(shopsWithDistance[0] || null);
    }
  }, [userLocation]);

  const handleMarkerPress = (shop) => {
    navigation.navigate('ShopDetail', { shop });
  };

  const handleFindNearMe = () => {
    if (!userLocation) {
      Alert.alert('Locating...', 'Still getting your location. Please wait a moment.');
      return;
    }
    if (nearestShop && mapRef.current) {
      // Animate to nearest shop
      mapRef.current.animateToRegion(
        {
          latitude: nearestShop.latitude,
          longitude: nearestShop.longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        800
      );
    }
    // Show nearby list
    setShowNearby(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 40,
      friction: 8,
    }).start();
  };

  const hideNearbyList = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setShowNearby(false));
  };

  const formatDistance = (km) => {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  };

  const displayShops = sortedShops.length > 0 ? sortedShops : LAUNDRY_SHOPS;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Premium Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Find Shops</Text>
          <Text style={styles.headerSubtitle}>Nearby locations</Text>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <Ionicons name="filter-outline" size={20} color={COLORS.accent} />
        </TouchableOpacity>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={PROVIDER_GOOGLE}
          region={region}
          onRegionChangeComplete={setRegion}
          showsUserLocation={false}
          showsMyLocationButton={false}
          customMapStyle={CLEAN_MAP_STYLE}
        >
          {/* Custom User Location Marker */}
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
              </View>
            </Marker>
          )}

          {displayShops.map((shop) => (
            <Marker
              key={shop.id}
              coordinate={{
                latitude: shop.latitude,
                longitude: shop.longitude,
              }}
              title={shop.name}
              description={
                shop.distance
                  ? `${formatDistance(shop.distance)} · ₱${shop.price.toFixed(2)}/${shop.unit}`
                  : `₱${shop.price.toFixed(2)}/${shop.unit}`
              }
              onCalloutPress={() => handleMarkerPress(shop)}
              onPress={() => {
                if (mapRef.current) {
                  mapRef.current.animateToRegion(
                    {
                      latitude: shop.latitude,
                      longitude: shop.longitude,
                      latitudeDelta: 0.008,
                      longitudeDelta: 0.008,
                    },
                    500
                  );
                }
              }}
            >
              <View style={styles.markerContainer}>
                <View
                  style={[
                    styles.markerPin,
                    nearestShop && nearestShop.id === shop.id && styles.markerPinNearest,
                  ]}
                >
                  <Ionicons
                    name="storefront"
                    size={16}
                    color={COLORS.white}
                  />
                </View>
                <View
                  style={[
                    styles.markerTail,
                    nearestShop && nearestShop.id === shop.id && styles.markerTailNearest,
                  ]}
                />
              </View>
            </Marker>
          ))}
        </MapView>

        {/* My Location FAB */}
        <TouchableOpacity
          style={styles.locationFab}
          activeOpacity={0.8}
          onPress={() => {
            if (userLocation && mapRef.current) {
              mapRef.current.animateToRegion({
                ...userLocation,
                latitudeDelta: 0.015,
                longitudeDelta: 0.015,
              });
            }
          }}
        >
          <Ionicons name="locate" size={22} color={COLORS.accent} />
        </TouchableOpacity>

        {/* Shop Count Badge */}
        <View style={styles.shopCountBadge}>
          <Ionicons name="storefront-outline" size={14} color={COLORS.accent} />
          <Text style={styles.shopCountText}>{LAUNDRY_SHOPS.length} shops nearby</Text>
        </View>
      </View>

      {/* Nearby Shops Sliding Panel */}
      {showNearby && (
        <Animated.View
          style={[
            styles.nearbyPanel,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.nearbyHeader}>
            <View>
              <Text style={styles.nearbyTitle}>Nearby Laundry Shops</Text>
              <Text style={styles.nearbySubtitle}>
                {sortedShops.length} shops sorted by distance
              </Text>
            </View>
            <TouchableOpacity onPress={hideNearbyList} style={styles.closeButton}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.nearbyList}
            showsVerticalScrollIndicator={false}
          >
            {sortedShops.map((shop, index) => (
              <TouchableOpacity
                key={shop.id}
                style={[
                  styles.nearbyCard,
                  index === 0 && styles.nearbyCardNearest,
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  if (mapRef.current) {
                    mapRef.current.animateToRegion(
                      {
                        latitude: shop.latitude,
                        longitude: shop.longitude,
                        latitudeDelta: 0.008,
                        longitudeDelta: 0.008,
                      },
                      500
                    );
                  }
                }}
                onLongPress={() => handleMarkerPress(shop)}
              >
                <View style={styles.nearbyCardLeft}>
                  <View
                    style={[
                      styles.rankBadge,
                      index === 0 && styles.rankBadgeFirst,
                    ]}
                  >
                    <Text
                      style={[
                        styles.rankText,
                        index === 0 && styles.rankTextFirst,
                      ]}
                    >
                      {index + 1}
                    </Text>
                  </View>
                </View>
                <View style={styles.nearbyCardCenter}>
                  <Text style={styles.nearbyShopName} numberOfLines={1}>
                    {shop.name}
                  </Text>
                  <Text style={styles.nearbyShopAddress} numberOfLines={1}>
                    {shop.address}
                  </Text>
                  <View style={styles.nearbyShopMeta}>
                    <Ionicons name="star" size={12} color="#F5A623" />
                    <Text style={styles.nearbyRating}>{shop.rating}</Text>
                    <Text style={styles.nearbyPrice}>
                      ₱{shop.price.toFixed(0)}/{shop.unit}
                    </Text>
                  </View>
                </View>
                <View style={styles.nearbyCardRight}>
                  <Text
                    style={[
                      styles.nearbyDistance,
                      index === 0 && styles.nearbyDistanceNearest,
                    ]}
                  >
                    {formatDistance(shop.distance)}
                  </Text>
                  <TouchableOpacity
                    style={styles.directionsMiniBtn}
                    activeOpacity={0.7}
                    onPress={() => navigation.navigate('Directions', { shop })}
                  >
                    <Ionicons name="navigate" size={14} color={COLORS.white} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
            <View style={{ height: 20 }} />
          </ScrollView>
        </Animated.View>
      )}

      {/* Bottom Button */}
      {!showNearby && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.findButton}
            activeOpacity={0.85}
            onPress={handleFindNearMe}
          >
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.findButtonGradient}
          >
            <View style={styles.findButtonIcon}>
              <Ionicons name="compass-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.findButtonText}>Find laundry shop near you</Text>
            <Ionicons name="arrow-forward" size={18} color="rgba(255,255,255,0.6)" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
      )}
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
  },
  map: {
    flex: 1,
  },
  markerContainer: {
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
  locationFab: {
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
  shopCountBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  shopCountText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 6,
  },

  // ─── Bottom ───
  bottomContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  findButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  findButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
  },
  findButtonIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  findButtonText: {
    flex: 1,
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.1,
  },

  // ─── Nearest marker highlight ───
  markerPinNearest: {
    backgroundColor: '#E74C3C',
    width: 42,
    height: 42,
    borderRadius: 14,
  },
  markerTailNearest: {
    borderTopColor: '#E74C3C',
  },

  // ─── Nearby Panel ───
  nearbyPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '50%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    paddingTop: 8,
  },
  nearbyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  nearbyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.primary,
  },
  nearbySubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyList: {
    paddingHorizontal: 16,
  },
  nearbyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  nearbyCardNearest: {
    backgroundColor: COLORS.accentSoft,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  nearbyCardLeft: {
    marginRight: 12,
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeFirst: {
    backgroundColor: COLORS.accent,
  },
  rankText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  rankTextFirst: {
    color: COLORS.white,
  },
  nearbyCardCenter: {
    flex: 1,
  },
  nearbyShopName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  nearbyShopAddress: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  nearbyShopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  nearbyRating: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 3,
    marginRight: 10,
  },
  nearbyPrice: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accent,
  },
  nearbyCardRight: {
    alignItems: 'center',
    marginLeft: 8,
  },
  nearbyDistance: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  nearbyDistanceNearest: {
    color: COLORS.accent,
  },
  directionsMiniBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },

  // ─── User Location Marker ───
  userMarkerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
  },
  userMarkerPulse: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(74, 144, 217, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 217, 0.25)',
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
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
});
