import { useEffect, useMemo, useState } from "react";
import * as Location from "expo-location";
import RealMapView, { Marker } from "../../components/RealMapView";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import { requestJson } from "../../api";

type Store = {
  id: string;
  name: string;
  address: string;
  latitude: number | string | null;
  longitude: number | string | null;
  safety_certificate_url?: string | null;
};

type Props = {
  userId: string;
  onBack: () => void;
};

const mapDelta = 0.008;

export default function StoreLocationScreen({ userId, onBack }: Props) {
  const [store, setStore] = useState<Store | null>(null);
  const [address, setAddress] = useState("");
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [locating, setLocating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const loadStore = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await requestJson<{ items: Store[] }>(
        `/api/shops?ownerId=${encodeURIComponent(userId)}`,
      );
      const savedStore = result.items[0];
      if (!savedStore) throw new Error("No store profile was found for this account.");
      setStore(savedStore);
      setAddress(savedStore.address);
      setCoordinates(
        savedStore.latitude != null && savedStore.longitude != null
          ? { latitude: Number(savedStore.latitude), longitude: Number(savedStore.longitude) }
          : null,
      );
      setConfirmed(savedStore.latitude != null && savedStore.longitude != null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load store location.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStore();
  }, [userId]);

  const mapRegion = useMemo(() => ({
    latitude: coordinates?.latitude ?? 15.9748,
    longitude: coordinates?.longitude ?? 108.25,
    latitudeDelta: mapDelta,
    longitudeDelta: mapDelta,
  }), [coordinates]);

  const locateStore = async () => {
    setLocating(true);
    setLocationError("");
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        throw new Error("Location permission is required to use this phone's current position.");
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setCoordinates(point);
      setConfirmed(false);
      const [place] = await Location.reverseGeocodeAsync(point);
      if (place) {
        const parts = [place.name, place.street, place.district, place.city, place.region]
          .filter((part, index, values): part is string => Boolean(part) && values.indexOf(part) === index);
        if (parts.length) setAddress(parts.join(", "));
      }
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : "Could not read the phone's location.");
    } finally {
      setLocating(false);
    }
  };

  const handleConfirm = async () => {
    if (confirming || !store || !coordinates || !address.trim()) return;
    setConfirming(true);
    setLocationError("");
    try {
      await requestJson(`/api/shops/${encodeURIComponent(store.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: store.name,
          address: address.trim(),
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
        }),
      });
      setStore({ ...store, address: address.trim(), ...coordinates });
      setConfirmed(true);
      Alert.alert("Location saved", "The store address and coordinates were saved to your account.");
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : "Could not save this store location.");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <View style={s.root}>
      {/* Top Header - Seamless without bottom border */}
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.roundButton} hitSlop={8}>
          <Text style={s.backIcon}>‹</Text>
        </Pressable>
        <Text style={s.headerTitle}>Store Location</Text>
        <Pressable style={s.roundButton} hitSlop={8}>
          <Text style={s.moreIcon}>···</Text>
        </Pressable>
      </View>

      <View style={s.container}>
        <ScrollView
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
          {!!loadError && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{loadError}</Text>
              <Pressable onPress={() => void loadStore()}><Text style={s.retryText}>Try again</Text></Pressable>
            </View>
          )}
          {!loading && !loadError && store ? <>
          <View style={s.mapCard}>
            <RealMapView
              key={`${mapRegion.latitude},${mapRegion.longitude}`}
              style={StyleSheet.absoluteFill}
              initialRegion={mapRegion}
              showsCompass={false}
            >
              {coordinates ? <Marker coordinate={coordinates} title={store.name} description={address}>
                <View style={{ alignItems: "center" }}>
                  <View style={s.calloutBubble}>
                    <Text style={s.calloutText}>{store.name}</Text>
                  </View>
                  <View style={s.radiusCircle}>
                    <Ionicons name="location" size={34} color={colors.deepGreen} />
                    <View style={s.pinBaseDot} />
                  </View>
                </View>
              </Marker> : null}
            </RealMapView>

            {/* 100m Map Scale */}
            <View style={s.scaleContainer} pointerEvents="none">
              <Text style={s.scaleText}>100 m</Text>
              <View style={s.scaleBracket} />
            </View>

            {/* Locate Me Button */}
            <Pressable
              style={s.locateButton}
              disabled={locating}
              onPress={() => void locateStore()}
              accessibilityLabel="Use phone's current location"
            >
              {locating ? <ActivityIndicator size="small" color={colors.primary} /> : <Ionicons name="locate-outline" size={19} color={colors.ink} />}
            </Pressable>
          </View>

          {/* Address Bar Card */}
          <View style={s.addressCard}>
            <Ionicons name="location-outline" size={18} color={colors.primary} />
            <TextInput value={address} onChangeText={(value) => { setAddress(value); setConfirmed(false); }} placeholder="Store address" style={s.addressText} />
          </View>
          {!!locationError && <Text style={s.errorText}>{locationError}</Text>}

          {/* Trusted Seller badge Card */}
          <View style={s.badgeCard}>
            <View style={s.badgeCardHeader}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={colors.ink}
              />
              <Text style={s.badgeCardTitle}>Trusted Seller badge</Text>
            </View>

            {/* Checklist item 1: Certificate uploaded */}
            <View style={s.statusRow}>
              <View style={store.safety_certificate_url ? s.checkedCircle : s.pendingCircle}>
                <Ionicons name={store.safety_certificate_url ? "checkmark" : "time-outline"} size={13} color={store.safety_certificate_url ? "#ffffff" : "#d97706"} />
              </View>
              <Text style={store.safety_certificate_url ? s.statusTextDark : s.statusTextOrange}>
                {store.safety_certificate_url ? "Certificate uploaded" : "Certificate not uploaded"}
              </Text>
            </View>

            {/* Checklist item 2: Location confirmed */}
            <View style={s.statusRow}>
              <View style={coordinates && confirmed ? s.checkedCircle : s.pendingCircle}>
                <Ionicons name={coordinates && confirmed ? "checkmark" : "time-outline"} size={13} color={coordinates && confirmed ? "#ffffff" : "#d97706"} />
              </View>
              <Text style={coordinates && confirmed ? s.statusTextDark : s.statusTextOrange}>
                {coordinates && confirmed ? "Location confirmed" : "Location not confirmed"}
              </Text>
            </View>

            {/* Checklist item 3: Review in progress */}
            <View style={s.statusRow}>
              <View style={s.pendingCircle}>
                <Ionicons name="time-outline" size={14} color="#d97706" />
              </View>
              <Text style={s.statusTextOrange}>Review in progress</Text>
            </View>
          </View>
          </> : null}
        </ScrollView>

        {/* Bottom Section: Confirm CTA */}
        <View style={s.bottomSection}>
          <Pressable
            onPress={handleConfirm}
            disabled={confirming || loading || !store || !coordinates || !address.trim()}
            style={[s.confirmButton, (confirming || loading || !store || !coordinates || !address.trim()) && { opacity: 0.55 }]}
          >
            <Text style={s.confirmButtonText}>
              {confirming ? "Saving…" : "Save location"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 0,
  },
  roundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  backIcon: {
    fontSize: fontSizes.header,
    color: colors.ink,
    marginTop: -2,
  },
  headerTitle: {
    fontSize: fontSizes.subtitle,
    fontWeight: "600",
    color: colors.ink,
  },
  moreIcon: {
    fontSize: fontSizes.title,
    color: colors.ink,
    fontWeight: "700",
    marginTop: -4,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
    justifyContent: "space-between",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  mapCard: {
    height: 270,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e1ede4",
    backgroundColor: "#ebf3ec",
  },
  mapBackground: {
    flex: 1,
    position: "relative",
    backgroundColor: "#ebf3ec",
  },
  streetH: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: "#ffffff",
  },
  streetV: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 12,
    backgroundColor: "#ffffff",
  },
  streetLabel: {
    position: "absolute",
    fontSize: fontSizes.micro,
    color: "#6b7d70",
    fontWeight: "600",
    lineHeight: 13,
  },
  centerBuilding: {
    position: "absolute",
    top: 85,
    left: 145,
    width: 44,
    height: 26,
    backgroundColor: "#b2c5b7",
    borderRadius: 3,
  },
  pinContainer: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  calloutBubble: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    marginBottom: 6,
  },
  calloutText: {
    fontSize: fontSizes.caption,
    fontWeight: "700",
    color: colors.ink,
  },
  radiusCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#3f805a",
    backgroundColor: "rgba(63, 128, 90, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  pinBaseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.deepGreen,
    marginTop: -3,
  },
  scaleContainer: {
    position: "absolute",
    bottom: 12,
    left: 14,
    alignItems: "flex-start",
  },
  scaleText: {
    fontSize: fontSizes.micro,
    fontWeight: "600",
    color: colors.ink,
    marginBottom: 2,
  },
  scaleBracket: {
    width: 46,
    height: 4,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.ink,
  },
  locateButton: {
    position: "absolute",
    bottom: 12,
    right: 14,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eaf3ea",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 14,
  },
  addressText: {
    flex: 1,
    fontSize: fontSizes.bodySmall,
    fontWeight: "600",
    color: colors.ink,
    marginHorizontal: 10,
    paddingVertical: 0,
  },
  errorBox: { alignItems: "center", paddingVertical: 20, gap: 8 },
  errorText: { color: colors.danger, fontSize: fontSizes.caption, textAlign: "center" },
  retryText: { color: colors.primary, fontSize: fontSizes.caption, fontWeight: "700" },
  badgeCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    padding: 16,
    marginTop: 14,
    gap: 14,
  },
  badgeCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  badgeCardTitle: {
    fontSize: fontSizes.body,
    fontWeight: "600",
    color: colors.ink,
    marginLeft: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  checkedCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.deepGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  pendingCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#fff4ea",
    alignItems: "center",
    justifyContent: "center",
  },
  statusTextDark: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "600",
    color: colors.ink,
  },
  statusTextOrange: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "600",
    color: "#d97706",
  },
  bottomSection: {
    width: "100%",
  },
  confirmButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "600",
    color: "#ffffff",
  },
});
