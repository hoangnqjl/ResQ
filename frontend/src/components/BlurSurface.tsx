import React from "react";
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: "light" | "green";
};

export function BlurSurface({
  children,
  style,
  intensity = 16,
  tint = "light",
}: Props) {
  const bg =
    tint === "green"
      ? "rgba(234, 243, 235, 0.76)"
      : "rgba(255, 255, 255, 0.70)";

  const webBlur: any =
    Platform.OS === "web"
      ? {
          backdropFilter: `blur(${intensity}px)`,
          WebkitBackdropFilter: `blur(${intensity}px)`,
        }
      : {};

  return (
    <View style={[styles.surface, { backgroundColor: bg }, webBlur, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: 1,
    borderColor: "rgba(225, 233, 225, 0.8)",
  },
});
