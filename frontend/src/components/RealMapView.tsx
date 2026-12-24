import React, { Children, forwardRef, isValidElement, useEffect, useMemo, useRef } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";

export type Region = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export type MapViewProps = ViewProps & {
  initialRegion?: Region;
  region?: Region;
  showsUserLocation?: boolean;
  userLocation?: { latitude: number; longitude: number };
  showsMyLocationButton?: boolean;
  showsCompass?: boolean;
  scrollEnabled?: boolean;
  zoomEnabled?: boolean;
  children?: React.ReactNode;
};

export type MapMarkerProps = {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title?: string;
  description?: string;
  onPress?: () => void;
  children?: React.ReactNode;
};

export type MapCircleProps = {
  center: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  strokeColor?: string;
  strokeWidth?: number;
  fillColor?: string;
};

const DEFAULT_REGION: Region = {
  latitude: 16.0580,
  longitude: 108.2250,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

export const PROVIDER_DEFAULT = undefined;

export const Marker: React.FC<MapMarkerProps> = () => null;
export const Circle: React.FC<MapCircleProps> = () => null;
export const Callout: React.FC<{ children?: React.ReactNode }> = () => null;

function extractLabel(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractLabel).filter(Boolean).join(" ");
  if (isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractLabel(props?.children);
  }
  return "";
}

function collectMapItems(children: React.ReactNode) {
  const markers: Array<{ lat: number; lng: number; label: string; onPress?: () => void }> = [];
  const circles: Array<{ lat: number; lng: number; radius: number; strokeColor: string; fillColor: string }> = [];

  const walk = (nodes: React.ReactNode) => {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      if (child.type === Marker) {
        const p = child.props as MapMarkerProps;
        if (p.coordinate) {
          const text = extractLabel(p.children).trim() || p.title || "Shop";
          markers.push({
            lat: Number(p.coordinate.latitude),
            lng: Number(p.coordinate.longitude),
            label: text,
            onPress: p.onPress,
          });
        }
      } else if (child.type === Circle) {
        const p = child.props as MapCircleProps;
        if (p.center) {
          circles.push({
            lat: Number(p.center.latitude),
            lng: Number(p.center.longitude),
            radius: Number(p.radius || 500),
            strokeColor: p.strokeColor || "#176b49",
            fillColor: p.fillColor || "rgba(23,107,73,0.14)",
          });
        }
      } else {
        const props = child.props as { children?: React.ReactNode };
        if (props?.children) walk(props.children);
      }
    });
  };
  walk(children);
  return { markers, circles };
}

export const RealMapView = forwardRef<any, MapViewProps>(
  ({ style, children, initialRegion, region, showsUserLocation = false, userLocation, scrollEnabled = true, zoomEnabled = true, onLayout, ...viewProps }, ref) => {
    const mapRegion = region ?? initialRegion ?? DEFAULT_REGION;
    const { markers, circles } = useMemo(() => collectMapItems(children), [children]);
    const handlersRef = useRef<Array<(() => void) | undefined>>([]);
    handlersRef.current = markers.map((m) => m.onPress);

    const mapId = useRef(`resq-map-${Math.random().toString(36).slice(2, 8)}`).current;

    useEffect(() => {
      const onMessage = (event: MessageEvent) => {
        if (event.data?.mapId === mapId && event.data?.type === "marker-click") {
          const idx = Number(event.data.index);
          handlersRef.current[idx]?.();
        }
      };
      window.addEventListener("message", onMessage);
      return () => window.removeEventListener("message", onMessage);
    }, [mapId]);

    const zoom = useMemo(() => {
      const d = Math.max(mapRegion.longitudeDelta || 0.05, 0.005);
      return Math.max(11, Math.min(17, Math.round(Math.log2(360 / d) - 1)));
    }, [mapRegion.longitudeDelta]);

    const srcDoc = useMemo(() => {
      const safeMarkers = JSON.stringify(markers.map(({ lat, lng, label }) => ({ lat, lng, label })));
      const safeCircles = JSON.stringify(circles);
      const currentLocation = showsUserLocation && userLocation
        ? JSON.stringify([userLocation.latitude, userLocation.longitude])
        : "null";
      return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e9eee8; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .resq-pin {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      color: #193d2e;
      font-weight: 700;
      font-size: 12px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1.5px solid #176b49;
      box-shadow: 0 3px 10px rgba(23, 107, 73, 0.22);
      white-space: nowrap;
      cursor: pointer;
      transition: transform 0.12s ease;
    }
    .resq-pin:hover { transform: scale(1.06); background: #176b49; color: #ffffff; }
    .leaflet-control-attribution { font-size: 9px !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      zoomControl: false,
      dragging: ${scrollEnabled},
      scrollWheelZoom: ${zoomEnabled},
      touchZoom: ${zoomEnabled}
    }).setView([${mapRegion.latitude}, ${mapRegion.longitude}], ${zoom});

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    var currentLocation = ${currentLocation};
    if (currentLocation) {
      L.circle(currentLocation, {
        color: '#176b49',
        fillColor: '#2b9d6a',
        fillOpacity: 0.12,
        weight: 1,
        radius: 80
      }).addTo(map);
      L.circleMarker(currentLocation, {
        radius: 8,
        color: '#ffffff',
        weight: 3,
        fillColor: '#176b49',
        fillOpacity: 1
      }).addTo(map);
    }

    var circles = ${safeCircles};
    circles.forEach(function(c) {
      L.circle([c.lat, c.lng], {
        color: c.strokeColor,
        fillColor: c.fillColor,
        fillOpacity: 0.2,
        weight: 2,
        radius: c.radius
      }).addTo(map);
    });

    var markers = ${safeMarkers};
    markers.forEach(function(m, idx) {
      var icon = L.divIcon({
        className: '',
        html: '<div class="resq-pin">' + String(m.label).replace(/</g, '&lt;') + '</div>',
        iconSize: [null, null],
        iconAnchor: [34, 16]
      });
      var mk = L.marker([m.lat, m.lng], { icon: icon }).addTo(map);
      mk.on('click', function() {
        window.parent.postMessage({ mapId: '${mapId}', type: 'marker-click', index: idx }, '*');
      });
    });
  </script>
</body>
</html>`;
    }, [mapRegion.latitude, mapRegion.longitude, zoom, markers, circles, scrollEnabled, zoomEnabled, mapId, showsUserLocation, userLocation?.latitude, userLocation?.longitude]);

    return (
      <View
        {...viewProps}
        ref={ref}
        onLayout={onLayout}
        style={[StyleSheet.absoluteFill, styles.map, style]}
      >
        <iframe
          title="ResQ Map"
          srcDoc={srcDoc}
          style={{ border: 0, width: "100%", height: "100%", display: "block" }}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  map: { overflow: "hidden", backgroundColor: "#e9eee8" },
});

RealMapView.displayName = "RealMapView";
export default RealMapView;
