// app/(tabs)/two.tsx — ekran "Konto"
import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { container } from '../../src/di/container';
import { useStore } from '../../src/store/useStore';
import { FavoritesCounter } from '../../components/FavoritesCounter';
import {
  hydrateFavorites,
  removeFavoriteOptimistic,
  updateNoteOptimistic,
} from '../../src/store/favoritesSync';

export default function AccountScreen() {
  const user = useStore((s) => s.user);
  if (user) return <LoggedIn />;
  return <AuthForm />;
}

function AuthForm() {
  const login = useStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(mode: 'login' | 'register') {
    setBusy(true);
    setError(null);
    try {
      const user =
        mode === 'register'
          ? await container.registerUser.execute(email, password)
          : await container.loginUser.execute(email, password);
      login({ id: user.id, email: user.email });
      await hydrateFavorites(user.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Konto</Text>
      <Text style={styles.subtitle}>Zaloguj się, aby zapisywać ulubione przystanki.</Text>

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        autoCapitalize="none"
        keyboardType="email-address"
        autoCorrect={false}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Hasło (min. 6 znaków)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.button, busy && styles.buttonDisabled]}
        onPress={() => run('login')}
        disabled={busy}>
        <Text style={styles.buttonText}>{busy ? 'Proszę czekać…' : 'Zaloguj'}</Text>
      </Pressable>
      <Pressable
        style={[styles.buttonOutline, busy && styles.buttonDisabled]}
        onPress={() => run('register')}
        disabled={busy}>
        <Text style={styles.buttonOutlineText}>Zarejestruj</Text>
      </Pressable>
    </View>
  );
}

function LoggedIn() {
  const user = useStore((s) => s.user)!;
  const favorites = useStore((s) => s.favorites);
  const logout = useStore((s) => s.logout);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Cześć!</Text>
      <Text style={styles.subtitle}>{user.email}</Text>

      <View style={{ marginVertical: 12 }}>
        <FavoritesCounter />
      </View>

      <Text style={styles.sectionTitle}>Ulubione przystanki</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.stopId)}
        ListEmptyComponent={<Text style={styles.empty}>Brak ulubionych. Dodaj je w zakładce „Odjazdy”.</Text>}
        renderItem={({ item }) => (
          <View style={styles.favRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.favName}>{item.name}</Text>
              <TextInput
                style={styles.noteInput}
                placeholder="Notatka (np. „do pracy”)"
                defaultValue={item.note}
                onEndEditing={(e) => updateNoteOptimistic(item.stopId, e.nativeEvent.text)}
              />
            </View>
            <Pressable onPress={() => removeFavoriteOptimistic(item.stopId)}>
              <Text style={styles.remove}>Usuń</Text>
            </Pressable>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />

      <Pressable style={styles.buttonOutline} onPress={logout}>
        <Text style={styles.buttonOutlineText}>Wyloguj</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  header: { fontSize: 22, fontWeight: 'bold', color: '#1F2937' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginTop: 8, marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#1D4ED8',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  buttonOutline: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#1D4ED8',
  },
  buttonOutlineText: { color: '#1D4ED8', fontWeight: 'bold', fontSize: 16 },
  buttonDisabled: { opacity: 0.6 },
  error: { color: '#DC2626', marginBottom: 12, fontSize: 13 },
  empty: { color: '#6B7280', marginTop: 12 },
  favRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  favName: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  noteInput: { fontSize: 13, color: '#374151', marginTop: 4, paddingVertical: 2 },
  remove: { color: '#DC2626', fontWeight: 'bold', marginLeft: 12 },
});
