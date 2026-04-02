import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  SafeAreaView,
  Platform,
  RefreshControl,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, getDocs } from 'firebase/firestore';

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
  successLight: '#E8FAF0',
  warning: '#F5A623',
  warningLight: '#FFF5E0',
  info: '#4A90D9',
  infoLight: '#EBF3FC',
  error: '#E74C3C',
};

// Generate a token from order ID
const generateToken = (id) => {
  if (!id) return '0000-0000-0000-0000';
  const hash = id.replace(/[^a-zA-Z0-9]/g, '');
  const segments = [];
  for (let i = 0; i < 4; i++) {
    let seg = '';
    for (let j = 0; j < 4; j++) {
      const charIdx = (i * 4 + j) % hash.length;
      seg += hash.charCodeAt(charIdx) % 10;
    }
    segments.push(seg);
  }
  return segments.join('-');
};

export default function ReceiptScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [receipts, setReceipts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchReceipts = useCallback(async () => {
    try {
      const ordersRef = collection(db, 'shopOwners', ownerData.id || 'demo', 'orders');
      const snapshot = await getDocs(ordersRef);
      const list = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status === 'completed') {
          list.push({ id: doc.id, ...data });
        }
      });
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setReceipts(list);
    } catch (error) {
      console.log('Fetch receipts error:', error);
    }
  }, [ownerData.id]);

  useEffect(() => { fetchReceipts(); }, [fetchReceipts]);
  useEffect(() => {
    const unsub = navigation.addListener('focus', () => fetchReceipts());
    return unsub;
  }, [navigation, fetchReceipts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchReceipts();
    setRefreshing(false);
  };

  const openReceipt = (receipt) => {
    setSelectedReceipt(receipt);
    setModalVisible(true);
  };

  const formatFullDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  };

  const formatTimestamp = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${mm}/${dd}/${yy} ${hh}:${min}`;
  };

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

        <View style={styles.headerTop}>
          <View>
            <View style={styles.headerBadge}>
              <Ionicons name="receipt" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>COMPLETED ORDERS</Text>
            </View>
            <Text style={styles.headerTitle}>Receipts</Text>
          </View>
          <View style={styles.headerCountBadge}>
            <Text style={styles.headerCountText}>{receipts.length}</Text>
          </View>
        </View>

        <Text style={styles.headerSub}>Customers</Text>

        <View style={styles.goldAccentLine} />
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
        }
      >
        {receipts.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="document-text-outline" size={40} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No receipts yet</Text>
            <Text style={styles.emptySubtitle}>Completed orders will appear here as receipts</Text>
          </View>
        ) : (
          <View style={styles.receiptList}>
            {/* ─── Column Header ─── */}
            <View style={styles.columnHeader}>
              <Text style={[styles.colHeaderText, { flex: 1.2 }]}>Customer</Text>
              <Text style={[styles.colHeaderText, { flex: 0.6, textAlign: 'center' }]}>Kilos</Text>
              <Text style={[styles.colHeaderText, { flex: 1, textAlign: 'center' }]}>Timestamp</Text>
              <Text style={[styles.colHeaderText, { flex: 0.8, textAlign: 'right' }]}>Amount</Text>
            </View>

            {receipts.map((receipt, idx) => (
              <TouchableOpacity
                key={receipt.id || idx}
                style={[styles.receiptRow, idx % 2 === 0 && styles.receiptRowAlt]}
                onPress={() => openReceipt(receipt)}
                activeOpacity={0.6}
              >
                <View style={styles.receiptNameCol}>
                  <View style={[styles.receiptDot, { backgroundColor: idx % 3 === 0 ? COLORS.accent : idx % 3 === 1 ? COLORS.success : COLORS.info }]} />
                  <Text style={styles.receiptName} numberOfLines={1}>{receipt.customerName || 'Customer'}</Text>
                </View>
                <Text style={styles.receiptKilos}>{receipt.kilos || 0}Kls</Text>
                <Text style={styles.receiptTimestamp}>
                  <Text style={styles.timestampLabel}>Time stamp: </Text>
                  {formatTimestamp(receipt.createdAt)}
                </Text>
                <Text style={styles.receiptAmount}>₱{parseFloat(receipt.total || 0).toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ─── Receipt Detail Modal (Paper Receipt Style) ─── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            {/* Receipt Paper */}
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.receiptPaper}>
                {/* Header */}
                <LinearGradient
                  colors={[COLORS.gradientStart, COLORS.gradientEnd]}
                  style={styles.receiptPaperHeader}
                >
                  <Ionicons name="receipt" size={24} color={COLORS.accent} />
                  <Text style={styles.receiptHeaderTitle}>Receipts</Text>
                </LinearGradient>

                {/* Date & Time */}
                <View style={styles.receiptDateRow}>
                  <Text style={styles.receiptDateText}>{formatFullDate(selectedReceipt?.createdAt)}</Text>
                  <Text style={styles.receiptTimeText}>{formatTime(selectedReceipt?.createdAt)}</Text>
                </View>

                {/* Dashed Separator */}
                <View style={styles.dashedLine} />

                {/* Token */}
                <View style={styles.tokenSection}>
                  <Text style={styles.tokenLabel}>Token</Text>
                  <View style={styles.tokenBox}>
                    <Text style={styles.tokenValue}>{generateToken(selectedReceipt?.id)}</Text>
                  </View>
                </View>

                <View style={styles.dashedLine} />

                {/* Detail Rows */}
                <View style={styles.detailSection}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Customer Name</Text>
                    <Text style={styles.detailValue}>{selectedReceipt?.customerName || '—'}</Text>
                  </View>
                  <View style={styles.detailSep} />

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Customer Type</Text>
                    <Text style={styles.detailValue}>Regular</Text>
                  </View>
                  <View style={styles.detailSep} />

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Laundry Number</Text>
                    <Text style={styles.detailValue}>{selectedReceipt?.phone || '—'}</Text>
                  </View>
                  <View style={styles.detailSep} />

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Amount (kg)</Text>
                    <Text style={styles.detailValue}>{selectedReceipt?.kilos || 0} kg</Text>
                  </View>
                  <View style={styles.detailSep} />

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total</Text>
                    <Text style={styles.detailValueBold}>₱{parseFloat(selectedReceipt?.total || 0).toFixed(2)} Php</Text>
                  </View>
                  <View style={styles.detailSep} />

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Operator</Text>
                    <Text style={styles.detailValue}>{ownerData.fullName || ownerData.shopName || '—'}</Text>
                  </View>
                </View>

                <View style={styles.dashedLine} />

                {/* Thank You Message */}
                <View style={styles.thankYouSection}>
                  <Ionicons name="heart" size={14} color={COLORS.accent} style={{ marginBottom: 6 }} />
                  <Text style={styles.thankYouText}>
                    Thanks! Drop by again. If your washer isn't still working, You'll always welcome here!
                  </Text>
                </View>

                {/* Receipt Tear Edge Effect */}
                <View style={styles.tearEdge}>
                  {Array.from({ length: Math.floor((width - 80) / 12) }).map((_, i) => (
                    <View key={i} style={styles.tearTriangle} />
                  ))}
                </View>
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[COLORS.accent, COLORS.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.closeButtonGrad}
                >
                  <Ionicons name="close-outline" size={18} color={COLORS.primary} style={{ marginRight: 4 }} />
                  <Text style={styles.closeButtonText}>Close Receipt</Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  // ─── Header ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 18,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  decorCircle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(212,168,83,0.04)' },
  decorCircle1: {
    width: 160, height: 160, top: -50, right: -30,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)', backgroundColor: 'transparent',
  },
  decorCircle2: { width: 100, height: 100, bottom: -30, left: -20 },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 8,
  },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,168,83,0.12)', paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(212,168,83,0.2)', marginBottom: 8,
  },
  headerBadgeText: {
    fontSize: 8, fontWeight: '800', color: COLORS.accent, letterSpacing: 2, marginLeft: 4,
  },
  headerTitle: {
    fontSize: 30, fontWeight: '900', color: COLORS.white, letterSpacing: -0.5, fontStyle: 'italic',
  },
  headerCountBadge: {
    backgroundColor: COLORS.accent, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, marginTop: 12,
  },
  headerCountText: { fontSize: 14, fontWeight: '900', color: COLORS.primary },
  headerSub: {
    fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.5)', marginTop: 8, letterSpacing: 0.5,
  },
  goldAccentLine: {
    position: 'absolute', bottom: 0, left: '30%', right: '30%', height: 2,
    backgroundColor: COLORS.accent, borderRadius: 1, opacity: 0.25,
  },

  // ─── Scroll ───
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },

  // ─── Empty ───
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIconCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  emptySubtitle: { fontSize: 13, color: COLORS.textMuted },

  // ─── Receipt List (Table style) ───
  receiptList: {
    backgroundColor: COLORS.white, borderRadius: 18, overflow: 'hidden',
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05, shadowRadius: 12, elevation: 3,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  columnHeader: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12,
    backgroundColor: COLORS.inputBg, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  colHeaderText: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5, textTransform: 'uppercase' },

  receiptRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(228,224,216,0.5)',
  },
  receiptRowAlt: { backgroundColor: 'rgba(245,243,239,0.4)' },
  receiptNameCol: { flex: 1.2, flexDirection: 'row', alignItems: 'center', gap: 8 },
  receiptDot: { width: 8, height: 8, borderRadius: 4 },
  receiptName: { fontSize: 13, fontWeight: '700', color: COLORS.primary, flex: 1 },
  receiptKilos: { flex: 0.6, fontSize: 13, fontWeight: '700', color: COLORS.primary, textAlign: 'center' },
  receiptTimestamp: { flex: 1, fontSize: 9, color: COLORS.textMuted, textAlign: 'center' },
  timestampLabel: { fontSize: 8, color: COLORS.textMuted, fontWeight: '600' },
  receiptAmount: { flex: 0.8, fontSize: 14, fontWeight: '800', color: COLORS.primary, textAlign: 'right' },

  // ─── Modal ───
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,27,45,0.65)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.background, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: '90%', paddingHorizontal: 20,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border,
    alignSelf: 'center', marginTop: 12, marginBottom: 16,
  },

  // ─── Receipt Paper ───
  receiptPaper: {
    backgroundColor: COLORS.white, borderRadius: 20, overflow: 'hidden',
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08, shadowRadius: 20, elevation: 6,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)',
  },
  receiptPaperHeader: {
    alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20,
  },
  receiptHeaderTitle: {
    fontSize: 26, fontWeight: '900', color: COLORS.white, marginTop: 8, fontStyle: 'italic',
  },

  // ─── Date ───
  receiptDateRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  receiptDateText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  receiptTimeText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },

  // ─── Dashed Line ───
  dashedLine: {
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
    borderStyle: 'dashed', marginHorizontal: 16, marginVertical: 4,
  },

  // ─── Token ───
  tokenSection: { alignItems: 'center', paddingVertical: 14 },
  tokenLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' },
  tokenBox: {
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 12, borderStyle: 'dashed',
    paddingHorizontal: 20, paddingVertical: 10,
  },
  tokenValue: { fontSize: 15, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },

  // ─── Detail Section ───
  detailSection: { paddingHorizontal: 20, paddingVertical: 10 },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11,
  },
  detailLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  detailValue: { fontSize: 13, fontWeight: '700', color: COLORS.primary, maxWidth: '55%', textAlign: 'right' },
  detailValueBold: { fontSize: 15, fontWeight: '900', color: COLORS.primary },
  detailSep: { height: 1, backgroundColor: COLORS.border, opacity: 0.6 },

  // ─── Thank You ───
  thankYouSection: { alignItems: 'center', paddingHorizontal: 30, paddingVertical: 16 },
  thankYouText: {
    fontSize: 11, fontWeight: '500', color: COLORS.textMuted, textAlign: 'center',
    lineHeight: 16, fontStyle: 'italic',
  },

  // ─── Tear Edge ───
  tearEdge: { flexDirection: 'row', overflow: 'hidden', height: 10 },
  tearTriangle: {
    width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 10,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: COLORS.white,
  },

  // ─── Close Button ───
  closeButton: {
    marginTop: 16, borderRadius: 14, overflow: 'hidden',
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 4,
  },
  closeButtonGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, borderRadius: 14,
  },
  closeButtonText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
});
