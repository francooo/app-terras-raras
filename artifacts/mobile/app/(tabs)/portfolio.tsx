import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ElementCard } from "@/components/ElementCard";
import { InvestmentCard } from "@/components/InvestmentCard";
import { SectionHeader } from "@/components/SectionHeader";
import { ELEMENTS } from "@/data/elements";
import { INVESTMENTS } from "@/data/investments";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function PortfolioScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { favoriteElements, portfolioInvestments } = useApp();

  const favElements = ELEMENTS.filter((e) => favoriteElements.includes(e.id));
  const portInvests = INVESTMENTS.filter((i) => portfolioInvestments.includes(i.id));
  const totalTracked = favElements.length + portInvests.length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Portfólio</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Seus favoritos e acompanhamentos
        </Text>
      </View>

      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: colors.primary, marginHorizontal: 16, marginBottom: 24 }]}>
        <View style={styles.summaryDecor} />
        <Text style={styles.summaryLabel}>Total monitorado</Text>
        <Text style={styles.summaryValue}>{totalTracked} item{totalTracked !== 1 ? "s" : ""}</Text>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryMini}>{favElements.length}</Text>
            <Text style={styles.summaryMiniLabel}>Elementos</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View>
            <Text style={styles.summaryMini}>{portInvests.length}</Text>
            <Text style={styles.summaryMiniLabel}>Ativos</Text>
          </View>
        </View>
      </View>

      {/* Favorited Investments */}
      <SectionHeader
        title="Ativos Salvos"
        subtitle={portInvests.length > 0 ? `${portInvests.length} ativo${portInvests.length > 1 ? "s" : ""}` : undefined}
        onSeeAll={portInvests.length > 0 ? () => router.push("/(tabs)/market") : undefined}
      />
      {portInvests.length > 0 ? (
        <View style={{ paddingHorizontal: 16 }}>
          {portInvests.map((inv) => (
            <InvestmentCard
              key={inv.id}
              investment={inv}
              onPress={() => router.push(`/investment/${inv.id}`)}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.emptyState, { backgroundColor: colors.muted, marginHorizontal: 16 }]}>
          <Feather name="bookmark" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nenhum ativo salvo</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Toque no ícone de marcador nos ativos para adicioná-los ao portfólio
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/market")}
          >
            <Text style={[styles.emptyBtnText, { color: "#FFF" }]}>Ver mercado</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Favorited Elements */}
      <SectionHeader
        title="Elementos Favoritos"
        subtitle={favElements.length > 0 ? `${favElements.length} elemento${favElements.length > 1 ? "s" : ""}` : undefined}
        onSeeAll={favElements.length > 0 ? () => router.push("/(tabs)/elements") : undefined}
      />
      {favElements.length > 0 ? (
        <View style={styles.elementsGrid}>
          {favElements.map((el, i) => (
            <View key={el.id} style={[styles.cell, i % 2 === 0 ? { marginRight: 6 } : { marginLeft: 6 }]}>
              <ElementCard element={el} onPress={() => router.push(`/element/${el.id}`)} />
            </View>
          ))}
        </View>
      ) : (
        <View style={[styles.emptyState, { backgroundColor: colors.muted, marginHorizontal: 16 }]}>
          <Feather name="heart" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nenhum favorito</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            Toque no coração nos cards de elementos para favoritar
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/elements")}
          >
            <Text style={[styles.emptyBtnText, { color: "#FFF" }]}>Ver elementos</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Poppins_700Bold", marginBottom: 2 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular" },
  summaryCard: { borderRadius: 20, padding: 22, overflow: "hidden" },
  summaryDecor: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.07)",
    top: -40,
    right: -20,
  },
  summaryLabel: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 4 },
  summaryValue: { color: "#FFF", fontSize: 32, fontFamily: "Poppins_700Bold", marginBottom: 16 },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 20 },
  summaryMini: { color: "#FFF", fontSize: 20, fontFamily: "Poppins_700Bold" },
  summaryMiniLabel: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_400Regular" },
  summaryDivider: { width: 1, height: 30, backgroundColor: "rgba(255,255,255,0.3)" },
  emptyState: {
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  emptyTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  emptyBtn: { marginTop: 8, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  emptyBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  elementsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16 },
  cell: { flex: 1, marginBottom: 12 },
});
