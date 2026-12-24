import React, { type ComponentRef } from "react";
import { BlurView } from "expo-blur";
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

export type BlurTarget = React.RefObject<ComponentRef<typeof View> | null> | null;

export function BlurContentTarget({
  style,
  children,
}: {
  targetRef?: React.RefObject<ComponentRef<typeof View> | null>;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  return <View style={style}>{children}</View>;
}

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: "light" | "green";
  blurTarget?: BlurTarget;
};

export function BlurSurface({
  children,
  style,
  intensity = 16,
  tint = "light",
}: Props) {
  const bg =
    tint === "green"
      ? "rgba(234, 243, 235, 0.72)"
      : "rgba(255, 255, 255, 0.68)";

  const androidBg =
    tint === "green"
      ? "rgba(234, 243, 235, 0.94)"
      : "rgba(255, 255, 255, 0.94)";

  if (Platform.OS === "web") {
    const webBlur: any = {
      backdropFilter: `blur(${intensity}px) saturate(160%)`,
      WebkitBackdropFilter: `blur(${intensity}px) saturate(160%)`,
    };
    return (
      <View style={[styles.surface, { backgroundColor: bg }, webBlur, style]}>
        {children}
      </View>
    );
  }

  if (Platform.OS === "android") {
    return (
      <View style={[styles.surface, { backgroundColor: androidBg }, style]}>
        {children}
      </View>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint="light"
      style={[styles.surface, { backgroundColor: bg }, style]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: 1,
    borderColor: "rgba(225, 233, 225, 0.8)",
    overflow: "hidden",
  },
});
