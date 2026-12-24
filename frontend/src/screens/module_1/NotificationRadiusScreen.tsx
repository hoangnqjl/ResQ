import { useEffect, useMemo, useState } from "react";
import * as Location from "expo-location";
import RealMapView, { Marker, Circle } from "../../components/RealMapView";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import { getGlobalDropAlertSettings, getNotificationPreferences, saveNotificationSettings } from "../../services/communityApi";

type Props = {
  userId: string;
  initialRadius?: 1 | 2 | 3;
  initialFreeAlerts?: boolean;
  initialQuietHours?: boolean;
  address?: string | null;
  onBack: () => void;
};

export default function NotificationRadiusScreen({
  userId,
  initialRadius = 3,
  initialFreeAlerts = true,
  initialQuietHours = false,
  address,
  onBack,
}: Props) {
  const [radius, setRadius] = useState<1 | 2 | 3>(initialRadius);
  const [freeAlerts, setFreeAlerts] = useState(initialFreeAlerts);
  const [quietHours, setQuietHours] = useState(initialQuietHours);
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [displayAddress, setDisplayAddress] = useState(address ?? "");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [preferences, alerts] = await Promise.all([
        getNotificationPreferences(userId),
        getGlobalDropAlertSettings(userId),
      ]);
      const storedRadius = Number(preferences.notification_radius_km);
      setRadius(storedRadius === 1 || storedRadius === 2 || storedRadius === 3 ? storedRadius : 3);
      setFreeAlerts(alerts.freeAlerts);
      setQuietHours(alerts.quietHours);
      setCoordinates(
        typeof alerts.latitude === "number" && typeof alerts.longitude === "number"
          ? { latitude: alerts.latitude, longitude: alerts.longitude }
          : null,
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load notification preferences.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, [userId]);

  const mapRegion = useMemo(() => ({
    latitude: coordinates?.latitude ?? 15.9748,
    longitude: coordinates?.longitude ?? 108.25,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  }), [coordinates]);

  const locateUser = async () => {
    setLocating(true);
    setLocationError("");
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        throw new Error("Location permission is required to set the alert radius.");
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setCoordinates(point);
      setSavedSuccess(false);
      const [place] = await Location.reverseGeocodeAsync(point);
      if (place) {
        const parts = [place.name, place.street, place.district, place.city, place.region]
          .filter((part, index, values): part is string => Boolean(part) && values.indexOf(part) === index);
        if (parts.length) setDisplayAddress(parts.join(", "));
      }
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : "Could not read the phone's location.");
    } finally {
      setLocating(false);
    }
  };

  const handleSave = async () => {
    if (saving || loading || loadError) return;
    setSaving(true);
    setSaveError("");
    try {
      await saveNotificationSettings(userId, {
        radius,
        freeAlerts,
        quietHours,
        latitude: coordinates?.latitude ?? null,
        longitude: coordinates?.longitude ?? null,
      });
      setSavedSuccess(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save notification preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={s.root}>
      {/* Top Header - Seamless without bottom border */}
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.roundButton} hitSlop={8}>
          <Text style={s.backIcon}>‹</Text>
        </Pressable>
        <Text style={s.headerTitle}>Notification Radius</Text>
        <Pressable style={s.roundButton} hitSlop={8}>
          <Text style={s.moreIcon}>···</Text>
        </Pressable>
      </View>

      <View style={s.container}>
        <ScrollView
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Unified Card: Map + Slider (Exact as Mockup) */}
          <View style={s.unifiedCard}>
            {/* Map Area */}
            <View style={s.mapBackground}>
              <RealMapView
                key={`${mapRegion.latitude},${mapRegion.longitude}`}
                style={StyleSheet.absoluteFill}
                initialRegion={mapRegion}
                showsCompass={false}
              >
                {coordinates ? (
                  <>
                    <Marker coordinate={coordinates}>
                      <View style={{ alignItems: "center" }}>
                        <Ionicons name="location" size={32} color={colors.deepGreen} />
                        <View style={s.pinBaseDot} />
                      </View>
                    </Marker>
                    <Circle
                      center={coordinates}
                      radius={radius * 1000}
                      fillColor="rgba(24, 69, 59, 0.16)"
                      strokeColor="#18453B"
                      strokeWidth={2}
                    />
                  </>
                ) : null}
              </RealMapView>

              <View style={s.addressPill} pointerEvents="none">
                <Ionicons name="location-outline" size={13} color={colors.ink} />
                <Text style={s.addressPillText}>{displayAddress || "Set current location"}</Text>
              </View>
              <Pressable
                style={s.locateButton}
                onPress={() => void locateUser()}
                disabled={locating}
                accessibilityLabel="Use phone's current location"
              >
                {locating ? <ActivityIndicator size="small" color={colors.primary} /> : <Ionicons name="locate-outline" size={19} color={colors.ink} />}
              </Pressable>
            </View>
            {!!locationError && <Text style={s.errorText}>{locationError}</Text>}

            {/* Slider Section inside same Card */}
            <View style={s.sliderSection}>
              <View style={s.sliderHeader}>
                <Text style={s.sliderTitle}>Radius</Text>
                <Text style={s.sliderValue}>{radius} km</Text>
              </View>

              {/* Interactive Slider Track */}
              <View style={s.trackContainer}>
                {/* Inactive background track */}
                <View style={s.trackBarBg} />
                {/* Active track bar */}
                <View
                  style={[
                    s.trackBarActive,
                    {
                      width:
                        radius === 1 ? "12%" : radius === 2 ? "50%" : "100%",
                    },
                  ]}
                />

                {/* Thumb Knob at position */}
                <View
                  style={[
                    s.thumbKnob,
                    radius === 1 && s.thumbLeft,
                    radius === 2 && s.thumbCenter,
                    radius === 3 && s.thumbRight,
                  ]}
                />

                {/* Invisible tap areas for 1, 2, 3 km */}
                <Pressable
                  onPress={() => {
                    setRadius(1);
                    setSavedSuccess(false);
                  }}
                  style={s.stepTapLeft}
                />
                <Pressable
                  onPress={() => {
                    setRadius(2);
                    setSavedSuccess(false);
                  }}
                  style={s.stepTapCenter}
                />
                <Pressable
                  onPress={() => {
                    setRadius(3);
                    setSavedSuccess(false);
                  }}
                  style={s.stepTapRight}
                />
              </View>

              {/* Step markers below track */}
              <View style={s.stepsRow}>
                <Pressable
                  onPress={() => {
                    setRadius(1);
                    setSavedSuccess(false);
                  }}
                >
                  <Text
                    style={[
                      s.stepLabel,
                      radius === 1 && s.stepLabelActive,
                    ]}
                  >
                    1 km
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setRadius(2);
                    setSavedSuccess(false);
                  }}
                >
                  <Text
                    style={[
                      s.stepLabel,
                      radius === 2 && s.stepLabelActive,
                    ]}
                  >
                    2 km
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setRadius(3);
                    setSavedSuccess(false);
                  }}
                >
                  <Text
                    style={[
                      s.stepLabel,
                      radius === 3 && s.stepLabelActive,
                    ]}
                  >
                    3 km
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Alert Options Card (2 toggle switches) */}
          <View style={s.alertsCard}>
            {/* Row 1: Free $0 alerts */}
            <Pressable
              onPress={() => {
                setFreeAlerts(!freeAlerts);
                setSavedSuccess(false);
              }}
              style={s.alertRow}
            >
              <View style={s.bulletCircle}>
                <View style={s.bulletDot} />
              </View>
              <Text style={s.alertRowLabel}>Free $0 alerts</Text>

              {/* Custom Switch */}
              <View
                style={[
                  s.switchTrack,
                  freeAlerts ? s.switchTrackOn : s.switchTrackOff,
                ]}
              >
                <View
                  style={[
                    s.switchThumb,
                    freeAlerts ? s.switchThumbOn : s.switchThumbOff,
                  ]}
                />
              </View>
            </Pressable>

            <View style={s.rowDivider} />

            {/* Row 2: Quiet hours (22:00–06:00) */}
            <Pressable
              onPress={() => {
                setQuietHours(!quietHours);
                setSavedSuccess(false);
              }}
              style={s.alertRow}
            >
              <View style={s.bulletCircle}>
                <View style={s.bulletDot} />
              </View>
              <Text style={s.alertRowLabel}>Quiet hours (22:00–06:00)</Text>

              {/* Custom Switch */}
              <View
                style={[
                  s.switchTrack,
                  quietHours ? s.switchTrackOn : s.switchTrackOff,
                ]}
              >
                <View
                  style={[
                    s.switchThumb,
                    quietHours ? s.switchThumbOn : s.switchThumbOff,
                  ]}
                />
              </View>
            </Pressable>
          </View>
        </ScrollView>

        {/* Bottom Section: Changes saved Card & Save CTA */}
        <View style={s.bottomSection}>
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
          {!!loadError && (
            <View>
              <Text style={s.errorText}>{loadError}</Text>
              <Pressable onPress={() => void loadSettings()}><Text style={s.retryText}>Try again</Text></Pressable>
            </View>
          )}
          {!!saveError && <Text style={s.errorText}>{saveError}</Text>}
          {savedSuccess && (
            <View style={s.successCard}>
              <View style={s.successCheckCircle}>
                <Ionicons name="checkmark" size={18} color="#ffffff" />
              </View>
              <View style={s.successTextCol}>
                <Text style={s.successTitle}>Changes saved</Text>
                <Text style={s.successSubtitle}>Your radius has been updated.</Text>
              </View>
            </View>
          )}

          <Pressable
            onPress={handleSave}
            disabled={saving || loading || !!loadError}
            style={[s.saveButton, (saving || loading || !!loadError) && { opacity: 0.55 }]}
          >
            <Text style={s.saveButtonText}>
              {saving ? "Saving…" : "Save"}
            </Text>
          </Pressable>

          {/* Home indicator bar */}
          <View style={s.homeIndicator} />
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
    borderColor: "#e8ede8",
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
    paddingTop: 8,
    paddingBottom: 8,
    justifyContent: "space-between",
  },
  scrollContent: {
    paddingBottom: 16,
  },
  unifiedCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e1ede4",
    overflow: "hidden",
  },
  mapBackground: {
    height: 260,
    position: "relative",
    backgroundColor: "#eaf3ea",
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
  mapLabel: {
    position: "absolute",
    fontSize: fontSizes.micro,
    fontWeight: "600",
    color: "#6b7d70",
  },
  addressPill: {
    position: "absolute",
    top: 12,
    left: 12,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addressPillText: {
    fontSize: fontSizes.badge,
    fontWeight: "700",
    color: colors.ink,
  },
  centerPinWrap: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  circle3km: {
    width: 236,
    height: 236,
    borderRadius: 118,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  circle2km: {
    width: 154,
    height: 154,
    borderRadius: 77,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  circle1km: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center",
  },
  circleActiveSolid: {
    borderWidth: 1.5,
    borderColor: "#4a8a65",
  },
  circleInactiveDashed: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#7ea98c",
  },
  circleActiveFill: {
    backgroundColor: "rgba(63, 128, 90, 0.14)",
  },
  pinBaseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.deepGreen,
    marginTop: -3,
  },
  pill1km: {
    position: "absolute",
    top: 24,
    right: 36,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: "#e1e9e2",
  },
  pill2km: {
    position: "absolute",
    top: -11,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#e1e9e2",
  },
  pill3km: {
    position: "absolute",
    bottom: -11,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#e1e9e2",
  },
  circlePillText: {
    fontSize: fontSizes.micro,
    fontWeight: "700",
    color: colors.ink,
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
    width: 44,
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },
  sliderSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    backgroundColor: "#ffffff",
  },
  sliderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sliderTitle: {
    fontSize: fontSizes.body,
    fontWeight: "600",
    color: colors.ink,
  },
  sliderValue: {
    fontSize: fontSizes.body,
    fontWeight: "600",
    color: colors.ink,
  },
  trackContainer: {
    height: 32,
    justifyContent: "center",
    position: "relative",
    marginVertical: 4,
  },
  trackBarBg: {
    height: 4,
    borderRadius: 2,
    backgroundColor: "#e2ece4",
    width: "100%",
  },
  trackBarActive: {
    position: "absolute",
    left: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.deepGreen,
  },
  thumbKnob: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d5dfd7",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbLeft: {
    left: 0,
  },
  thumbCenter: {
    left: "50%",
    marginLeft: -11,
  },
  thumbRight: {
    right: 0,
  },
  stepTapLeft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "33%",
  },
  stepTapCenter: {
    position: "absolute",
    left: "33%",
    top: 0,
    bottom: 0,
    width: "34%",
  },
  stepTapRight: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: "33%",
  },
  stepsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  stepLabel: {
    fontSize: fontSizes.caption,
    fontWeight: "600",
    color: colors.muted,
  },
  stepLabelActive: {
    color: colors.ink,
    fontWeight: "600",
  },
  alertsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e1ede4",
    marginTop: 14,
    overflow: "hidden",
  },
  alertRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bulletCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#788a7e",
    alignItems: "center",
    justifyContent: "center",
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#526256",
  },
  alertRowLabel: {
    flex: 1,
    marginLeft: 12,
    fontSize: fontSizes.bodyMedium,
    fontWeight: "700",
    color: colors.ink,
  },
  switchTrack: {
    width: 50,
    height: 28,
    borderRadius: 14,
    padding: 2,
    justifyContent: "center",
  },
  switchTrackOn: {
    backgroundColor: colors.deepGreen,
  },
  switchTrackOff: {
    backgroundColor: "#e8ede8",
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  switchThumbOn: {
    alignSelf: "flex-end",
  },
  switchThumbOff: {
    alignSelf: "flex-start",
  },
  rowDivider: {
    height: 1,
    backgroundColor: "#f0f4f1",
  },
  bottomSection: {
    width: "100%",
    paddingTop: 8,
  },
  successCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e1ede4",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  successCheckCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.deepGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  successTextCol: {
    flex: 1,
    gap: 2,
  },
  successTitle: {
    fontSize: fontSizes.bodyMedium,
    fontWeight: "600",
    color: colors.ink,
  },
  successSubtitle: {
    fontSize: fontSizes.caption,
    color: "#64756a",
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSizes.caption,
    textAlign: "center",
    marginBottom: 8,
  },
  retryText: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  saveButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.deepGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "600",
    color: "#ffffff",
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#19221c",
    alignSelf: "center",
    marginTop: 14,
  },
});
