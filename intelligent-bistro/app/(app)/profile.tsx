import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ScrollView as RNScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useOrdersStore } from '../../store/ordersStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { SettingsItem } from '../../components/profile/SettingsItem';
import { StatCard } from '../../components/profile/StatCard';

const PREFERENCES_KEY = 'bistro_preferences';
const ADDRESS_KEY = 'bistro_address';
const PAYMENT_KEY = 'bistro_payment';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', icon: 'phone-portrait-outline', description: 'Pay using Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Debit/Credit Card', icon: 'card-outline', description: 'Visa, Mastercard, RuPay' },
  { id: 'cod', label: 'Cash on Delivery', icon: 'cash-outline', description: 'Pay when you receive your order' },
];

const FAQ_CONTENT = `Welcome to Intelligent Bistro Help Center!

📌 ORDERING
• How do I place an order?
Simply browse the menu, add items to your cart, and tap "Place Order" to confirm.

• Can I modify my order after placing?
Once confirmed, orders start preparation immediately. Contact support for urgent changes.

🍔 FOOD & DIETARY
• Do you offer vegetarian/vegan options?
Yes! Check the menu for vegetarian tags. Contact us for specific dietary requirements.

• What if I have food allergies?
While we take precautions, please inform us of severe allergies via the Contact Us section.

🚚 DELIVERY
• How long does delivery take?
Estimated delivery is 25-35 minutes depending on location and order volume.

• Is there a minimum order amount?
No minimum order! Free delivery on orders above $500.

💳 PAYMENTS
• What payment methods are accepted?
We accept UPI, all major debit/credit cards, and Cash on Delivery.

• Is my payment information secure?
Yes, all transactions are encrypted and secure.

📞 CONTACT US
For further assistance, reach out:
• Email: support@intelligentbistro.com
• Phone: 1800-XXX-XXXX
• Hours: 9 AM - 10 PM, 7 days a week

Thank you for choosing Intelligent Bistro! 🍽️`;

