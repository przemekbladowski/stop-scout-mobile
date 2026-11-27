// components/FavoritesCounter.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useStore } from '../src/store/useStore';

// Komponent subskrybuje tylko liczbę ulubionych — przerysuje się wyłącznie,
// gdy zmieni się długość listy, a nie przy każdej zmianie stanu.
export function FavoritesCounter() {
  const count = useStore((state) => state.favorites.length);

  return (
    <View style={styles.badge}>
      <Text style={styles.text}>★ {count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
