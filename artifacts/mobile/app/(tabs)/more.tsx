import React from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useColors } from '@/hooks/useColors';

interface MenuItem {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  subtitle: string;
  route: string;
  color: string;
}

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, logout } = useAuth();
  const isWeb = Platform.OS === 'web';

  const menuItems: MenuItem[] = [
    { icon: 'check-circle', label: 'Completed Crops', subtitle: 'View harvested crop records', route: '/completed-crops', color: '#3B82F6' },
    { icon: 'package', label: 'Inventory', subtitle: 'Manage stock and supplies', route: '/inventory', color: '#8B5CF6' },
    { icon: 'dollar-sign', label: 'Expenses', subtitle: 'Track farm expenditures', route: '/expenses', color: '#EF4444' },
  ];

  async function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive', onPress: async () => {
          await logout();
        },
      },
    ]);
  }

  const topPad = isWeb ? 67 : insets.top;
  const initials = (user?.name ?? 'F').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: isWeb ? 34 : insets.bottom + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.text }]}>More</Text>

      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary + '25' }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: colors.text }]}>{user?.name ?? 'Farmer'}</Text>
          <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
          <View style={[styles.farmTag, { backgroundColor: colors.primary + '20' }]}>
            <Feather name="home" size={11} color={colors.primary} />
            <Text style={[styles.farmTagText, { color: colors.primary }]}>{user?.farmName ?? 'My Farm'}</Text>
          </View>
        </View>
      </View>

      {/* Navigation Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MANAGEMENT</Text>
        <View style={[styles.menuGroup, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                <Feather name={item.icon} size={18} color={item.color} />
              </View>
              <View style={styles.menuText}>
                <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.menuSub, { color: colors.textSecondary }]}>{item.subtitle}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>APP</Text>
        <View style={[styles.menuGroup, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
          <View style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primary + '20' }]}>
              <Feather name="feather" size={18} color={colors.primary} />
            </View>
            <View style={styles.menuText}>
              <Text style={[styles.menuLabel, { color: colors.text }]}>FarmTrack</Text>
              <Text style={[styles.menuSub, { color: colors.textSecondary }]}>Version 1.0.0</Text>
            </View>
          </View>
          <View style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: colors.info + '20' }]}>
              <Feather name="shield" size={18} color={colors.info ?? '#3B82F6'} />
            </View>
            <View style={styles.menuText}>
              <Text style={[styles.menuLabel, { color: colors.text }]}>Data Storage</Text>
              <Text style={[styles.menuSub, { color: colors.textSecondary }]}>Stored locally on device</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: colors.destructive + '15', borderColor: colors.destructive + '30', borderRadius: colors.radius }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Feather name="log-out" size={18} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, gap: 20 },
  pageTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  profileCard: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '700' },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 17, fontWeight: '700' },
  profileEmail: { fontSize: 13 },
  farmTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, alignSelf: 'flex-start', marginTop: 2 },
  farmTagText: { fontSize: 11, fontWeight: '600' },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 1, marginLeft: 4 },
  menuGroup: { overflow: 'hidden', borderWidth: 1 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuText: { flex: 1, gap: 2 },
  menuLabel: { fontSize: 15, fontWeight: '600' },
  menuSub: { fontSize: 12 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16, borderWidth: 1, marginTop: 4 },
  logoutText: { fontSize: 16, fontWeight: '700' },
});
