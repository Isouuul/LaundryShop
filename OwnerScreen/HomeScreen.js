import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Platform,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, query, where, getDocs, orderBy, onSnapshot } from 'firebase/firestore';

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

export default function OwnerHomeScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [refreshing, setRefreshing] = useState(false);
  const [queueOrders, setQueueOrders] = useState([]);
  const [priorityOrders, setPriorityOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('queue');
  const [todayStats, setTodayStats] = useState({
    totalOrders: 0,
    totalIncome: 0,
    totalKilos: 0,
  });

  const fetchOrders = useCallback(async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const ordersRef = collection(db, 'shopOwners', ownerData.id || 'demo', 'orders');
      const snapshot = await getDocs(ordersRef);
      
      const orders = [];
      let income = 0;
      let kilos = 0;

      snapshot.forEach((doc) => {
        const data = { id: doc.id, ...doc.data() };
        orders.push(data);
        income += parseFloat(data.total || 0);
        kilos += parseFloat(data.kilos || 0);
      });

      const regular = orders.filter(o => !o.priority);
      const priority = orders.filter(o => o.priority);

      setQueueOrders(regular);
      setPriorityOrders(priority);
      setTodayStats({
        totalOrders: orders.length,
        totalIncome: income,
        totalKilos: kilos,
      });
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

  const currentOrders = activeTab === 'queue' ? queueOrders : priorityOrders;

  const quickActions = [
    { icon: 'add-circle-outline', label: 'Orders', color: COLORS.accent, onPress: () => navigation.navigate('OwnerOrder', { ownerData }) },
    { icon: 'receipt-outline', label: 'Receipt', color: COLORS.info, onPress: () => navigation.navigate('OwnerMainTabs', { screen: 'OwnerReceipts', ownerData }) },
    { icon: 'bar-chart-outline', label: 'Reports', color: COLORS.success, onPress: () => navigation.navigate('OwnerReports', { ownerData }) },
    { icon: 'cube-outline', label: 'Inventory', color: COLORS.warning, onPress: () => navigation.navigate('OwnerInventory', { ownerData }) },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ─── Premium Header ─── */}
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={[styles.decorCircle, styles.decorCircle1]} />
        <View style={[styles.decorCircle, styles.decorCircle2]} />
        <View style={[styles.decorLine, { top: 20, right: 50, width: 50, transform: [{ rotate: '35deg' }] }]} />

        <View style={styles.headerTop}>
          <View>
            <View style={styles.headerBadge}>
              <Ionicons name="storefront" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>SHOP OWNER</Text>
            </View>
            <Text style={styles.brandTitle}>Fresh Start</Text>
            <Text style={styles.shopName}>{ownerData.shopName || 'Your Laundry Shop'}</Text>
          </View>
          <TouchableOpacity style={styles.notifButton}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.accentLight} />
            {todayStats.totalOrders > 0 && (
              <View style={styles.notifDot} />
            )}
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsRow}>
          {quickActions.map((action, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.quickAction}
              onPress={action.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}20` }]}>
                <Ionicons name={action.icon} size={22} color={action.color} />
              </View>
              <Text style={styles.quickActionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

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
        {/* ─── Stats Cards ─── */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderLeftColor: COLORS.accent }]}>
            <View style={styles.statIconBox}>
              <Ionicons name="cart-outline" size={18} color={COLORS.accent} />
            </View>
            <Text style={styles.statValue}>{todayStats.totalOrders}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: COLORS.success }]}>
            <View style={[styles.statIconBox, { backgroundColor: COLORS.successLight }]}>
              <Ionicons name="cash-outline" size={18} color={COLORS.success} />
            </View>
            <Text style={styles.statValue}>₱{todayStats.totalIncome.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Income</Text>
          </View>
          <View style={[styles.statCard, { borderLeftColor: COLORS.info }]}>
            <View style={[styles.statIconBox, { backgroundColor: COLORS.infoLight }]}>
              <Ionicons name="scale-outline" size={18} color={COLORS.info} />
            </View>
            <Text style={styles.statValue}>{todayStats.totalKilos}</Text>
            <Text style={styles.statLabel}>Kilos</Text>
          </View>
        </View>

        {/* ─── Promo Banner ─── */}
        <View style={styles.promoBanner}>
          <LinearGradient
            colors={[COLORS.primaryLight, COLORS.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.promoGradient}
          >
            <View style={styles.promoContent}>
              <View style={styles.promoTextBlock}>
                <Text style={styles.promoLabel}>THE LAUNDRY</Text>
                <Text style={styles.promoTitle}>Fresh Start</Text>
                <Text style={styles.promoSubtitle}>Shop {ownerData.shopName || ''}</Text>
              </View>
              <View style={styles.promoIconBox}>
                <Ionicons name="storefront" size={40} color={COLORS.accent} />
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* ─── Queue Section ─── */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Queue</Text>
            <View style={styles.tabSwitcher}>
              <TouchableOpacity
                style={[styles.tabBtn, activeTab === 'queue' && styles.tabBtnActive]}
                onPress={() => setActiveTab('queue')}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabBtnText, activeTab === 'queue' && styles.tabBtnTextActive]}>Queue</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, activeTab === 'priority' && styles.tabBtnActive]}
                onPress={() => setActiveTab('priority')}
                activeOpacity={0.7}
              >
                <Text style={[styles.tabBtnText, activeTab === 'priority' && styles.tabBtnTextActive]}>Priority queue</Text>
              </TouchableOpacity>
            </View>
          </View>

          {currentOrders.length === 0 ? (
            <View style={styles.emptyQueue}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="basket-outline" size={32} color={COLORS.textMuted} />
              </View>
              <Text style={styles.emptyText}>No orders in {activeTab === 'queue' ? 'queue' : 'priority queue'}</Text>
              <Text style={styles.emptySubtext}>Tap "Orders" above to add a new order</Text>
            </View>
          ) : (
            <View style={styles.queueList}>
              {currentOrders.map((order, idx) => (
                <View key={order.id || idx} style={styles.queueItem}>
                  <View style={styles.queueItemLeft}>
                    <View style={[styles.queueAvatar, { backgroundColor: idx % 2 === 0 ? COLORS.accentSoft : COLORS.infoLight }]}>
                      <Text style={[styles.queueAvatarText, { color: idx % 2 === 0 ? COLORS.goldDark : COLORS.info }]}>
                        {(order.customerName || 'C')[0].toUpperCase()}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.queueName}>{order.customerName || 'Customer'}</Text>
                      <Text style={styles.queueDetail}>{order.kilos || 0} kls</Text>
                    </View>
                  </View>
                  <View style={styles.queueItemRight}>
                    <Text style={styles.queuePrice}>₱{parseFloat(order.total || 0).toFixed(2)}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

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
    paddingBottom: 24,
    paddingHorizontal: 20,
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
    width: 120,
    height: 120,
    bottom: -30,
    left: -30,
  },
  decorLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: 'rgba(212,168,83,0.12)',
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
  brandTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -0.5,
    fontStyle: 'italic',
  },
  shopName: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
    fontWeight: '500',
  },
  notifButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  // ─── Quick Actions ───
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  quickActionLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.2,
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

  // ─── Stats ───
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 3,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  statIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  // ─── Promo Banner ───
  promoBanner: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  promoGradient: {
    padding: 20,
    borderRadius: 18,
  },
  promoContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  promoTextBlock: {
    flex: 1,
  },
  promoLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 2.5,
    marginBottom: 4,
  },
  promoTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.white,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  promoSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },
  promoIconBox: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Queue Section ───
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(212,168,83,0.06)',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  tabSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  tabBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabBtnTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  // ─── Empty Queue ───
  emptyQueue: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // ─── Queue List ───
  queueList: {
    gap: 8,
  },
  queueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  queueItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  queueAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueAvatarText: {
    fontSize: 16,
    fontWeight: '800',
  },
  queueName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  queueDetail: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  queueItemRight: {},
  queuePrice: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
});