export default function ProfileScreen() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const colors = getThemeColors(theme);
  const { user, logout } = useAuthStore();
  const clearCart = useCartStore((state) => state.clearCart);
  const { orders, loadOrders } = useOrdersStore();

  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(theme === 'dark');

  // Address state
  const [savedAddress, setSavedAddress] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressInput, setAddressInput] = useState('');

  // Payment state
  const [selectedPayment, setSelectedPayment] = useState('upi');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // FAQ state
  const [showFAQModal, setShowFAQModal] = useState(false);

  useEffect(() => {
    loadOrders();
    loadPreferences();
    loadSavedAddress();
    loadSavedPayment();
  }, []);

  useEffect(() => {
    setAvatar(user?.avatar);
    setEditName(user?.name || '');
    setEditPhone(user?.phone || '');
    setDarkModeEnabled(theme === 'dark');
  }, [user, theme]);

  const loadPreferences = async () => {
    try {
      const prefs = await AsyncStorage.getItem(PREFERENCES_KEY);
      if (prefs) {
        const parsed = JSON.parse(prefs);
        setNotificationsEnabled(parsed.notifications ?? true);
      }
    } catch (error) {
      console.log('Failed to load preferences');
    }
  };

  const savePreferences = async (key: string, value: boolean) => {
    try {
      const prefs = await AsyncStorage.getItem(PREFERENCES_KEY);
      const current = prefs ? JSON.parse(prefs) : {};
      current[key] = value;
      await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(current));
    } catch (error) {
      console.log('Failed to save preference');
    }
  };

  const loadSavedAddress = async () => {
    try {
      const address = await AsyncStorage.getItem(ADDRESS_KEY);
      if (address) setSavedAddress(address);
    } catch (error) {
      console.log('Failed to load address');
    }
  };

  const loadSavedPayment = async () => {
    try {
      const payment = await AsyncStorage.getItem(PAYMENT_KEY);
      if (payment) setSelectedPayment(payment);
    } catch (error) {
      console.log('Failed to load payment');
    }
  };

  const handleNotificationsToggle = (value: boolean) => {
    setNotificationsEnabled(value);
    savePreferences('notifications', value);
  };

  const handleDarkModeToggle = (value: boolean) => {
    setDarkModeEnabled(value);
    toggleTheme();
  };

  const handleAvatarPress = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Please allow access to your photo library to change your avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSaveProfile = () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    useAuthStore.setState({
      user: {
        ...user!,
        name: editName.trim(),
        phone: editPhone || undefined,
        avatar: avatar,
      },
    });

    setShowEditModal(false);
  };

  const handleSaveAddress = async () => {
    if (!addressInput.trim()) {
      Alert.alert('Error', 'Please enter your address');
      return;
    }

    try {
      await AsyncStorage.setItem(ADDRESS_KEY, addressInput.trim());
      setSavedAddress(addressInput.trim());
      setShowAddressModal(false);
      setAddressInput('');
      Alert.alert('Success', 'Address saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save address');
    }
  };

  const handleSelectPayment = async (paymentId: string) => {
    try {
      await AsyncStorage.setItem(PAYMENT_KEY, paymentId);
      setSelectedPayment(paymentId);
      setShowPaymentModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save payment method');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          clearCart();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
  const totalSaved = orders.reduce((sum, order) => sum + order.discount, 0);

  const getSelectedPaymentLabel = () => {
    const method = PAYMENT_METHODS.find(m => m.id === selectedPayment);
    return method?.label || 'UPI';
  };

  const styles = createStyles(colors);

  return (
    <SafeAreaView style={styles.container}>
      <RNScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Profile Header */}
        <ProfileHeader
          name={user?.name || 'Guest'}
          email={user?.email || ''}
          avatar={avatar}
          onAvatarPress={handleAvatarPress}
        />

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatCard label="Total Orders" value={totalOrders.toString()} />
          <StatCard label="Spent" value={`$${totalSpent.toFixed(2)}`} />
          <StatCard label="Saved" value={`$${totalSaved.toFixed(2)}`} />
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            <SettingsItem
              icon="person-outline"
              label="Edit Profile"
              onPress={() => setShowEditModal(true)}
            />
            <SettingsItem
              icon="location-outline"
              label="Saved Addresses"
              onPress={() => {
                setAddressInput(savedAddress);
                setShowAddressModal(true);
              }}
            />
            <SettingsItem
              icon="card-outline"
              label="Payment Methods"
              onPress={() => setShowPaymentModal(true)}
              value={getSelectedPaymentLabel()}
            />
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.menuCard}>
            <SettingsItem
              icon={theme === 'dark' ? 'moon-outline' : 'sunny-outline'}
              label={theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              isToggle
              toggleValue={darkModeEnabled}
              onToggle={handleDarkModeToggle}
              showChevron={false}
            />
            <SettingsItem
              icon="notifications-outline"
              label="Notifications"
              isToggle
              toggleValue={notificationsEnabled}
              onToggle={handleNotificationsToggle}
              showChevron={false}
            />
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.menuCard}>
            <SettingsItem
              icon="help-circle-outline"
              label="Help & FAQ"
              onPress={() => setShowFAQModal(true)}
            />
            <SettingsItem
              icon="star-outline"
              label="Rate the App"
              onPress={() => Alert.alert('Rate App', 'Thank you for your support! ⭐')}
            />
            <SettingsItem
              icon="call-outline"
              label="Contact Us"
              onPress={() => Alert.alert('Contact Us', 'Email: support@intelligentbistro.com\nPhone: 1800-XXX-XXXX')}
            />
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danger Zone</Text>
          <View style={styles.menuCard}>
            <SettingsItem
              icon="log-out-outline"
              label="Logout"
              onPress={handleLogout}
              danger
            />
          </View>
        </View>

        <Text style={styles.version}>Intelligent Bistro v1.0.0</Text>
      </RNScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowEditModal(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Edit Profile</Text>

            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.inputLabel}>Phone</Text>
            <TextInput
              style={styles.input}
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="Enter your phone number"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowEditModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Address Modal */}
      <Modal
        visible={showAddressModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddressModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowAddressModal(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Saved Address</Text>

            <Text style={styles.inputLabel}>Delivery Address</Text>
            <TextInput
              style={[styles.input, styles.addressInput]}
              value={addressInput}
              onChangeText={setAddressInput}
              placeholder="Enter your complete delivery address"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddressModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveAddress}>
                <Text style={styles.saveBtnText}>Save Address</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Payment Methods Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowPaymentModal(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Payment Methods</Text>

            {PAYMENT_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[styles.paymentOption, selectedPayment === method.id && styles.paymentOptionActive]}
                onPress={() => handleSelectPayment(method.id)}
              >
                <View style={styles.paymentLeft}>
                  <View style={styles.paymentIcon}>
                    <Ionicons name={method.icon as any} size={24} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.paymentLabel}>{method.label}</Text>
                    <Text style={styles.paymentDesc}>{method.description}</Text>
                  </View>
                </View>
                <View style={[styles.radio, selectedPayment === method.id && styles.radioActive]}>
                  {selectedPayment === method.id && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowPaymentModal(false)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* FAQ Modal */}
      <Modal
        visible={showFAQModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowFAQModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setShowFAQModal(false)} />
          <View style={[styles.modalContent, styles.faqModal]}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Help & FAQ</Text>

            <RNScrollView style={styles.faqContent} showsVerticalScrollIndicator>
              <Text style={styles.faqText}>{FAQ_CONTENT}</Text>
            </RNScrollView>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowFAQModal(false)}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (colors: ReturnType<typeof getThemeColors>) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 120,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 8,
    },
    title: {
      color: colors.text,
      fontSize: 24,
      fontWeight: '700',
    },
    statsRow: {
      flexDirection: 'row',
      marginHorizontal: 20,
      gap: 10,
      marginBottom: 24,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginHorizontal: 20,
      marginBottom: 10,
    },
    menuCard: {
      backgroundColor: colors.surface,
      marginHorizontal: 20,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
      overflow: 'hidden',
    },
    version: {
      textAlign: 'center',
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 24,
      marginBottom: 20,
    },
    // Modal styles
    modalOverlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    modalBackdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: 36,
      maxHeight: '80%',
    },
    faqModal: {
      maxHeight: '85%',
    },
    modalHandle: {
      width: 40,
      height: 4,
      backgroundColor: colors.surfaceBorder,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      color: colors.text,
      fontSize: 20,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 24,
    },
    inputLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    input: {
      backgroundColor: colors.surfaceBorder,
      borderRadius: 12,
      padding: 14,
      color: colors.text,
      fontSize: 15,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.surfaceBorder,
    },
    addressInput: {
      minHeight: 100,
      textAlignVertical: 'top',
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 8,
    },
    cancelBtn: {
      flex: 1,
      backgroundColor: colors.surfaceBorder,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelBtnText: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '600',
    },
    saveBtn: {
      flex: 1,
      backgroundColor: colors.primary,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    saveBtnText: {
      color: '#09090B',
      fontSize: 15,
      fontWeight: '700',
    },
    // Payment option styles
    paymentOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surfaceBorder,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    paymentOptionActive: {
      borderColor: colors.primary,
    },
    paymentLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    paymentIcon: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: `${colors.primary}20`,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    paymentLabel: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
      marginBottom: 2,
    },
    paymentDesc: {
      color: colors.textMuted,
      fontSize: 12,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.textMuted,
      justifyContent: 'center',
      alignItems: 'center',
    },
    radioActive: {
      borderColor: colors.primary,
    },
    radioInner: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    closeBtn: {
      backgroundColor: colors.surfaceBorder,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 10,
    },
    closeBtnText: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '600',
    },
    // FAQ styles
    faqContent: {
      maxHeight: 400,
      marginBottom: 16,
    },
    faqText: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
    },
  });