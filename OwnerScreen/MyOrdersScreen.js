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
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';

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

const STATUS_CONFIG = {
  queued: { label: 'Queued', color: COLORS.info, bg: COLORS.infoLight, icon: 'time-outline' },
  ongoing: { label: 'Ongoing', color: COLORS.warning, bg: COLORS.warningLight, icon: 'sync-outline' },
  completed: { label: 'Completed', color: COLORS.success, bg: COLORS.successLight, icon: 'checkmark-circle-outline' },
  cancelled: { label: 'Cancelled', color: COLORS.error, bg: '#FFF0EE', icon: 'close-circle-outline' },
};

export default function MyOrdersScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchOrders = useCallback(async () => {
    try {
      const ordersRef = collection(db, 'shopOwners', ownerData.id || 'demo', 'orders');
      const snapshot = await getDocs(ordersRef);
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(list);
    } catch (error) {
      console.log('Fetch orders error:', error);
    }
  }, [ownerData.id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchOrders();
    });
    return unsubscribe;
  }, [navigation, fetchOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const orderRef = doc(db, 'shopOwners', ownerData.id || 'demo', 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.log('Update error:', error);
    }
  };

  const filters = ['all', 'queued', 'ongoing', 'completed'];
  const filteredOrders = activeFilter === 'all' ? orders : orders.filter(o => o.status === activeFilter);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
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
              <Ionicons name="cart" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>ORDER MANAGEMENT</Text>
            </View>
            <Text style={styles.headerTitle}>My Orders</Text>
            <Text style={styles.headerSubtitle}>{orders.length} total orders</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('OwnerOrder', { ownerData })}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, activeFilter === f && styles.filterChipTextActive]}>
                {f === 'all' ? 'All' : STATUS_CONFIG[f]?.label || f}
              </Text>
              {activeFilter === f && (
                <View style={styles.filterCount}>
                  <Text style={styles.filterCountText}>
                    {f === 'all' ? orders.length : orders.filter(o => o.status === f).length}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>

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
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="receipt-outline" size={36} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptySubtitle}>
              {activeFilter === 'all' ? 'Start by creating a new order' : `No ${activeFilter} orders`}
            </Text>
            {activeFilter === 'all' && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate('OwnerOrder', { ownerData })}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={[COLORS.accent, COLORS.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.emptyButtonGradient}
                >
                  <Ionicons name="add-circle-outline" size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.emptyButtonText}>New Order</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.orderList}>
            {filteredOrders.map((order, idx) => {
              const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.queued;
              return (
                <View key={order.id || idx} style={styles.orderCard}>
                  <View style={styles.orderCardHeader}>
                    <View style={styles.orderCustomerRow}>
                      <View style={[styles.orderAvatar, { backgroundColor: idx % 2 === 0 ? COLORS.accentSoft : COLORS.infoLight }]}>
                        <Text style={[styles.orderAvatarText, { color: idx % 2 === 0 ? COLORS.goldDark : COLORS.info }]}>
                          {(order.customerName || 'C')[0].toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.orderName}>{order.customerName || 'Customer'}</Text>
                        <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
                        <Ionicons name={config.icon} size={12} color={config.color} />
                        <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.orderDetails}>
                    <View style={styles.orderDetailItem}>
                      <Ionicons name="scale-outline" size={14} color={COLORS.textMuted} />
                      <Text style={styles.orderDetailText}>{order.kilos || 0} kg</Text>
                    </View>
                    <View style={styles.orderDetailDivider} />
                    <View style={styles.orderDetailItem}>
                      <Ionicons name="mail-outline" size={14} color={COLORS.textMuted} />
                      <Text style={styles.orderDetailText} numberOfLines={1}>{order.email || '—'}</Text>
                    </View>
                    <View style={styles.orderDetailDivider} />
                    <View style={styles.orderDetailItem}>
                      <Ionicons name="cash-outline" size={14} color={COLORS.accent} />
                      <Text style={[styles.orderDetailText, { fontWeight: '800', color: COLORS.primary }]}>
                        ₱{parseFloat(order.total || 0).toFixed(0)}
                      </Text>
                    </View>
                  </View>

                  {/* Quick Status Actions */}
                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                    <View style={styles.orderActions}>
                      {order.status === 'queued' && (
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: COLORS.warningLight, borderColor: 'rgba(245,166,35,0.2)' }]}
                          onPress={() => updateOrderStatus(order.id, 'ongoing')}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="play-outline" size={14} color={COLORS.warning} />
                          <Text style={[styles.actionBtnText, { color: COLORS.warning }]}>Start</Text>
                        </TouchableOpacity>
                      )}
                      {order.status === 'ongoing' && (
                        <TouchableOpacity
                          style={[styles.actionBtn, { backgroundColor: COLORS.successLight, borderColor: 'rgba(52,199,123,0.2)' }]}
                          onPress={() => updateOrderStatus(order.id, 'completed')}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="checkmark-outline" size={14} color={COLORS.success} />
                          <Text style={[styles.actionBtnText, { color: COLORS.success }]}>Complete</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#FFF0EE', borderColor: 'rgba(231,76,60,0.15)' }]}
                        onPress={() => updateOrderStatus(order.id, 'cancelled')}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="close-outline" size={14} color={COLORS.error} />
                        <Text style={[styles.actionBtnText, { color: COLORS.error }]}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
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
    paddingBottom: 20,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(212,168,83,0.04)',
  },
  decorCircle1: {
    width: 160,
    height: 160,
    top: -50,
    right: -30,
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 8,
  },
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
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 2,
    marginLeft: 4,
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
    marginTop: 2,
    fontWeight: '500',
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },

  // ─── Filters ───
  filterScroll: {
    marginTop: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  filterCount: {
    backgroundColor: 'rgba(15,27,45,0.15)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 6,
  },
  filterCountText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
  },
  goldAccentLine: {
    position: 'absolute',
    bottom: 0,
    left: '30%',
    right: '30%',
    height: 2,
    backgroundColor: COLORS.accent,
    borderRadius: 1,
    opacity: 0.25,
  },

  // ─── Scroll ───
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // ─── Empty ───
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 24,
  },
  emptyButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // ─── Order List ───
  orderList: {
    gap: 12,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.06)',
  },
  orderCardHeader: {
    marginBottom: 12,
  },
  orderCustomerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  orderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderAvatarText: {
    fontSize: 17,
    fontWeight: '800',
  },
  orderName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  orderDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },

  // ─── Order Details ───
  orderDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderDetailItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    justifyContent: 'center',
  },
  orderDetailText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  orderDetailDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },

  // ─── Actions ───
  orderActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 4,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
