// services/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCFKJghLXDQegjjDoFOgVeXGy_IQG2wzRo',
  authDomain: 'mywishlist-392cc.firebaseapp.com',
  projectId: 'mywishlist-392cc',
  storageBucket: 'mywishlist-392cc.firebasestorage.app',
  messagingSenderId: '689188534824',
  appId: '1:689188534824:web:a119715f3477a7f5d2531d',
  measurementId: 'G-W9LLR9EPLQ',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;
