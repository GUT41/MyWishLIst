import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAlertsStore } from '../../store/useAlertsStore';
import SignInGate from '../../components/auth/SignInGate';
import StateDebugPanel from '../../components/ui/StateDebugPanel';
import { COLORS } from '../../constants';

export default function ProfileScreen() {
  const { user, loading } = useAuth();
  const wishlistCount = useWishlistStore((s) => s.ids.length);
  const alertCount = useAlertsStore((s) => s.alerts.length);
  const clearWishlist = useWishlistStore((s) => s.clearAll);
  const clearAlerts = useAlertsStore((s) => s.clearAll);

  if (!loading && !user) {
    return (
      <SignInGate
        icon="person-outline"
        title="Sign in to your account"
        subtitle="Manage your profile and saved deals"
        redirect="/(tabs)/profile"
      />
    );
  }

  if (!user) {
    return null;
  }

  const initial =
    user.displayName?.[0]?.toUpperCase() ??
    user.email?.[0]?.toUpperCase() ??
    '?';

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Sign out and clear your local wishlist?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await clearWishlist();
          await clearAlerts();
          await signOut(auth);
          router.replace('/(tabs)');
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      <Text style={styles.name}>
        {user.displayName ?? 'DropWatch User'}
      </Text>
      <Text style={styles.email}>{user.email}</Text>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{wishlistCount}</Text>
          <Text style={styles.statLabel}>Wishlisted</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{alertCount}</Text>
          <Text style={styles.statLabel}>Alerts</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <StateDebugPanel />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.background,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    width: '100%',
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.accent,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.drop,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoutText: {
    color: COLORS.drop,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
