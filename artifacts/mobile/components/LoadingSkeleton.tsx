import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface SkeletonBlockProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function SkeletonBlock({ width = "100%", height = 16, borderRadius = 8, style }: SkeletonBlockProps) {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width: width as number, height, borderRadius, backgroundColor: colors.muted, opacity }, style]}
    />
  );
}

export function ElementCardSkeleton() {
  const colors = useColors();
  return (
    <View style={[styles.elementCard, { backgroundColor: colors.muted + "80", borderColor: colors.border }]}>
      <SkeletonBlock width={20} height={12} borderRadius={4} style={{ marginBottom: 8 }} />
      <SkeletonBlock width={44} height={36} borderRadius={6} style={{ marginBottom: 6 }} />
      <SkeletonBlock width="80%" height={12} borderRadius={4} style={{ marginBottom: 8 }} />
      <SkeletonBlock width={60} height={18} borderRadius={8} />
    </View>
  );
}

export function InvestmentCardSkeleton() {
  const colors = useColors();
  return (
    <View style={[styles.investCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
        <View style={{ gap: 6, flex: 1 }}>
          <SkeletonBlock width={80} height={18} borderRadius={4} />
          <SkeletonBlock width="70%" height={13} borderRadius={4} />
        </View>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <SkeletonBlock width={70} height={18} borderRadius={4} />
          <SkeletonBlock width={55} height={22} borderRadius={8} />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 6 }}>
        <SkeletonBlock width={60} height={22} borderRadius={6} />
        <SkeletonBlock width={60} height={22} borderRadius={6} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  elementCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flex: 1,
    minHeight: 140,
  },
  investCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
});
