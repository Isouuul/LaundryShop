import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  Platform,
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
  successSoft: '#E8FAF0',
  gradientStart: '#1B2A4A',
  gradientEnd: '#2E4A7A',
};

export default function ShopDetailScreen({ route, navigation }) {
  const { shop } = route.params;

  const handleGetDirections = () => {
    navigation.navigate('Directions', { shop });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Gradient Header with Shop Image Placeholder */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={[styles.decorCircle, { width: 160, height: 160, top: -50, right: -30 }]} />
        <View style={[styles.decorCircle, { width: 100, height: 100, bottom: 10, left: -20 }]} />

        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerLabel}>Shop Details</Text>
          <TouchableOpacity style={styles.shareButton}>
            <Ionicons name="share-outline" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.shopIconBlock}>
          <View style={styles.shopIconCircle}>
            <Ionicons name="storefront" size={36} color={COLORS.accent} />
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Info Card */}
        <View style={styles.infoCard}>
          {/* Price Badge */}
          <View style={styles.priceRow}>
            <View style={styles.priceBadge}>
              <Text style={styles.priceText}>₱{shop.price.toFixed(2)}</Text>
              <Text style={styles.priceUnit}>/{shop.unit}</Text>
            </View>

            <TouchableOpacity style={styles.directionsChip} onPress={handleGetDirections} activeOpacity={0.8}>
              <Ionicons name="navigate" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <Text style={styles.shopName}>{shop.name}</Text>

          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.shopAddress}>{shop.address}</Text>
          </View>

          {/* Tags */}
          <View style={styles.tagsRow}>
            <View style={[styles.tag, { backgroundColor: COLORS.successSoft }]}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
              <Text style={[styles.tagText, { color: COLORS.success }]}>Open Now</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: COLORS.accentSoft }]}>
              <Ionicons name="star" size={12} color={COLORS.accent} />
              <Text style={[styles.tagText, { color: COLORS.accent }]}>Top Rated</Text>
            </View>
          </View>
        </View>

        {/* Owner Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>SHOP OWNER</Text>
          <View style={styles.ownerRow}>
            <View style={styles.ownerAvatar}>
              <Ionicons name="person" size={20} color={COLORS.accent} />
            </View>
            <View style={styles.ownerInfo}>
              <Text style={styles.ownerName}>{shop.owner}</Text>
              <Text style={styles.ownerRole}>Business Owner</Text>
            </View>
            <TouchableOpacity style={styles.contactButton} activeOpacity={0.7}>
              <Ionicons name="chatbubble-outline" size={16} color={COLORS.accent} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Description Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>ABOUT THIS SHOP</Text>
          <Text style={styles.descriptionText}>{shop.description}</Text>
        </View>

        {/* Get Directions Button */}
        <TouchableOpacity
          style={styles.directionsButton}
          onPress={handleGetDirections}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[COLORS.accent, COLORS.accentLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.directionsGradient}
          >
            <Ionicons name="navigate-outline" size={20} color={COLORS.white} style={{ marginRight: 10 }} />
            <Text style={styles.directionsButtonText}>Get Directions</Text>
            <View style={styles.directionsArrow}>
              <Ionicons name="arrow-forward" size={16} color={COLORS.accent} />
            </View>
          </LinearGradient>
        </TouchableOpacity>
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
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 12 : 56,
    paddingBottom: 30,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: -0.2,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopIconBlock: {
    alignItems: 'center',
  },
  shopIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Content ───
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },

  // ─── Info Card ───
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    marginBottom: 14,
    shadowColor: '#1B2A4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  priceText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.accent,
  },
  priceUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginLeft: 2,
  },
  directionsChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  shopName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  shopAddress: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 6,
    fontWeight: '500',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ─── Section Card ───
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    marginBottom: 14,
    shadowColor: '#1B2A4A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  ownerInfo: {
    flex: 1,
  },
  ownerName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  ownerRole: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  contactButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontWeight: '400',
  },

  // ─── Directions Button ───
  directionsButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  directionsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
  },
  directionsButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
    flex: 1,
  },
  directionsArrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
