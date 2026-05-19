import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterChipRow } from "@/components/FilterChipRow";
import { InvestmentCard } from "@/components/InvestmentCard";
import { NewsCard } from "@/components/NewsCard";
import { SectionHeader } from "@/components/SectionHeader";
import { INVESTMENTS } from "@/data/investments";
import { NEWS } from "@/data/news";
import { useColors } from "@/hooks/useColors";
import { Investment } from "@/types";

const TYPE_FILTERS = ["Todos", "ação", "ETF", "projeto", "startup"];
const EXCHANGE_FILTERS = ["Todas", "B3", "NYSE", "NASDAQ", "Privado"];

export default function MarketScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const [typeFilter, setTypeFilter] = useState("Todos");
  const [exchangeFilter, setExchangeFilter] = useState("Todas");

  const filtered = INVESTMENTS.filter((inv) => {
    const matchType = typeFilter === "Todos" || inv.type === typeFilter;
    const matchExchange = exchangeFilter === "Todas" || inv.exchange === exchangeFilter;
    return matchType && matchExchange;
  });

  const publicInvests = INVESTMENTS.filter((i) => i.currentPrice > 0);
  const avgChange = publicInvests.length
    ? publicInvests.reduce((acc, i) => acc + i.changePercent, 0) / publicInvests.length
    : 0;

  function renderItem({ item }: { item: Investment }) {
    return (
      <InvestmentCard
        investment={item}
        onPress={() => router.push(`/investment/${item.id}`)}
      />
    );
  }

  return (
    <FlatList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      data={filtered}
      renderItem={renderItem}
      keyExtractor={(item) => item.id.toString()}
      showsVerticalScrollIndicator={false}
      scrollEnabled={!!filtered.length}
      ListHeaderComponent={
        <View>
          {/* Header */}
          <View style={[styles.header, { paddingTop: topPad + 12 }]}>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>Mercado</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                Atualizado agora
              </Text>
            </View>
            <View style={[styles.avgBadge, { backgroundColor: avgChange >= 0 ? "#E8F5E9" : "#FFEBEE" }]}>
              <Feather name={avgChange >= 0 ? "trending-up" : "trending-down"} size={14} color={avgChange >= 0 ? "#2E7D32" : "#C62828"} />
              <Text style={[styles.avgText, { color: avgChange >= 0 ? "#2E7D32" : "#C62828" }]}>
                {avgChange >= 0 ? "+" : ""}{avgChange.toFixed(2)}% média
              </Text>
            </View>
          </View>

          {/* Summary Row */}
          <View style={[styles.summaryRow, { paddingHorizontal: 16, marginBottom: 16 }]}>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>{INVESTMENTS.length}</Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Ativos monitorados</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>{publicInvests.length}</Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Com preço público</Text>
            </View>
            <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.summaryValue, { color: colors.secondary }]}>B3+NYSE</Text>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Bolsas</Text>
            </View>
          </View>

          {/* Type Filter */}
          <Text style={[styles.filterLabel, { color: colors.mutedForeground }]}>Tipo</Text>
          <FilterChipRow options={TYPE_FILTERS} selected={typeFilter} onSelect={setTypeFilter} />

          {/* Exchange Filter */}
          <Text style={[styles.filterLabel, { color: colors.mutedForeground }]}>Bolsa</Text>
          <FilterChipRow options={EXCHANGE_FILTERS} selected={exchangeFilter} onSelect={setExchangeFilter} />

          <Text style={[styles.listHeader, { color: colors.foreground, paddingHorizontal: 16, marginBottom: 8 }]}>
            {filtered.length} ativo{filtered.length !== 1 ? "s" : ""}
          </Text>
        </View>
      }
      ListFooterComponent={
        <View style={{ paddingHorizontal: 16 }}>
          <SectionHeader title="Notícias de Mercado" />
          {NEWS.slice(0, 4).map((news) => (
            <NewsCard
              key={news.id}
              news={news}
              onPress={() => router.push(`/news?id=${news.id}`)}
              compact
            />
          ))}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Feather name="bar-chart-2" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Nenhum ativo encontrado
          </Text>
        </View>
      }
      ItemSeparatorComponent={null}
      style={{ paddingHorizontal: 16 }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: { fontSize: 26, fontFamily: "Poppins_700Bold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular" },
  avgBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  avgText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  summaryRow: { flexDirection: "row", gap: 10 },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: "center",
  },
  summaryValue: { fontSize: 18, fontFamily: "Poppins_700Bold" },
  summaryLabel: { fontSize: 10, fontFamily: "Inter_400Regular", textAlign: "center" },
  filterLabel: { fontSize: 11, fontFamily: "Inter_500Medium", paddingHorizontal: 16, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 },
  listHeader: { fontSize: 14, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
