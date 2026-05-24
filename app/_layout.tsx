import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../context/AuthContext';
import { ProductsProvider } from '../context/ProductsContext';
import { useWishlistStore } from '../store/useWishlistStore';
import { useAlertsStore } from '../store/useAlertsStore';
import ToastManager from '../components/ui/ToastManager';
import SyncProducts from '../components/SyncProducts';
import { COLORS } from '../constants';
import { usePolling } from '../hooks/usePolling';
import { setupNotifications } from '../utils/notifications';

function RootLayoutInner() {
  const loadWishlist = useWishlistStore((s) => s.loadWishlist);
  const loadAlerts = useAlertsStore((s) => s.loadAlerts);

  usePolling();

  useEffect(() => {
    void setupNotifications();
    void loadWishlist();
    void loadAlerts();
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <SyncProducts />

      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="login"
          options={{ headerShown: false, presentation: 'modal' }}
        />
        <Stack.Screen
          name="signup"
          options={{ headerShown: false, presentation: 'modal' }}
        />
        <Stack.Screen
          name="(stack)/product/[id]"
          options={{
            title: 'Product Details',
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="(modals)/notifications"
          options={{
            presentation: 'modal',
            title: 'Alerts',
            headerStyle: { backgroundColor: COLORS.surface },
            headerTintColor: COLORS.textPrimary,
          }}
        />
      </Stack>

      <ToastManager />
    </View>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <RootLayoutInner />
      </ProductsProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
