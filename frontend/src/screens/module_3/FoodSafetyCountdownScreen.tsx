import { useState, useEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import type { FoodSafetyDetail } from "../../services/foodSafetyReservationApi";
import { formatSafetyDate, secondsUntil } from "./foodSafetyFormat";

type Props = {
  food?: FoodSafetyDetail;
  onBack: () => void;
  onNavigate: (route: string) => void;
};

export default function FoodSafetyCountdownScreen({ food, onBack, onNavigate }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(food?.recommended_expiry));

  useEffect(() => {
    setSecondsLeft(secondsUntil(food?.recommended_expiry));
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (food?.recommended_expiry) return secondsUntil(food.recommended_expiry);
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [food?.recommended_expiry]);

  const pad = (n: number) => n.toString().padStart(2, "0");
  const timeStr = `${pad(Math.floor(secondsLeft / 3600))}:${pad(Math.floor((secondsLeft % 3600) / 60))}:${pad(secondsLeft % 60)}`;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Food Safety Countdown</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.heroCard}>
          <Text style={s.heroLabel}>Safe consumption window remaining</Text>
          <View style={s.timerBadge}>
            <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
            <Text style={s.timer}>{timeStr}</Text>
            <Text style={s.timerUnit}>hrs : min : sec</Text>
          </View>
        </View>

        <View style={s.card}>
          <View style={s.row}>
            <Text style={s.key}>Best before</Text>
            <Text style={s.val}>{formatSafetyDate(food?.recommended_expiry)}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Safety status</Text>
            <View style={[s.statusPill, secondsLeft <= 0 && s.statusPillExpired]}>
              <Text style={[s.statusText, secondsLeft <= 0 && s.statusTextExpired]}>
                {secondsLeft > 0 ? "Safe to consume" : "Past recommended time"}
              </Text>
            </View>
          </View>
        </View>

        <View style={s.noteBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} style={{ marginTop: 1 }} />
          <Text style={s.noteText}>
            Please pick up and enjoy this meal before the countdown ends to guarantee peak freshness and food safety.
          </Text>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable style={s.primaryBtn} onPress={() => onNavigate("expirationInfo")}>
          <Text style={s.primaryBtnText}>View Expiration Details</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
        <Pressable style={s.secondaryBtn} onPress={() => onNavigate("actualProductLabel")}>
          <Text style={s.secondaryBtnText}>View Actual Product Label</Text>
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
  heroCard: {
    backgroundColor: "#eaf3eb",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  heroLabel: { fontSize: 13.5, fontWeight: "600", color: colors.ink },
  timerBadge: { alignItems: "center", gap: 4 },
  timer: { fontSize: 40, fontWeight: "800", color: colors.primary, letterSpacing: 1.5 },
  timerUnit: { fontSize: 12, color: colors.muted },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  key: { fontSize: 13.5, color: colors.muted },
  val: { fontSize: 13.5, fontWeight: "700", color: colors.ink },
  statusPill: {
    backgroundColor: "#eaf3eb",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillExpired: { backgroundColor: "#fdecec" },
  statusText: { fontSize: 12, fontWeight: "700", color: colors.primary },
  statusTextExpired: { color: colors.danger },
  noteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#eaf3eb",
    borderRadius: 16,
    padding: 14,
  },
  noteText: { flex: 1, fontSize: 12.5, color: colors.ink, lineHeight: 18 },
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
