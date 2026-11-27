// components/leafletHtml.ts
// HTML mapy Leaflet (OpenStreetMap, bez klucza API). Komunikacja z React Native:
//  - WebView -> RN: window.ReactNativeWebView.postMessage(JSON)
//  - RN -> WebView: injectJavaScript wywołuje window.renderStops / window.showMe
export const GDANSK_CENTER = { lat: 54.352, lon: 18.6466 };

export const leafletHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; }
    .popup-btn {
      margin-top: 6px; padding: 6px 10px; background: #1D4ED8; color: #fff;
      border: none; border-radius: 6px; font-weight: bold; font-size: 13px;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map').setView([${GDANSK_CENTER.lat}, ${GDANSK_CENTER.lon}], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    var stopLayer = L.layerGroup().addTo(map);
    var meMarker = null;

    function post(obj) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(obj));
      }
    }

    function sendViewport() {
      var b = map.getBounds();
      post({
        type: 'viewport',
        south: b.getSouth(), west: b.getWest(),
        north: b.getNorth(), east: b.getEast(),
        zoom: map.getZoom()
      });
    }

    // RN wywołuje to z listą przystanków w widoku.
    window.renderStops = function (stops) {
      stopLayer.clearLayers();
      stops.forEach(function (s) {
        var marker = L.marker([s.lat, s.lon]).addTo(stopLayer);
        var html = '<b>' + s.name + '</b><br/>' +
          '<button class="popup-btn" onclick="favorite(' + s.id + ')">★ Do ulubionych</button>';
        marker.bindPopup(html);
      });
    };

    window.favorite = function (stopId) {
      post({ type: 'favorite', stopId: stopId });
    };

    // RN wywołuje to po odczycie GPS.
    window.showMe = function (lat, lon) {
      map.setView([lat, lon], 16);
      if (meMarker) { map.removeLayer(meMarker); }
      meMarker = L.circleMarker([lat, lon], {
        radius: 8, color: '#2563EB', fillColor: '#3B82F6', fillOpacity: 0.9
      }).addTo(map);
    };

    map.on('moveend', sendViewport);
    map.whenReady(function () { setTimeout(sendViewport, 300); });
  </script>
</body>
</html>`;
