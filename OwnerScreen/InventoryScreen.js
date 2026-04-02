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
  TextInput,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '../firebase/config';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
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
  successLight: '#E8FAF0',
  warning: '#F5A623',
  warningLight: '#FFF5E0',
  info: '#4A90D9',
  infoLight: '#EBF3FC',
  error: '#E74C3C',
};

export default function InventoryScreen({ navigation, route }) {
  const ownerData = route?.params?.ownerData || {};
  const [items, setItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const ref = collection(db, 'shopOwners', ownerData.id || 'demo', 'inventory');
      const snapshot = await getDocs(ref);
      const list = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      setItems(list);
    } catch (error) {
      console.log('Fetch inventory error:', error);
    }
  }, [ownerData.id]);

  useEffect(() => { fetchItems(); }, [fetchItems]);
  useEffect(() => {
    const unsub = navigation.addListener('focus', () => fetchItems());
    return unsub;
  }, [navigation, fetchItems]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

  const handleAddItem = async () => {
    if (!itemName.trim()) {
      Toast.show({ type: 'error', text1: 'Missing Item Name', text2: 'Please enter an item name.' });
      return;
    }
    const qty = parseInt(itemQty) || 0;
    if (qty <= 0) {
      Toast.show({ type: 'error', text1: 'Invalid Quantity', text2: 'Please enter a valid quantity.' });
      return;
    }

    setSaving(true);
    try {
      const ref = collection(db, 'shopOwners', ownerData.id || 'demo', 'inventory');
      await addDoc(ref, {
        name: itemName.trim(),
        quantity: qty,
        createdAt: new Date().toISOString(),
      });
      setItemName('');
      setItemQty('');
      setModalVisible(false);
      Toast.show({ type: 'success', text1: 'Item Added', text2: `${itemName.trim()} has been added to inventory.` });
      fetchItems();
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Failed to Add', text2: 'Could not add item. Try again.' });
      console.log('Add item error:', error);
    }
    setSaving(false);
  };

  const updateQuantity = async (item, delta) => {
    const newQty = Math.max(0, (item.quantity || 0) + delta);
    try {
      const ref = doc(db, 'shopOwners', ownerData.id || 'demo', 'inventory', item.id);
      await updateDoc(ref, { quantity: newQty });
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: newQty } : i));
    } catch (error) {
      console.log('Update qty error:', error);
    }
  };

  const deleteItem = (item) => {
    Alert.alert('Delete Item', `Remove "${item.name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const ref = doc(db, 'shopOwners', ownerData.id || 'demo', 'inventory', item.id);
            await deleteDoc(ref);
            fetchItems();
          } catch (error) {
            console.log('Delete error:', error);
          }
        },
      },
    ]);
  };

  const totalItems = items.reduce((s, i) => s + (i.quantity || 0), 0);
  const lowStock = items.filter(i => (i.quantity || 0) <= 10).length;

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
              <Ionicons name="cube" size={10} color={COLORS.accent} />
              <Text style={styles.headerBadgeText}>STOCK MANAGEMENT</Text>
            </View>
            <Text style={styles.headerTitle}>Inventory</Text>
          </View>
          <TouchableOpacity style={styles.headerBackBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={COLORS.accentLight} />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: 'rgba(212,168,83,0.15)' }]}>
              <Ionicons name="cube-outline" size={16} color={COLORS.accent} />
            </View>
            <View>
              <Text style={styles.summaryValue}>{items.length}</Text>
              <Text style={styles.summaryLabel}>Items</Text>
            </View>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: 'rgba(52,199,123,0.15)' }]}>
              <Ionicons name="layers-outline" size={16} color={COLORS.success} />
            </View>
            <View>
              <Text style={styles.summaryValue}>{totalItems}</Text>
              <Text style={styles.summaryLabel}>Total Stock</Text>
            </View>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: 'rgba(231,76,60,0.15)' }]}>
              <Ionicons name="warning-outline" size={16} color={COLORS.error} />
            </View>
            <View>
              <Text style={styles.summaryValue}>{lowStock}</Text>
              <Text style={styles.summaryLabel}>Low Stock</Text>
            </View>
          </View>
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
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cube-outline" size={40} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>No items yet</Text>
            <Text style={styles.emptySubtitle}>Add items to track your inventory</Text>
          </View>
        ) : (
          <View style={styles.itemList}>
            {items.map((item, idx) => {
              const isLow = (item.quantity || 0) <= 10;
              return (
                <TouchableOpacity
                  key={item.id || idx}
                  style={styles.itemCard}
                  onLongPress={() => deleteItem(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.itemLeft}>
                    <View style={[styles.itemIcon, { backgroundColor: isLow ? '#FFF0EE' : COLORS.accentSoft }]}>
                      <Ionicons name="cube" size={18} color={isLow ? COLORS.error : COLORS.goldDark} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <View style={styles.stockRow}>
                        <Text style={[styles.stockText, isLow && { color: COLORS.error }]}>
                          In stock: {item.quantity || 0}pcs
                        </Text>
                        {isLow && (
                          <View style={styles.lowBadge}>
                            <Text style={styles.lowBadgeText}>LOW</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                  <View style={styles.itemActions}>
                    <TouchableOpacity
                      style={[styles.qtyBtn, styles.qtyBtnPlus]}
                      onPress={() => updateQuantity(item, 1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="add" size={18} color={COLORS.white} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.qtyBtn, styles.qtyBtnMinus]}
                      onPress={() => updateQuantity(item, -1)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="remove" size={18} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addMainButton}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[COLORS.accent, COLORS.goldDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.addMainButtonGrad}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={styles.addMainButtonText}>Add Items to Inventory</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ─── Add Item Modal ─── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            <LinearGradient
              colors={[COLORS.gradientStart, COLORS.gradientEnd]}
              style={styles.modalHeader}
            >
              <View style={styles.modalHeaderIcon}>
                <Ionicons name="cube" size={22} color={COLORS.accent} />
              </View>
              <Text style={styles.modalTitle}>Add to Inventory</Text>
              <Text style={styles.modalSubtitle}>Enter item details below</Text>
            </LinearGradient>

            <View style={styles.modalBody}>
              {/* Item Name */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Item Name</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="pricetag-outline" size={18} color={COLORS.textMuted} style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. Fabric Conditioner"
                    placeholderTextColor={COLORS.textMuted}
                    value={itemName}
                    onChangeText={setItemName}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Quantity */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Quantity of Item</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="layers-outline" size={18} color={COLORS.textMuted} style={{ marginRight: 10 }} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="e.g. 200"
                    placeholderTextColor={COLORS.textMuted}
                    value={itemQty}
                    onChangeText={setItemQty}
                    keyboardType="numeric"
                  />
                  <Text style={styles.inputSuffix}>pcs</Text>
                </View>
              </View>

              {/* Add Button */}
              <TouchableOpacity
                style={[styles.modalAddBtn, saving && { opacity: 0.6 }]}
                onPress={handleAddItem}
                activeOpacity={0.85}
                disabled={saving}
              >
                <LinearGradient
                  colors={[COLORS.accent, COLORS.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalAddBtnGrad}
                >
                  <Ionicons name="add-circle" size={20} color={COLORS.primary} style={{ marginRight: 8 }} />
                  <Text style={styles.modalAddBtnText}>{saving ? 'Adding...' : 'Add to Inventory'}</Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Cancel */}
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => { setModalVisible(false); setItemName(''); setItemQty(''); }}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  headerTitle: { fontSize: 30, fontWeight: '900', color: COLORS.white, letterSpacing: -0.5, fontStyle: 'italic' },
  headerBackBtn: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(212,168,83,0.1)',
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.15)', alignItems: 'center', justifyContent: 'center', marginTop: 8,
  },

  // ─── Summary ───
  summaryRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  summaryCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', gap: 8,
  },
  summaryIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  summaryValue: { fontSize: 14, fontWeight: '800', color: COLORS.white },
  summaryLabel: { fontSize: 9, fontWeight: '600', color: 'rgba(255,255,255,0.4)', marginTop: 1 },
  goldAccentLine: {
    position: 'absolute', bottom: 0, left: '30%', right: '30%', height: 2,
    backgroundColor: COLORS.accent, borderRadius: 1, opacity: 0.25,
  },

  // ─── Scroll ───
  scrollView: { flex: 1 },
  scrollContent: { padding: 20 },

  // ─── Empty ───
  emptyState: { alignItems: 'center', paddingVertical: 50 },
  emptyIconCircle: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 1, borderColor: COLORS.border,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  emptySubtitle: { fontSize: 13, color: COLORS.textMuted },

  // ─── Item List ───
  itemList: { gap: 10, marginBottom: 20 },
  itemCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: COLORS.white, borderRadius: 18, padding: 16,
    shadowColor: '#0F1B2D', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04, shadowRadius: 12, elevation: 2,
    borderWidth: 1, borderColor: 'rgba(212,168,83,0.06)',
  },
  itemLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  itemName: { fontSize: 15, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stockText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  lowBadge: { backgroundColor: '#FFF0EE', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  lowBadgeText: { fontSize: 8, fontWeight: '800', color: COLORS.error, letterSpacing: 0.5 },
  itemActions: { flexDirection: 'row', gap: 8 },
  qtyBtn: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  qtyBtnPlus: { backgroundColor: COLORS.primary },
  qtyBtnMinus: { backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border },

  // ─── Add Main Button ───
  addMainButton: {
    borderRadius: 16, overflow: 'hidden',
    shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 10, elevation: 4,
  },
  addMainButtonGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 16,
  },
  addMainButtonText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },

  // ─── Modal ───
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,27,45,0.6)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden',
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginTop: 12, marginBottom: 10 },
  modalHeader: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20 },
  modalHeaderIcon: {
    width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(212,168,83,0.15)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  modalSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: '500', marginTop: 4 },
  modalBody: { padding: 24 },

  // ─── Inputs ───
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 8, letterSpacing: 0.3, textTransform: 'uppercase' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, borderWidth: 1, borderColor: COLORS.border,
  },
  textInput: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.primary },
  inputSuffix: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted, marginLeft: 8 },

  // ─── Modal Buttons ───
  modalAddBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  modalAddBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 14,
  },
  modalAddBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  modalCancelBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
  modalCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
});
