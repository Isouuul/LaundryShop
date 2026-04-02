import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  FlatList,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SAMPLE_RECEIPTS } from '../data/sampleData';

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

export default function ReceiptsScreen({ navigation }) {
  const renderReceipt = ({ item, index }) => (
    <TouchableOpacity
      style={styles.receiptCard}
      onPress={() => navigation.navigate('ReceiptDetail', { receipt: item })}
      activeOpacity={0.75}
    >
      <View style={styles.receiptRow}>
        <View style={[
          styles.receiptIconContainer,
          index % 2 === 0
            ? { backgroundColor: COLORS.accentSoft }
            : { backgroundColor: COLORS.successSoft },
        ]}>
          <Ionicons
            name="receipt-outline"
            size={20}
            color={index % 2 === 0 ? COLORS.accent : COLORS.success}
          />
        </View>
        <View style={styles.receiptInfo}>
          <Text style={styles.receiptOrder}>Order #{item.orderNumber}</Text>
          <View style={styles.receiptDateRow}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.receiptDate}>{item.date}</Text>
          </View>
        </View>
        <View style={styles.receiptRight}>
          <Text style={styles.receiptTotal}>₱{item.total.toFixed(2)}</Text>
          <View style={styles.receiptArrow}>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
          </View>
        </View>
      </View>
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
        <View style={[styles.decorCircle, { width: 140, height: 140, top: -50, right: -30 }]} />
        <View style={[styles.decorCircle, { width: 90, height: 90, bottom: -20, left: -20 }]} />

        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={20} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.headerTextBlock}>
          <Text style={styles.headerTagline}>TRANSACTION HISTORY</Text>
          <Text style={styles.headerTitle}>My Receipts</Text>
          <Text style={styles.headerSubtitle}>
            {SAMPLE_RECEIPTS.length} total orders
          </Text>
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{SAMPLE_RECEIPTS.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              ₱{SAMPLE_RECEIPTS.reduce((sum, r) => sum + r.total, 0).toFixed(0)}
            </Text>
            <Text style={styles.summaryLabel}>Spent</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Receipts List */}
      <FlatList
        data={SAMPLE_RECEIPTS}
        keyExtractor={(item) => item.id}
        renderItem={renderReceipt}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="receipt-outline" size={40} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No Receipts Yet</Text>
            <Text style={styles.emptyText}>Your laundry order receipts will appear here</Text>
          </View>
        }
      />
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
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 12 : 56,
    paddingHorizontal: 22,
    paddingBottom: 24,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextBlock: {
    marginBottom: 18,
  },
  headerTagline: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 2,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    fontWeight: '500',
  },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  summaryLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  // ─── List ───
  listContent: {
    padding: 20,
    paddingBottom: 30,
  },
  receiptCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1B2A4A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  receiptInfo: {
    flex: 1,
  },
  receiptOrder: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  receiptDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  receiptDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  receiptRight: {
    alignItems: 'flex-end',
  },
  receiptTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.accent,
    marginBottom: 4,
  },
  receiptArrow: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Empty ───
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
});
