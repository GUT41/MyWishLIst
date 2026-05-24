import { Tabs, router } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAlertsStore } from '../../store/useAlertsStore';
import { useRequireAuth } from '../../lib/useRequireAuth';
import AuthHeaderButton from '../../components/auth/AuthHeaderButton';
import { COLORS } from '../../constants';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  name,
  color,
  size,
}: {
  name: IoniconsName;
  color: string;
  size: number;
}) {
  return <Ionicons name={name} color={color} size={size} />;
}

function WishlistIcon({ color, size }: { color: string; size: number }) {
  const count = useWishlistStore((state) => state.ids.length);
  return (
    <View>
      <Ionicons name="heart" color={color} size={size} />
      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </View>
      )}
    </View>
  );
}

function AlertsHeaderRight() {
  const count = useAlertsStore((state) => state.alerts.length);
  const { requireAuth } = useRequireAuth();

  return (
    <TouchableOpacity
      style={styles.bellButton}
      onPress={() =>
        requireAuth(() => router.push('/(modals)/notifications'))
      }
    >
      <Ionicons name="notifications" size={22} color={COLORS.textPrimary} />
      {count > 0 && (
        <View style={styles.bellBadge}>
          <Text style={styles.bellBadgeText}>
            {count > 9 ? '9+' : count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontWeight: 'bold', fontSize: 18 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Browse',
          headerTitle: 'Wishlist',
          headerRight: () => (
            <View style={styles.headerRight}>
              <AlertsHeaderRight />
              <AuthHeaderButton />
            </View>
          ),
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="grid" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Saved',
          headerTitle: 'My Wishlist',
          tabBarIcon: ({ color, size }) => (
            <WishlistIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerTitle: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <TabIcon name="person" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: COLORS.drop,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: COLORS.textPrimary,
    fontSize: 9,
    fontWeight: 'bold',
  },
  bellButton: {
    marginRight: 16,
    padding: 4,
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    backgroundColor: COLORS.drop,
    borderRadius: 7,
    minWidth: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  bellBadgeText: {
    color: COLORS.textPrimary,
    fontSize: 8,
    fontWeight: 'bold',
  },
});
