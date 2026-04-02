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

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOUR_LABELS = [
  '12am','1am','2am','3am','4am','5am','6am','7am','8am','9am','10am','11am',
  '12pm','1pm','2pm','3pm','4pm','5pm','6pm','7pm','8pm','9pm','10pm','11pm',
];

export default function ReportsScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchOrders = useCallback(async () => {
    try {
      const ordersRef = collection(db, 'shopOwners', ownerData.id || 'demo', 'orders');
      const snapshot = await getDocs(ordersRef);
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setOrders(list);
    } catch (error) {
      console.log('Fetch orders error:', error);
    }
  }, [ownerData.id]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  useEffect(() => {
    const unsub = navigation.addListener('focus', () => fetchOrders());
    return unsub;
  }, [navigation, fetchOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  };

  // ── Compute stats ──
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const todayOrders = orders.filter(o => new Date(o.createdAt) >= todayStart);
  const monthOrders = orders.filter(o => new Date(o.createdAt) >= monthStart);

  const todayIncome = todayOrders.reduce((s, o) => s + parseFloat(o.total || 0), 0);
  const todayCustomers = todayOrders.length;
  const monthIncome = monthOrders.reduce((s, o) => s + parseFloat(o.total || 0), 0);
  const totalKilos = monthOrders.reduce((s, o) => s + parseFloat(o.kilos || 0), 0);

  // ── Peak hours (orders by day of week) ──
  const dayCount = [0, 0, 0, 0, 0, 0, 0];
  const hourCount = new Array(24).fill(0);
  orders.forEach(o => {
    if (o.createdAt) {
      const d = new Date(o.createdAt);
      dayCount[d.getDay()]++;
      hourCount[d.getHours()]++;
    }
  });
  const maxDayCount = Math.max(...dayCount, 1);
  const peakDayIdx = dayCount.indexOf(Math.max(...dayCount));
  const peakHourIdx = hourCount.indexOf(Math.max(...hourCount));
  const peakDay = DAY_LABELS[peakDayIdx] || 'N/A';
  const peakHour = HOUR_LABELS[peakHourIdx] || 'N/A';
  const peakHourEnd = HOUR_LABELS[(peakHourIdx + 1) % 24] || '';

  // ── Weekly breakdown (last 7 days) ──
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const dayOrders = orders.filter(o => {
      const od = new Date(o.createdAt);
      return od >= dayStart && od < dayEnd;
    });
    weeklyData.push({
      label: DAY_LABELS[d.getDay()],
      orders: dayOrders.length,
      income: dayOrders.reduce((s, o) => s + parseFloat(o.total || 0), 0),
      isToday: i === 0,
    });
  }
  const maxWeeklyOrders = Math.max(...weeklyData.map(w => w.orders), 1);

  // ── Estimated monthly expenses (placeholder) ──
  const estimatedRent = 4000;
  const estimatedElectricity = 4000;
  const estimatedGas = 4600;
  const totalExpenses = estimatedRent + estimatedElectricity + estimatedGas;
  const netIncome = monthIncome - totalExpenses;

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
              <Ionicons name="bar-chart" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>ANALYTICS</Text>
            </View>
            <Text style={styles.headerTitle}>Reports</Text>
            <Text style={styles.headerSubtitle}>{ownerData.shopName || 'Your Shop'} Performance</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh} activeOpacity={0.7}>
            <Ionicons name="refresh-outline" size={20} color={COLORS.accentLight} />
          </TouchableOpacity>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabRow}>
          {['overview', 'analytics'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={tab === 'overview' ? 'grid-outline' : 'trending-up-outline'}
                size={14}
                color={activeTab === tab ? COLORS.primary : 'rgba(255,255,255,0.5)'}
              />
              <Text style={[styles.tabChipText, activeTab === tab && styles.tabChipTextActive]}>
                {tab === 'overview' ? 'Overview' : 'Analytics'}
              </Text>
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
        {activeTab === 'overview' ? (
          <>
            {/* ─── Today's Snapshot ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionLabel}>Today's Snapshot</Text>
            </View>

            <View style={styles.todayRow}>
              <View style={[styles.todayCard, styles.todayCardAccent]}>
                <LinearGradient
                  colors={[COLORS.accent, COLORS.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.todayCardGradient}
                >
                  <View style={styles.todayIconCircle}>
                    <Ionicons name="wallet" size={20} color={COLORS.primary} />
                  </View>
                  <Text style={styles.todayCardLabel}>Today's Income</Text>
                  <Text style={styles.todayCardValue}>₱{todayIncome.toLocaleString()}</Text>
                </LinearGradient>
              </View>
              <View style={styles.todayCard}>
                <View style={styles.todayCardInner}>
                  <View style={[styles.todayIconCircle, { backgroundColor: COLORS.infoLight }]}>
                    <Ionicons name="people" size={20} color={COLORS.info} />
                  </View>
                  <Text style={[styles.todayCardLabel, { color: COLORS.textMuted }]}>Customers</Text>
                  <Text style={[styles.todayCardValue, { color: COLORS.primary }]}>{todayCustomers}</Text>
                  <Text style={styles.todaySubLabel}>Today</Text>
                </View>
              </View>
            </View>

            {/* ─── Monthly Income Breakdown ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={[styles.sectionDot, { backgroundColor: COLORS.success }]} />
              <Text style={styles.sectionLabel}>Monthly Income</Text>
            </View>

            <View style={styles.monthCard}>
              <View style={styles.monthHeader}>
                <View style={styles.monthHeaderLeft}>
                  <Text style={styles.monthIncomeLabel}>Gross Income</Text>
                  <Text style={styles.monthIncomeValue}>₱{monthIncome.toLocaleString()}</Text>
                </View>
                <View style={[styles.monthBadge, netIncome >= 0 ? { backgroundColor: COLORS.successLight } : { backgroundColor: '#FFF0EE' }]}>
                  <Ionicons
                    name={netIncome >= 0 ? 'trending-up' : 'trending-down'}
                    size={14}
                    color={netIncome >= 0 ? COLORS.success : COLORS.error}
                  />
                  <Text style={[styles.monthBadgeText, { color: netIncome >= 0 ? COLORS.success : COLORS.error }]}>
                    {netIncome >= 0 ? 'Profit' : 'Loss'}
                  </Text>
                </View>
              </View>

              <View style={styles.expensesDivider} />

              <Text style={styles.expensesTitle}>Estimated Expenses</Text>

              <View style={styles.expenseRow}>
                <View style={styles.expenseLeft}>
                  <View style={[styles.expenseIcon, { backgroundColor: COLORS.warningLight }]}>
                    <Ionicons name="home-outline" size={14} color={COLORS.warning} />
                  </View>
                  <Text style={styles.expenseLabel}>Rent</Text>
                </View>
                <Text style={styles.expenseValue}>-₱{estimatedRent.toLocaleString()}</Text>
              </View>
              <View style={styles.expenseRow}>
                <View style={styles.expenseLeft}>
                  <View style={[styles.expenseIcon, { backgroundColor: COLORS.infoLight }]}>
                    <Ionicons name="flash-outline" size={14} color={COLORS.info} />
                  </View>
                  <Text style={styles.expenseLabel}>Electricity</Text>
                </View>
                <Text style={styles.expenseValue}>-₱{estimatedElectricity.toLocaleString()}</Text>
              </View>
              <View style={styles.expenseRow}>
                <View style={styles.expenseLeft}>
                  <View style={[styles.expenseIcon, { backgroundColor: '#FFF0EE' }]}>
                    <Ionicons name="flame-outline" size={14} color={COLORS.error} />
                  </View>
                  <Text style={styles.expenseLabel}>Gas</Text>
                </View>
                <Text style={styles.expenseValue}>-₱{estimatedGas.toLocaleString()}</Text>
              </View>

              <View style={styles.netTotalRow}>
                <Text style={styles.netTotalLabel}>Net Total</Text>
                <Text style={[styles.netTotalValue, netIncome < 0 && { color: COLORS.error }]}>
                  ₱{netIncome.toLocaleString()}
                </Text>
              </View>
            </View>

            {/* ─── Quick Stats ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={[styles.sectionDot, { backgroundColor: COLORS.info }]} />
              <Text style={styles.sectionLabel}>Quick Stats</Text>
            </View>

            <View style={styles.quickStatsGrid}>
              <View style={styles.quickStatCard}>
                <View style={[styles.quickStatIcon, { backgroundColor: COLORS.accentSoft }]}>
                  <Ionicons name="cart" size={18} color={COLORS.goldDark} />
                </View>
                <Text style={styles.quickStatValue}>{orders.length}</Text>
                <Text style={styles.quickStatLabel}>Total Orders</Text>
              </View>
              <View style={styles.quickStatCard}>
                <View style={[styles.quickStatIcon, { backgroundColor: COLORS.successLight }]}>
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                </View>
                <Text style={styles.quickStatValue}>{orders.filter(o => o.status === 'completed').length}</Text>
                <Text style={styles.quickStatLabel}>Completed</Text>
              </View>
              <View style={styles.quickStatCard}>
                <View style={[styles.quickStatIcon, { backgroundColor: COLORS.warningLight }]}>
                  <Ionicons name="time" size={18} color={COLORS.warning} />
                </View>
                <Text style={styles.quickStatValue}>{orders.filter(o => o.status === 'ongoing' || o.status === 'queued').length}</Text>
                <Text style={styles.quickStatLabel}>Pending</Text>
              </View>
              <View style={styles.quickStatCard}>
                <View style={[styles.quickStatIcon, { backgroundColor: COLORS.infoLight }]}>
                  <Ionicons name="scale" size={18} color={COLORS.info} />
                </View>
                <Text style={styles.quickStatValue}>{totalKilos} kg</Text>
                <Text style={styles.quickStatLabel}>This Month</Text>
              </View>
            </View>
          </>
        ) : (
          <>
            {/* ─── Peak Hours Chart ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={styles.sectionDot} />
              <Text style={styles.sectionLabel}>Peak Hours Analysis</Text>
            </View>

            <View style={styles.chartCard}>
              <Text style={styles.chartTitle}>Laundry Orders by Day</Text>
              <Text style={styles.chartSubtitle}>Average number of orders per day of the week</Text>

              {/* Bar Chart */}
              <View style={styles.chartContainer}>
                {/* Y-axis labels */}
                <View style={styles.yAxis}>
                  {[maxDayCount, Math.round(maxDayCount * 0.75), Math.round(maxDayCount * 0.5), Math.round(maxDayCount * 0.25), 0].map((val, i) => (
                    <Text key={i} style={styles.yLabel}>{val}</Text>
                  ))}
                </View>

                {/* Bars */}
                <View style={styles.barsContainer}>
                  {/* Grid lines */}
                  {[0, 1, 2, 3, 4].map((_, i) => (
                    <View key={i} style={[styles.gridLine, { bottom: `${i * 25}%` }]} />
                  ))}

                  {DAY_LABELS.map((day, idx) => {
                    const count = dayCount[idx];
                    const heightPct = (count / maxDayCount) * 100;
                    const isPeak = idx === peakDayIdx;
                    return (
                      <View key={day} style={styles.barCol}>
                        <View style={styles.barWrapper}>
                          <View
                            style={[
                              styles.bar,
                              {
                                height: `${Math.max(heightPct, 3)}%`,
                                backgroundColor: isPeak ? COLORS.accent : count > 0 ? COLORS.success : COLORS.border,
                              },
                            ]}
                          >
                            {count > 0 && (
                              <Text style={[styles.barValue, isPeak && { color: COLORS.goldDark }]}>{count}</Text>
                            )}
                          </View>
                        </View>
                        <Text style={[styles.barLabel, isPeak && styles.barLabelPeak]}>{day[0]}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Peak Info Cards */}
              <View style={styles.peakInfoRow}>
                <LinearGradient
                  colors={[COLORS.gradientStart, COLORS.gradientEnd]}
                  style={styles.peakInfoCard}
                >
                  <View style={styles.peakInfoLeft}>
                    <Text style={styles.peakInfoSmall}>Most Popular</Text>
                    <Text style={styles.peakInfoSmall}>Day</Text>
                  </View>
                  <View style={styles.peakInfoRight}>
                    <Text style={styles.peakInfoLabel}>Most Popular Day</Text>
                    <Text style={styles.peakInfoValue}>{DAY_LABELS[peakDayIdx] === 'Sun' ? 'Sunday' : DAY_LABELS[peakDayIdx] === 'Mon' ? 'Monday' : DAY_LABELS[peakDayIdx] === 'Tue' ? 'Tuesday' : DAY_LABELS[peakDayIdx] === 'Wed' ? 'Wednesday' : DAY_LABELS[peakDayIdx] === 'Thu' ? 'Thursday' : DAY_LABELS[peakDayIdx] === 'Fri' ? 'Friday' : 'Saturday'}</Text>
                  </View>
                </LinearGradient>
                <LinearGradient
                  colors={[COLORS.gradientStart, COLORS.gradientEnd]}
                  style={styles.peakInfoCard}
                >
                  <View style={styles.peakInfoLeft}>
                    <Text style={styles.peakInfoSmall}>Peak</Text>
                    <Text style={styles.peakInfoSmall}>Hour</Text>
                  </View>
                  <View style={styles.peakInfoRight}>
                    <Text style={styles.peakInfoLabel}>Peak Hour</Text>
                    <Text style={styles.peakInfoValue}>{peakHour}-{peakHourEnd}</Text>
                  </View>
                </LinearGradient>
              </View>
            </View>

            {/* ─── Weekly Trend ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={[styles.sectionDot, { backgroundColor: COLORS.success }]} />
              <Text style={styles.sectionLabel}>Last 7 Days</Text>
            </View>

            <View style={styles.weeklyCard}>
              <View style={styles.weeklyBarsRow}>
                {weeklyData.map((d, idx) => {
                  const hPct = (d.orders / maxWeeklyOrders) * 100;
                  return (
                    <View key={idx} style={styles.weeklyBarCol}>
                      <View style={styles.weeklyBarTrack}>
                        <LinearGradient
                          colors={d.isToday ? [COLORS.accent, COLORS.goldDark] : [COLORS.success, '#2AA366']}
                          style={[styles.weeklyBar, { height: `${Math.max(hPct, 5)}%` }]}
                        />
                      </View>
                      <Text style={[styles.weeklyBarLabel, d.isToday && { color: COLORS.accent, fontWeight: '800' }]}>{d.label}</Text>
                      <Text style={styles.weeklyBarCount}>{d.orders}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* ─── Income Trend ─── */}
            <View style={styles.sectionLabelRow}>
              <View style={[styles.sectionDot, { backgroundColor: COLORS.warning }]} />
              <Text style={styles.sectionLabel}>Daily Income (Last 7 Days)</Text>
            </View>

            <View style={styles.incomeTrendCard}>
              {weeklyData.map((d, idx) => (
                <View key={idx} style={styles.incomeTrendRow}>
                  <Text style={[styles.incomeTrendDay, d.isToday && { color: COLORS.accent, fontWeight: '800' }]}>
                    {d.label}{d.isToday ? ' •' : ''}
                  </Text>
                  <View style={styles.incomeTrendBarTrack}>
                    <View
                      style={[
                        styles.incomeTrendBar,
                        {
                          width: `${(d.income / Math.max(...weeklyData.map(w => w.income), 1)) * 100}%`,
                          backgroundColor: d.isToday ? COLORS.accent : COLORS.info,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.incomeTrendValue}>₱{d.income.toLocaleString()}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  // ─── Header ───
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 10,
    paddingBottom: 20,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  decorCircle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(212,168,83,0.04)' },
  decorCircle1: { width: 160, height: 160, top: -50, right: -30, borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)', backgroundColor: 'transparent' },
  decorCircle2: { width: 100, height: 100, bottom: -30, left: -20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 8 },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,168,83,0.12)', paddingHorizontal: 10, paddingVertical: 3,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(212,168,83,0.2)', marginBottom: 8,
  },
  headerBadgeText: { fontSize: 8, fontWeight: '800', color: COLORS.accent, letterSpacing: 2, marginLeft: 4 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: COLORS.white, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 2, fontWeight: '500' },
  refreshBtn: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.15)', alignItems: 'center', justifyContent: 'center', marginTop: 8,
  },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  tabChip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 9,
    borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)', gap: 6,
  },
  tabChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  tabChipText: { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.6)' },
  tabChipTextActive: { color: COLORS.primary, fontWeight: '700' },
  goldAccentLine: {
    position: 'absolute', bottom: 0, left: '30%', right: '30%', height: 2,
    backgroundColor: COLORS.accent, borderRadius: 1, opacity: 0.25,
  },

  // ─── Scroll ───
  scrollView: { flex: 1 },
  scrollContent: { padding: 20 },

  // ─── Section Labels ───
  sectionLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 4 },
  sectionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent },
  sectionLabel: { fontSize: 14, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.2 },

  // ─── Today Snapshot ───
  todayRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  todayCard: { flex: 1, borderRadius: 20, overflow: 'hidden' },
  todayCardAccent: {
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2, shadowRadius: 12, elevation: 4,
  },
  todayCardGradient: { padding: 18, borderRadius: 20 },
  todayCardInner: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 18,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.08)',
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  todayIconCircle: {
    width: 40, height: 40, borderRadius: 13, backgroundColor: 'rgba(15,27,45,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  todayCardLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(15,27,45,0.6)', marginBottom: 4, letterSpacing: 0.3 },
  todayCardValue: { fontSize: 24, fontWeight: '900', color: COLORS.primary },
  todaySubLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, marginTop: 2 },

  // ─── Monthly Card ───
  monthCard: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 20, marginBottom: 20,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05,
    shadowRadius: 16, elevation: 3, borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  monthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  monthHeaderLeft: {},
  monthIncomeLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 4 },
  monthIncomeValue: { fontSize: 28, fontWeight: '900', color: COLORS.primary },
  monthBadge: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12, gap: 4,
  },
  monthBadgeText: { fontSize: 12, fontWeight: '700' },
  expensesDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  expensesTitle: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5, marginBottom: 12, textTransform: 'uppercase' },
  expenseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  expenseLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  expenseIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  expenseLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  expenseValue: { fontSize: 14, fontWeight: '700', color: COLORS.error },
  netTotalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.accentSoft, borderRadius: 14, padding: 16, marginTop: 12,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.2)',
  },
  netTotalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.goldDark },
  netTotalValue: { fontSize: 24, fontWeight: '900', color: COLORS.primary },

  // ─── Quick Stats Grid ───
  quickStatsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10,
  },
  quickStatCard: {
    width: (width - 50) / 2, backgroundColor: COLORS.white, borderRadius: 18, padding: 16,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  quickStatIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  quickStatValue: { fontSize: 20, fontWeight: '900', color: COLORS.primary, marginBottom: 2 },
  quickStatLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, letterSpacing: 0.3 },

  // ─── Peak Hours Chart ───
  chartCard: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 20, marginBottom: 20,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05,
    shadowRadius: 16, elevation: 3, borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  chartTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 4 },
  chartSubtitle: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500', marginBottom: 20 },
  chartContainer: { flexDirection: 'row', height: 180, marginBottom: 16 },
  yAxis: { width: 28, justifyContent: 'space-between', alignItems: 'flex-end', paddingRight: 6, paddingVertical: 2 },
  yLabel: { fontSize: 9, color: COLORS.textMuted, fontWeight: '600' },
  barsContainer: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', position: 'relative' },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: COLORS.border, opacity: 0.5 },
  barCol: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 150, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: 20, borderRadius: 6, minHeight: 4, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  barValue: { fontSize: 8, fontWeight: '800', color: COLORS.white, marginBottom: 2 },
  barLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted, marginTop: 6 },
  barLabelPeak: { color: COLORS.accent, fontWeight: '800' },
  peakInfoRow: { flexDirection: 'row', gap: 10 },
  peakInfoCard: {
    flex: 1, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  peakInfoLeft: {},
  peakInfoSmall: { fontSize: 9, fontWeight: '700', color: 'rgba(212,168,83,0.6)', letterSpacing: 1 },
  peakInfoRight: {},
  peakInfoLabel: { fontSize: 9, fontWeight: '700', color: COLORS.accent, letterSpacing: 0.5 },
  peakInfoValue: { fontSize: 15, fontWeight: '900', color: COLORS.white, marginTop: 2 },

  // ─── Weekly Card ───
  weeklyCard: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 20, marginBottom: 20,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05,
    shadowRadius: 16, elevation: 3, borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  weeklyBarsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 160, gap: 4 },
  weeklyBarCol: { alignItems: 'center', flex: 1 },
  weeklyBarTrack: { height: 120, width: 22, backgroundColor: COLORS.inputBg, borderRadius: 11, justifyContent: 'flex-end', overflow: 'hidden' },
  weeklyBar: { width: '100%', borderRadius: 11, minHeight: 4 },
  weeklyBarLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, marginTop: 8 },
  weeklyBarCount: { fontSize: 10, fontWeight: '800', color: COLORS.primary, marginTop: 2 },

  // ─── Income Trend ───
  incomeTrendCard: {
    backgroundColor: COLORS.white, borderRadius: 20, padding: 20, marginBottom: 10,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05,
    shadowRadius: 16, elevation: 3, borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  incomeTrendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  incomeTrendDay: { width: 36, fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  incomeTrendBarTrack: { flex: 1, height: 10, backgroundColor: COLORS.inputBg, borderRadius: 5, overflow: 'hidden' },
  incomeTrendBar: { height: '100%', borderRadius: 5, minWidth: 4 },
  incomeTrendValue: { width: 60, textAlign: 'right', fontSize: 11, fontWeight: '700', color: COLORS.primary },
});
