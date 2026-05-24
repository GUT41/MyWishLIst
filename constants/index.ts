export const COLORS = {
  background: '#0D0D0D',
  surface: '#1A1A1A',
  border: '#2A2A2A',
  accent: '#00E5FF',
  drop: '#FF4444',
  stable: '#00C853',
  textPrimary: '#FFFFFF',
  textSecondary: '#888888',
  // Aliases used across legacy components during migration
  primary: '#00E5FF',
  secondary: '#00E5FF',
  success: '#00C853',
  danger: '#FF4444',
  warning: '#FFB300',
};

export const STORAGE_KEYS = {
  WISHLIST_IDS: '@wishlist_ids',
  ALERTS: '@wishlist_alerts',
  BUFFERS: '@price_buffers',
  PRODUCTS: '@wishlist_products',
};

export const BUFFER_SIZE = 30;
export const POLL_INTERVAL_MS = 30000;

export const COLLECTIONS = {
  PRODUCTS: 'products',
  USERS: 'users',
};

export const PRODUCTS_PER_PAGE = 12;

/** @deprecated Legacy percent-based algorithm */
export const PRICE_DROP_THRESHOLD_PERCENT = 10;
export const MAX_PRICE_HISTORY_RECORDS = 30;
