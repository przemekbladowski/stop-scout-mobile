// app/(tabs)/map.tsx — ekran "Mapa"
import React, { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView as RNWebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import { container } from '../../src/di/container';
import { GeoBoundingBox } from '../../src/domain/value-objects/GeoBoundingBox';
import { Stop } from '../../src/domain/entities/Stop';
import { useStore } from '../../src/store/useStore';
import { addFavoriteOptimistic } from '../../src/store/favoritesSync';
import { leafletHtml } from '../../components/leafletHtml';

// react-native-webview 14 nie jest w pełni otypowane pod React 19 —
// rzutujemy komponent, zachowując typowanie przekazywanych propsów.
const WebView = RNWebView as unknown as React.ComponentType<
  WebViewProps & React.RefAttributes<RNWebView>
>;

export default function MapScreen() {
  const webRef = useRef<RNWebView>(null);
  const [status, setStatus] = useState('Przesuń/powiększ mapę (markery od zoomu 15).');
  const user = useStore((s) => s.user);

  // Komunikat z WebView: aktualny widok mapy albo kliknięcie "do ulubionych".
  async function onMessage(event: WebViewMessageEvent) {
    let msg: any;
    try {
      msg = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }

    if (msg.type === 'viewport') {
      const box = new GeoBoundingBox(msg.south, msg.west, msg.north, msg.east);
      if (!box.shouldShowMarkers(msg.zoom)) {
        injectStops([]);
        setStatus('Powiększ mapę (zoom ≥ 15), aby zobaczyć przystanki.');
        return;
      }
      try {
        const stops = await container.stopRepo.findInBounds(box);
        injectStops(stops);
        setStatus(`Przystanków w widoku: ${stops.length}`);
      } catch {
        setStatus('Najpierw zsynchronizuj przystanki w zakładce „Odjazdy”.');
      }
    }

    if (msg.type === 'favorite') {
      const stop = await container.stopRepo.findById(msg.stopId);
      if (!stop) return;
      if (!user) {
        setStatus('Zaloguj się w „Koncie”, aby dodać ulubione.');
        return;
      }
      try {
        await addFavoriteOptimistic({ stopId: stop.id, name: stop.name, note: '' });
        setStatus(`Dodano do ulubionych: ${stop.name}`);
      } catch (e) {
        setStatus((e as Error).message);
      }
    }
  }

  function injectStops(stops: Stop[]) {
    const payload = JSON.stringify(
      stops.map((s) => ({ id: s.id, name: s.name, lat: s.latitude, lon: s.longitude }))
    );
    webRef.current?.injectJavaScript(`window.renderStops(${payload}); true;`);
  }

  async function locateMe() {
    setStatus('Pobieranie lokalizacji…');
    try {
      const coords = await container.locationService.getCurrentPosition();
      if (!coords) {
        setStatus('Brak zgody na lokalizację.');
        return;
      }
      webRef.current?.injectJavaScript(
        `window.showMe(${coords.latitude}, ${coords.longitude}); true;`
      );
      setStatus('Wyśrodkowano na Twojej pozycji.');
    } catch (e) {
      setStatus('Nie udało się pobrać lokalizacji: ' + (e as Error).message);
    }
  }

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webFallback}>
        <Text style={styles.webFallbackText}>
          Mapa (Leaflet w WebView) działa na telefonie w Expo Go — podgląd webowy jej nie renderuje.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html: leafletHtml }}
        onMessage={onMessage}
        style={styles.web}
      />
      <View style={styles.statusBar} pointerEvents="none">
        <Text style={styles.statusText}>{status}</Text>
      </View>
      <Pressable style={styles.fab} onPress={locateMe}>
        <Text style={styles.fabText}>◎</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  web: { flex: 1 },
  statusBar: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(17,24,39,0.85)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusText: { color: '#fff', fontSize: 13 },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
  },
  fabText: { color: '#fff', fontSize: 26, lineHeight: 28 },
  webFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#F9FAFB' },
  webFallbackText: { color: '#6B7280', textAlign: 'center', fontSize: 15 },
});
