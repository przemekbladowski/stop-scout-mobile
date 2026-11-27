// app/(tabs)/index.tsx
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DepartureCard from '../../components/DepartureCard';
import { container } from '../../src/di/container';
import { Stop } from '../../src/domain/entities/Stop';
import { Departure } from '../../src/domain/entities/Departure';
import { useStore } from '../../src/store/useStore';
import {
  addFavoriteOptimistic,
  removeFavoriteOptimistic,
} from '../../src/store/favoritesSync';

function formatHm(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}

export default function DeparturesScreen() {
  const [stopCount, setStopCount] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Stop[]>([]);
  const [selected, setSelected] = useState<Stop | null>(null);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const user = useStore((s) => s.user);
  const favorites = useStore((s) => s.favorites);

  useEffect(() => {
    container.stopRepo
      .count()
      .then(setStopCount)
      .catch(() => setStopCount(0));
  }, []);

  async function handleSync() {
    setSyncing(true);
    setError(null);
    try {
      const count = await container.syncStops.execute();
      setStopCount(count);
    } catch (e) {
      setError('Nie udało się pobrać przystanków: ' + (e as Error).message);
    } finally {
      setSyncing(false);
    }
  }

  async function handleSearch(text: string) {
    setQuery(text);
    if (text.trim().length < 2) {
      setResults([]);
      return;
    }
    try {
      setResults(await container.stopRepo.search(text.trim()));
    } catch {
      setResults([]);
    }
  }

  async function selectStop(stop: Stop) {
    setSelected(stop);
    setResults([]);
    setQuery(stop.name);
    setLoading(true);
    setError(null);
    try {
      setDepartures(await container.getLiveDepartures.execute(stop.id));
    } catch (e) {
      setDepartures([]);
      setError('Brak odjazdów na żywo: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleFavorite(stop: Stop) {
    const isFav = favorites.some((f) => f.stopId === stop.id);
    try {
      if (isFav) {
        await removeFavoriteOptimistic(stop.id);
      } else {
        await addFavoriteOptimistic({ stopId: stop.id, name: stop.name, note: '' });
      }
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const needsSync = stopCount === 0;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Odjazdy na żywo</Text>

      {stopCount !== null && (
        <Text style={styles.meta}>Przystanków w bazie: {stopCount}</Text>
      )}

      {needsSync ? (
        <Pressable style={styles.syncButton} onPress={handleSync} disabled={syncing}>
          <Text style={styles.syncButtonText}>
            {syncing ? 'Pobieranie…' : 'Synchronizuj przystanki ZTM'}
          </Text>
        </Pressable>
      ) : (
        <TextInput
          style={styles.input}
          placeholder="Szukaj przystanku (min. 2 znaki)"
          value={query}
          onChangeText={handleSearch}
          autoCorrect={false}
        />
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {results.length > 0 && (
        <View style={styles.results}>
          {results.slice(0, 8).map((stop) => (
            <Pressable key={stop.id} style={styles.resultRow} onPress={() => selectStop(stop)}>
              <Text style={styles.resultName}>{stop.name}</Text>
              <Text style={styles.resultZone}>{stop.zoneName}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {selected && (
        <View style={styles.selectedRow}>
          <Text style={styles.selectedName}>{selected.name}</Text>
          <Pressable onPress={() => toggleFavorite(selected)} disabled={!user}>
            <Text style={[styles.star, !user && styles.starDisabled]}>
              {favorites.some((f) => f.stopId === selected.id) ? '★' : '☆'}
            </Text>
          </Pressable>
        </View>
      )}
      {selected && !user && (
        <Text style={styles.hint}>Zaloguj się w zakładce „Konto”, aby zapisać ulubione.</Text>
      )}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} size="large" color="#1D4ED8" />
      ) : (
        <FlatList
          style={{ marginTop: 12 }}
          data={departures}
          keyExtractor={(item, idx) => `${item.rawRouteId}-${item.effectiveTimeIso()}-${idx}`}
          renderItem={({ item }) => (
            <DepartureCard
              routeId={item.route.value}
              headsign={item.headsign}
              theoreticalTime={formatHm(item.effectiveTimeIso())}
              delayInSeconds={item.delayInSeconds}
            />
          )}
          ListEmptyComponent={
            selected && !loading && !error ? (
              <Text style={styles.empty}>Brak nadchodzących odjazdów.</Text>
            ) : undefined
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  header: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  meta: { fontSize: 12, color: '#6B7280', marginTop: 4, marginBottom: 12 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  syncButton: {
    backgroundColor: '#1D4ED8',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  syncButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  results: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  resultRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultName: { fontSize: 15, color: '#1F2937', flex: 1 },
  resultZone: { fontSize: 12, color: '#9CA3AF', marginLeft: 8 },
  selectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  selectedName: { fontSize: 18, fontWeight: 'bold', color: '#111827', flex: 1 },
  star: { fontSize: 28, color: '#F59E0B' },
  starDisabled: { color: '#D1D5DB' },
  hint: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  error: { color: '#DC2626', marginTop: 12, fontSize: 13 },
  empty: { color: '#6B7280', marginTop: 24, textAlign: 'center' },
});
