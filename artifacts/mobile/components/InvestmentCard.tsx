import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { Investment } from "@/types";

interface InvestmentCardProps {
  investment: Investment;
  onPress: () => void;
  compact?: boolean;
}

export function InvestmentCard({ investment, onPress, compact }: InvestmentCardProps) {
  const colors = useColors();
  const { isInPortfolio, togglePortfolioInvestment } = useApp();
  const inPortfolio = isInPortfolio(investment.id);
  const isPositive = investment.changePercent >= 0;
  const changeColor = isPositive ? "#2E7D32" : "#C62828";
  const changeBg = isPositive ? "#E8F5E9" : "#FFEBEE";

  function handleBookmark() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    togglePortfolioInvestment(investment.id);
  }

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compact, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={[styles.compactTicker, { color: colors.primary }]}>{investment.ticker}</Text>
        {investment.currentPrice > 0 ? (
          <>
            <Text style={[styles.compactPrice, { color: colors.foreground }]}>
              {investment.currency === "USD" ? "US$" : "R$"} {investment.currentPrice.toFixed(2)}
            </Text>
            <View style={[styles.changePill, { backgroundColor: changeBg }]}>
              <Feather name={isPositive ? "trending-up" : "trending-down"} size={10} color={changeColor} />
              <Text style={[styles.changeText, { color: changeColor }]}>
                {isPositive ? "+" : ""}{investment.changePercent.toFixed(2)}%
              </Text>
            </View>
          </>
        ) : (
          <Text style={[styles.compactPrice, { color: colors.mutedForeground }]}>Privado</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
      testID={`investment-card-${investment.id}`}
    >
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.tickerRow}>
            <Text style={[styles.ticker, { color: colors.primary }]}>{investment.ticker}</Text>
            <View style={[styles.typeBadge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.typeText, { color: colors.mutedForeground }]}>{investment.type}</Text>
            </View>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
            {investment.title}
          </Text>
          <Text style={[styles.exchange, { color: colors.mutedForeground }]}>{investment.exchange}</Text>
        </View>
        <View style={styles.right}>
          {investment.currentPrice > 0 ? (
            <>
              <Text style={[styles.price, { color: colors.foreground }]}>
                {investment.currency === "USD" ? "US$" : "R$"} {investment.currentPrice.toFixed(2)}
              </Text>
              <View style={[styles.changePill, { backgroundColor: changeBg }]}>
                <Feather name={isPositive ? "trending-up" : "trending-down"} size={11} color={changeColor} />
                <Text style={[styles.changeText, { color: changeColor }]}>
                  {isPositive ? "+" : ""}{investment.changePercent.toFixed(2)}%
                </Text>
              </View>
            </>
          ) : (
            <Text style={[styles.privateText, { color: colors.mutedForeground }]}>Privado</Text>
          )}
        </View>
      </View>

      <View style={styles.chips}>
        {investment.relatedElements.slice(0, 3).map((el) => (
          <View key={el} style={[styles.chip, { backgroundColor: colors.primary + "18" }]}>
            <Text style={[styles.chipText, { color: colors.primary }]}>{el}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={styles.bookmarkBtn}
        onPress={handleBookmark}
        hitSlop={{ top: 10, left: 10, right: 10, bottom: 10 }}
      >
        <Feather
          name={inPortfolio ? "bookmark" : "bookmark"}
          size={18}
          color={inPortfolio ? colors.secondary : colors.mutedForeground}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
    paddingRight: 28,
  },
  left: { flex: 1, marginRight: 12 },
  right: { alignItems: "flex-end" },
  tickerRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 3 },
  ticker: { fontSize: 16, fontFamily: "Poppins_700Bold" },
  typeBadge: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  typeText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  title: { fontSize: 13, fontFamily: "Inter_500Medium", marginBottom: 2 },
  exchange: { fontSize: 11, fontFamily: "Inter_400Regular" },
  price: { fontSize: 15, fontFamily: "Poppins_700Bold", marginBottom: 4 },
  changePill: { flexDirection: "row", alignItems: "center", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, gap: 3 },
  changeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  privateText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  chips: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  chip: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  chipText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  bookmarkBtn: { position: "absolute", top: 14, right: 14 },
  compact: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    minWidth: 130,
    alignItems: "center",
    gap: 4,
    marginRight: 10,
  },
  compactTicker: { fontSize: 15, fontFamily: "Poppins_700Bold" },
  compactPrice: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
