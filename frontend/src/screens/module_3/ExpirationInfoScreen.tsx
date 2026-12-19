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

export default function ExpirationInfoScreen({ food, onBack, onNavigate }: Props) {
  const hoursLeft = Math.max(0, Math.floor(secondsUntil(food?.recommended_expiry) / 3600));

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Expiration Information</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.card}>
          <Text style={s.title}>Timeline & Storage Conditions</Text>
          <Text style={s.sub}>Verified from the store&apos;s actual package label.</Text>

          <View style={s.table}>
            <View style={s.row}>
              <Text style={s.label}>Prepared / MFG</Text>
              <Text style={s.value}>{formatSafetyDate(food?.manufacturing_date)}</Text>
            </View>
            <View style={s.row}>
              <Text style={s.label}>Recommended Expiry</Text>
              <Text style={s.highlight}>{formatSafetyDate(food?.recommended_expiry)}</Text>
            </View>
            <View style={s.row}>
              <Text style={s.label}>Storage</Text>
              <Text style={s.value}>
                {food?.refrigeration_requirement ?? food?.storage_instructions ?? "Follow the package label."}
              </Text>
            </View>
            <View style={[s.row, { borderBottomWidth: 0 }]}>
              <Text style={s.label}>Time Remaining</Text>
              <Text style={s.countdownVal}>{hoursLeft} hours left</Text>
            </View>
          </View>
        </View>

        <View style={s.alert}>
          <Ionicons name="information-circle-outline" size={18} color={colors.primary} style={{ marginTop: 1 }} />
          <Text style={s.alertText}>
            Please consume before {formatSafetyDate(food?.recommended_expiry)} to ensure peak freshness and food safety.
          </Text>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable style={s.primaryBtn} onPress={() => onNavigate("reheatingInstructions")}>
          <Text style={s.primaryBtnText}>View Reheating Instructions</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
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
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
  },
  title: { fontSize: 16, fontWeight: "700", color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 14 },
  table: { gap: 4 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  label: { fontSize: 13.5, color: colors.muted },
  value: { fontSize: 13.5, fontWeight: "600", color: colors.ink, flexShrink: 1, textAlign: "right" },
  highlight: { fontSize: 13.5, fontWeight: "700", color: colors.primary, textAlign: "right" },
  countdownVal: { fontSize: 13.5, fontWeight: "800", color: colors.orange },
  alert: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#eaf3eb",
    borderRadius: 16,
    padding: 14,
  },
  alertText: { flex: 1, fontSize: 12.5, color: colors.ink, lineHeight: 18 },
  bottomActions: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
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
});
