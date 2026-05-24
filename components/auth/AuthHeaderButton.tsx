import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants';

export default function AuthHeaderButton() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return (
      <TouchableOpacity
        style={styles.signInBtn}
        onPress={() =>
          router.push({
            pathname: '/login',
            params: { redirect: '/(tabs)' },
          })
        }
      >
        <Text style={styles.signInText}>Sign In</Text>
      </TouchableOpacity>
    );
  }

  const initial =
    user.displayName?.[0]?.toUpperCase() ??
    user.email?.[0]?.toUpperCase() ??
    '?';

  return (
    <TouchableOpacity
      style={styles.avatar}
      onPress={() => router.push('/(tabs)/profile')}
    >
      <Text style={styles.avatarText}>{initial}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  signInBtn: {
    marginRight: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  signInText: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 13,
  },
  avatar: {
    marginRight: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 14,
  },
});
