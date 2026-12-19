import { useState, useEffect } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import type { FoodSafetyDetail, SpotReservationResult } from "../../services/foodSafetyReservationApi";

type Props = {
  food?: FoodSafetyDetail;
  reservation: SpotReservationResult | null;
  onBack: () => void;
  onNavigate: (route: string) => void;
};

export default function ReservationTimeScreen({ food, reservation, onBack, onNavigate }: Props) {
  const [seconds, setSeconds] = useState(0);
  const [extended, setExtended] = useState(false);

  useEffect(() => {
    const deadline = reservation ? new Date(reservation.holdExpiresAt).getTime() : 0;
    const update = () => setSeconds(Math.max(0, Math.floor((deadline - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [reservation?.holdExpiresAt]);

  const formatTime = () => {
    const m = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const handleExtend = () => {
    if (extended) return;
    setExtended(true);
    setSeconds((current) => current + 10 * 60);
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Reservation Time</Text>
        <Pressable
          onPress={() => Alert.alert("Reservation Timer", "Your spot is locked while the timer is active.")}
          style={s.circleBtn}
          hitSlop={8}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.timerCard}>
          <Text style={s.timerLabel}>Your meal is held for</Text>
          <Text style={s.timerBig}>{formatTime()}</Text>
          <Text style={s.timerSub}>minutes : seconds</Text>

          <View style={s.itemInfo}>
            <Text style={s.foodText}>
              {food?.name ?? "Meal"} × {reservation?.quantity ?? 1}
            </Text>
            <Text style={s.shopText}>
              {food?.shop_name ?? "Store"} · Pickup code: {reservation?.pickupCode ?? "—"}
            </Text>
          </View>

          <Pressable
            style={[s.extendBtn, extended && s.extendBtnDisabled]}
            onPress={handleExtend}
            disabled={extended}
          >
            <Ionicons name="time-outline" size={17} color={colors.primary} />
            <Text style={s.extendBtnText}>
              {extended ? "Extended +10 min" : "Extend 10 minutes"}
            </Text>
          </Pressable>
          <Text style={s.extensionLimit}>Maximum 1 extension allowed</Text>
        </View>

        <View style={s.remindCard}>
          <View style={s.remindIconBox}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.remindTitle}>Pickup Reminder</Text>
            <Text style={s.remindDesc}>We&apos;ll notify you when 5 minutes are left.</Text>
          </View>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable style={s.primaryBtn} onPress={() => onNavigate("yourOrderWaiting")}>
          <Ionicons name="checkmark-done-outline" size={20} color={colors.white} />
          <Text style={s.primaryBtnText}>I&apos;ve arrived</Text>
        </Pressable>
        <Pressable style={s.secondaryBtn} onPress={() => onNavigate("cancelRelease")}>
          <Text style={s.secondaryBtnText}>Cancel reservation</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: colors.white,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 24, gap: 16 },
  timerCard: {
    backgroundColor: "#eaf3eb",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
  },
  timerLabel: { fontSize: 14, color: colors.ink, fontWeight: "600" },
  timerBig: {
    fontSize: 52,
    fontWeight: "800",
    color: colors.primary,
    marginTop: 6,
    letterSpacing: 2,
  },
  timerSub: { fontSize: 12, color: colors.muted, marginBottom: 18 },
  itemInfo: {
    width: "100%",
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  foodText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  shopText: { fontSize: 12.5, color: colors.muted, marginTop: 4 },
  extendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 22,
    paddingHorizontal: 20,
    height: 42,
  },
  extendBtnDisabled: { opacity: 0.55 },
  extendBtnText: { fontSize: 13.5, fontWeight: "700", color: colors.primary },
  extensionLimit: { fontSize: 11.5, color: colors.muted, marginTop: 8 },
  remindCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    backgroundColor: colors.white,
  },
  remindIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  remindTitle: { fontSize: 14, fontWeight: "700", color: colors.ink },
  remindDesc: { fontSize: 12.5, color: colors.muted, marginTop: 2 },
  bottomActions: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
    backgroundColor: colors.white,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: { color: colors.white, fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: colors.ink, fontSize: 15, fontWeight: "700" },
});
