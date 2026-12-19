import {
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

export default function OverdueOrderScreen({ food, reservation, onBack, onNavigate }: Props) {
  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Overdue Order</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.overdueCard}>
          <Ionicons name="alert-circle" size={50} color={colors.danger} />
          <Text style={s.overdueTitle}>Hold Time Expired</Text>
          <Text style={s.overdueTime}>
            Expired at{" "}
            {reservation
              ? new Date(reservation.holdExpiresAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
              : "—"}
          </Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Expired Order Details</Text>
          <View style={s.row}>
            <Text style={s.key}>Meal</Text>
            <Text style={s.val}>
              {food?.name ?? "Meal"} × {reservation?.quantity ?? 1}
            </Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Store</Text>
            <Text style={s.val}>{food?.shop_name ?? "Store"}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Order ID</Text>
            <Text style={s.val}>#{reservation?.orderId.slice(0, 8) ?? "—"}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Pickup Code</Text>
            <Text style={s.val}>{reservation?.pickupCode ?? "—"}</Text>
          </View>
        </View>

        <View style={s.noticeBox}>
          <Ionicons name="information-circle-outline" size={18} color={colors.danger} style={{ marginTop: 1 }} />
          <Text style={s.noticeText}>
            Because pickup was not completed within the hold window, this portion can be released to the next buyer on the waitlist.
          </Text>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable style={s.dangerBtn} onPress={() => onNavigate("cancelRelease")}>
          <Text style={s.dangerBtnText}>Cancel & Release Portion</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
        <Pressable style={s.secondaryBtn} onPress={onBack}>
          <Text style={s.secondaryBtnText}>Back to Order</Text>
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
  overdueCard: {
    backgroundColor: "#fdecec",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  overdueTitle: { fontSize: 17, fontWeight: "800", color: colors.danger, marginTop: 4 },
  overdueTime: { fontSize: 13, color: colors.ink },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.ink, marginBottom: 2 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  key: { fontSize: 13.5, color: colors.muted },
  val: { fontSize: 13.5, fontWeight: "600", color: colors.ink, flexShrink: 1, textAlign: "right" },
  noticeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#fdecec",
    borderRadius: 16,
    padding: 14,
  },
  noticeText: { flex: 1, fontSize: 12.5, color: colors.ink, lineHeight: 18 },
  bottomActions: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
    backgroundColor: colors.white,
  },
  dangerBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.danger,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  dangerBtnText: { color: colors.white, fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: colors.ink, fontSize: 15, fontWeight: "700" },
});
