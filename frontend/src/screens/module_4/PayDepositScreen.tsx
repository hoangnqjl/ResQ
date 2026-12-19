import { useState } from "react";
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
  onPay: (method: string) => Promise<void>;
};

export default function PayDepositScreen({ food, reservation, onBack, onPay }: Props) {
  const [method, setMethod] = useState("ewallet");
  const [busy, setBusy] = useState(false);
  const total = reservation?.totalAmount ?? Number(food?.current_price ?? 0);
  const deposit = reservation?.depositAmount ?? 10000;
  const remaining = Math.max(0, total - deposit);
  const fmt = (v: number) => `${v.toLocaleString("vi-VN")}đ`;

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Pay Deposit</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.card}>
          <Text style={s.cardTitle}>Payment Summary</Text>
          <View style={s.row}>
            <Text style={s.label}>Order total</Text>
            <Text style={s.val}>{fmt(total)}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.labelHighlight}>Reservation deposit (Pay now)</Text>
            <Text style={s.valHighlight}>{fmt(deposit)}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.label}>Platform fee</Text>
            <Text style={s.val}>0đ</Text>
          </View>
          <View style={[s.row, s.borderTop]}>
            <Text style={s.totalKey}>Remaining at pickup</Text>
            <Text style={s.totalVal}>{fmt(remaining)}</Text>
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Payment Method</Text>
          {[
            { id: "ewallet", name: "E-wallet", desc: "MoMo, ZaloPay, or Apple Pay", icon: "wallet-outline" },
            { id: "bank_qr", name: "Bank QR", desc: "Scan VietQR banking code", icon: "qr-code-outline" },
            { id: "card", name: "Debit / Credit Card", desc: "Visa, Mastercard, JCB", icon: "card-outline" },
          ].map((m) => {
            const active = method === m.id;
            return (
              <Pressable
                key={m.id}
                style={[s.methodItem, active && s.methodItemActive]}
                onPress={() => setMethod(m.id)}
              >
                <View style={[s.methodIconBox, active && s.methodIconBoxActive]}>
                  <Ionicons name={m.icon as any} size={20} color={active ? colors.white : colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.methodName}>{m.name}</Text>
                  <Text style={s.methodDesc}>{m.desc}</Text>
                </View>
                <Ionicons
                  name={active ? "radio-button-on" : "radio-button-off"}
                  size={20}
                  color={active ? colors.primary : colors.muted}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={s.noteBox}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} style={{ marginTop: 1 }} />
          <Text style={s.noteText}>
            The remaining balance is paid directly to the store at pickup. Your deposit is 100% refunded upon pickup.
          </Text>
        </View>
      </ScrollView>

      <View style={s.bottomActions}>
        <Pressable
          style={[s.primaryBtn, busy && { opacity: 0.65 }]}
          disabled={busy}
          onPress={async () => {
            setBusy(true);
            try {
              await onPay(method);
            } catch (error) {
              Alert.alert("Payment failed", error instanceof Error ? error.message : "Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Text style={s.primaryBtnText}>{busy ? "Processing…" : `Pay ${fmt(deposit)} now`}</Text>
          {!busy && <Ionicons name="arrow-forward" size={18} color={colors.white} />}
        </Pressable>
        <Pressable style={s.secondaryBtn} onPress={onBack} disabled={busy}>
          <Text style={s.secondaryBtnText}>Cancel</Text>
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
    gap: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.ink, marginBottom: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 13.5, color: colors.muted },
  val: { fontSize: 13.5, fontWeight: "600", color: colors.ink },
  labelHighlight: { fontSize: 13.5, fontWeight: "700", color: colors.primary },
  valHighlight: { fontSize: 14, fontWeight: "800", color: colors.primary },
  borderTop: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 10, marginTop: 4 },
  totalKey: { fontSize: 14.5, fontWeight: "700", color: colors.ink },
  totalVal: { fontSize: 16, fontWeight: "800", color: colors.ink },
  methodItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  methodItemActive: {
    borderColor: colors.primary,
    backgroundColor: "#f3faf5",
  },
  methodIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  methodIconBoxActive: { backgroundColor: colors.primary },
  methodName: { fontSize: 14, fontWeight: "700", color: colors.ink },
  methodDesc: { fontSize: 12, color: colors.muted, marginTop: 2 },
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
