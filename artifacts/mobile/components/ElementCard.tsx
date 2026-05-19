import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { RareEarthElement } from "@/types";

interface ElementCardProps {
  element: RareEarthElement;
  onPress: () => void;
  style?: object;
}

export function ElementCard({ element, onPress, style }: ElementCardProps) {
  const colors = useColors();
  const { isElementFavorite, toggleFavoriteElement } = useApp();
  const isFav = isElementFavorite(element.id);
  const scale = React.useRef(new Animated.Value(1)).current;

  function handlePress() {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }

  function handleFav(e: { stopPropagation: () => void }) {
    e.stopPropagation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavoriteElement(element.id);
  }

  const categoryColor = element.category === "Estratégico" ? "#F9A825" : colors.primary;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={[styles.card, { backgroundColor: element.colorHex + "15", borderColor: element.colorHex + "40" }]}
        testID={`element-card-${element.id}`}
      >
        <View style={styles.topRow}>
          <Text style={[styles.atomicNumber, { color: element.colorHex + "CC" }]}>
            {element.atomicNumber}
          </Text>
          <TouchableOpacity onPress={handleFav as unknown as () => void} hitSlop={{ top: 10, left: 10, right: 10, bottom: 10 }}>
            <Feather
              name={isFav ? "heart" : "heart"}
              size={16}
              color={isFav ? "#E53935" : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>

        <Text style={[styles.symbol, { color: element.colorHex }]}>{element.symbol}</Text>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {element.name}
        </Text>

        <View style={[styles.badge, { backgroundColor: categoryColor + "25" }]}>
          <Text style={[styles.badgeText, { color: categoryColor }]}>
            {element.category}
          </Text>
        </View>

        {element.isFeatured && (
          <View style={styles.featuredDot}>
            <View style={[styles.dot, { backgroundColor: "#F9A825" }]} />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flex: 1,
    minHeight: 140,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  atomicNumber: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  symbol: {
    fontSize: 36,
    fontFamily: "Poppins_700Bold",
    lineHeight: 42,
  },
  name: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 8,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  featuredDot: {
    position: "absolute",
    top: 10,
    right: 32,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
