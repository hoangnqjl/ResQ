import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import type { DepositPaymentResult, FoodSafetyDetail, SpotReservationResult } from "../../services/foodSafetyReservationApi";

type Props = {
  food?: FoodSafetyDetail;
  reservation: SpotReservationResult | null;
  deposit: DepositPaymentResult | null;
  onBack: () => void;
  onNavigate: (route: string) => void;
  nextRoute?: string;
  nextLabel?: string;
};

export default function DepositReceiptScreen({
  food,
  reservation,
  deposit,
  onBack,
  onNavigate,
  nextRoute = "pickupTimeSlot",
  nextLabel = "Choose Pickup Time Slot",
}: Props) {
  const amount = Number(deposit?.amount ?? reservation?.depositAmount ?? 10000);

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Deposit Received</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.successCard}>
          <View style={s.iconWrap}>
            <Ionicons name="checkmark-circle" size={56} color={colors.primary} />
          </View>
          <Text style={s.receiptTitle}>Deposit Received</Text>
          <Text style={s.receiptAmount}>{amount.toLocaleString("vi-VN")}đ</Text>
          <Text style={s.receiptSub}>Your meal spot is locked and confirmed.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Receipt Details</Text>
          <View style={s.row}>
            <Text style={s.key}>Meal</Text>
            <Text style={s.val}>{food?.name ?? "Meal"}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Transaction ID</Text>
            <Text style={s.val}>{deposit?.transactionId ?? "—"}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Paid at</Text>
            <Text style={s.val}>{deposit?.paidAt ?? "Just now"}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Held until</Text>
            <Text style={s.valHighlight}>
              {reservation?.holdExpiresAt
                ? new Date(reservation.holdExpiresAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })
                : "—"}
            </Text>
          </View>
          <View style={s.row}>
            <Text style={s.key}>Status</Text>
            <View style={s.statusPill}>
              <Text style={s.statusPillText}>Held</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable style={s.primaryBtn} onPress={() => onNavigate(nextRoute)}>
          <Text style={s.primaryBtnText}>{nextLabel}</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.white} />
        </Pressable>
        <Pressable style={s.secondaryBtn} onPress={() => onNavigate("reservationTime")}>
          <Text style={s.secondaryBtnText}>View Countdown Timer</Text>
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
  successCard: {
    backgroundColor: "#eaf3eb",
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  iconWrap: { marginBottom: 4 },
  receiptTitle: { fontSize: 16, fontWeight: "700", color: colors.ink },
  receiptAmount: { fontSize: 30, fontWeight: "800", color: colors.primary },
  receiptSub: { fontSize: 13, color: colors.muted, textAlign: "center" },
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
  valHighlight: { fontSize: 14, fontWeight: "700", color: colors.primary },
  statusPill: {
    backgroundColor: "#eaf3eb",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillText: { fontSize: 12, fontWeight: "700", color: colors.primary },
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
