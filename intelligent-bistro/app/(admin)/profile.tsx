import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { useTheme, getThemeColors } from '../../contexts/ThemeContext';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  danger?: boolean;
}

function SettingItem({ icon, title, subtitle, onPress, rightElement, danger }: SettingItemProps) {
  const { theme } = useTheme();
  const colors = getThemeColors(theme);

  return (
    <TouchableOpacity
      style={[styles.settingItem, { backgroundColor: colors.surface }]}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.settingIcon, { backgroundColor: danger ? '#EF444420' : '#C8973A20' }]}>
        <Ionicons name={icon as any} size={20} color={danger ? '#EF4444' : '#C8973A'} />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, danger && styles.dangerText]}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {rightElement || (onPress && (
        <Ionicons name="chevron-forward" size={20} color="#52525B" />
      ))}
    </TouchableOpacity>
  );
}

export default function AdminProfile() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, setTheme } = useTheme();
  const colors = getThemeColors(theme);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(user?.name || 'Admin')}</Text>
            </View>
            <View style={styles.adminBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
            </View>
          </View>
          <Text style={styles.profileName}>{user?.name || 'Admin'}</Text>
          <Text style={styles.profileEmail}>{user?.email || 'admin@bistro.com'}</Text>
          <View style={styles.roleTag}>
            <Ionicons name="star" size={12} color="#C8973A" />
            <Text style={styles.roleText}>Administrator</Text>
          </View>
        </View>

        {/* Settings Section */}
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={20} color="#8B5CF6" />
              </View>
              <View>
                <Text style={styles.settingTitle}>Dark Mode</Text>
                <Text style={styles.settingSubtitle}>
                  {theme === 'dark' ? 'Currently using dark theme' : 'Currently using light theme'}
                </Text>
              </View>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{ false: '#27272A', true: '#C8973A' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface }]}>
          <SettingItem
            icon="person"
            title="Account Details"
            subtitle="Manage your profile information"
          />
          <SettingItem
            icon="lock-closed"
            title="Change Password"
            subtitle="Update your password"
          />
          <SettingItem
            icon="notifications"
            title="Notifications"
            subtitle="Manage notification preferences"
          />
        </View>

        <Text style={styles.sectionTitle}>App</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface }]}>
          <SettingItem
            icon="help-circle"
            title="Help & Support"
            subtitle="Get help with the app"
          />
          <SettingItem
            icon="document-text"
            title="Terms of Service"
            subtitle="Read our terms"
          />
          <SettingItem
            icon="shield-checkmark"
            title="Privacy Policy"
            subtitle="How we handle your data"
          />
          <SettingItem
            icon="information-circle"
            title="About"
            subtitle="Version 1.0.0"
          />
        </View>

        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface }]}>
          <SettingItem
            icon="log-out"
            title="Logout"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            danger
          />
        </View>

        <Text style={styles.footerText}>Intelligent Bistro Admin v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    color: '#FAFAFA',
    fontSize: 18,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  profileCard: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#C8973A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#09090B',
    fontSize: 24,
    fontWeight: '700',
  },
  adminBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#18181B',
  },
  profileName: {
    color: '#FAFAFA',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    color: '#71717A',
    fontSize: 13,
    marginBottom: 10,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C8973A20',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
  },
  roleText: {
    color: '#C8973A',
    fontSize: 11,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 6,
  },
  settingsGroup: {
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#27272A',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    color: '#FAFAFA',
    fontSize: 14,
    fontWeight: '500',
  },
  settingSubtitle: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  dangerText: {
    color: '#EF4444',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  footerText: {
    color: '#52525B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 16,
  },
});