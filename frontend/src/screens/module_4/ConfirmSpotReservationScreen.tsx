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
import { FallbackPhoto } from "../../components/FallbackPhoto";
import type { FoodSafetyDetail } from "../../services/foodSafetyReservationApi";
import { foodPhoto } from "../../data/designPhotos";
import { imageUrl } from "../../services/communityApi";

type Props = {
  food?: FoodSafetyDetail;
  onBack: () => void;
  onLater?: () => void;
  onHold: (minutes: number, quantity: number) => Promise<void>;
};

export default function ConfirmSpotReservationScreen({ food, onBack, onLater, onHold }: Props) {
  const [minutes, setMinutes] = useState(20);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const price = Number(food?.current_price ?? 0);
  const money = (value: number) => (value === 0 ? "0đ" : `${value.toLocaleString("vi-VN")}đ`);

  const calculateArrival = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + minutes);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.circleBtn} hitSlop={8} accessibilityLabel="Back">
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={s.headerTitle}>Confirm Your Spot Reservation</Text>
        <Pressable
          onPress={() =>
            Alert.alert(
              "Spot Reservation",
              "Your meal is held exclusively for the selected duration while you travel to the store."
            )
          }
          style={s.circleBtn}
          hitSlop={8}
          accessibilityLabel="More"
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* Food Summary Card */}
        <View style={s.foodCard}>
          <FallbackPhoto
            uri={imageUrl(food?.image_url)}
            fallback={foodPhoto(food?.name ?? "chicken rice")}
            style={s.foodThumb}
          />
          <View style={s.foodInfo}>
            <View style={s.foodTitleRow}>
              <Text style={s.foodName} numberOfLines={1}>
                {food?.name ?? "Meal"}
              </Text>
              <Pressable
                onPress={() =>
                  setQuantity((q) => (q >= Math.min(food?.quantity_available ?? 5, 5) ? 1 : q + 1))
                }
                hitSlop={8}
              >
                <Text style={s.qtyText}>x{quantity}</Text>
              </Pressable>
            </View>
            <Text style={s.shopName} numberOfLines={1}>
              {food?.shop_name ?? "Store"} ·
            </Text>
            <Text style={s.priceText}>{money(price * quantity)}</Text>
          </View>
        </View>

        {/* Soft Green Location & Store Hours Card */}
        <View style={s.locationCard}>
          <View style={s.locRow}>
            <Ionicons name="location-outline" size={18} color={colors.primary} style={{ marginTop: 2 }} />
            <Text style={s.locText}>{food?.address ?? "Store pickup address"}</Text>
          </View>
          <View style={s.locRow}>
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text style={s.locText}>Store closes at 22:45</Text>
          </View>
        </View>

        {/* Hold Reservation For */}
        <View style={s.holdSection}>
          <View style={s.holdHeader}>
            <Text style={s.holdTitle}>Hold reservation for</Text>
            <Text style={s.holdSelected}>{minutes} mins selected</Text>
          </View>

          <View style={s.pillRow}>
            {[15, 20, 30].map((m) => {
              const active = minutes === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setMinutes(m)}
                  style={[s.timePill, active && s.timePillActive]}
                >
                  <Text style={[s.timePillText, active && s.timePillTextActive]}>{m} min</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={s.infoRow}>
            <Ionicons name="information-circle-outline" size={16} color={colors.primary} style={{ marginTop: 1 }} />
            <Text style={s.infoText}>
              Item is reserved for you. Once time expires, it becomes available to others automatically.
            </Text>
          </View>
        </View>

        {/* Pickup Window Card */}
        <View style={s.pickupCard}>
          <View style={s.pickupIconBox}>
            <Ionicons name="timer-outline" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.pickupLabel}>PICKUP WINDOW</Text>
            <Text style={s.pickupTime}>Estimated until {calculateArrival()}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Stacked Bottom Pill Buttons */}
      <View style={s.bottomActions}>
        <Pressable
          style={[s.primaryBtn, busy && { opacity: 0.65 }]}
          disabled={busy}
          onPress={async () => {
            setBusy(true);
            try {
              await onHold(minutes, quantity);
            } catch (error) {
              Alert.alert(
                "Unable to hold spot",
                error instanceof Error ? error.message : "Please try again."
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <Text style={s.primaryBtnText}>{busy ? "Reserving…" : "I'm on my way"}</Text>
          {!busy && <Ionicons name="walk-outline" size={18} color={colors.white} />}
        </Pressable>

        <Pressable style={s.secondaryBtn} onPress={onLater ?? onBack} disabled={busy}>
          <Text style={s.secondaryBtnText}>Later</Text>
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
    backgroundColor: colors.white,
  },
  headerTitle: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  foodCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
  },
  foodThumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },
  foodInfo: {
    flex: 1,
    gap: 4,
  },
  foodTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  foodName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
  },
  qtyText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  shopName: {
    fontSize: 13,
    color: colors.muted,
  },
  priceText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
    marginTop: 2,
  },
  locationCard: {
    backgroundColor: "#eaf3eb",
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  locRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  locText: {
    flex: 1,
    fontSize: 13.5,
    color: colors.ink,
    lineHeight: 20,
  },
  holdSection: {
    gap: 12,
  },
  holdHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  holdTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  holdSelected: {
    fontSize: 12.5,
    fontWeight: "500",
    color: colors.ink,
  },
  pillRow: {
    flexDirection: "row",
    gap: 10,
  },
  timePill: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  timePillActive: {
    backgroundColor: colors.primary,
  },
  timePillText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  timePillTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.ink,
    lineHeight: 18,
  },
  pickupCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
  },
  pickupIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  pickupLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
    letterSpacing: 0.6,
  },
  pickupTime: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 2,
  },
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
  primaryBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: "#eaf3eb",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "700",
  },
});
