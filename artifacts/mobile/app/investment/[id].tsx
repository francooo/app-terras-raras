import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/contexts/AppContext";
import { ELEMENTS } from "@/data/elements";
import { INVESTMENTS } from "@/data/investments";
import { generateInvestmentAnalysis } from "@/services/groqService";
import { useColors } from "@/hooks/useColors";

export default function InvestmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { isInPortfolio, togglePortfolioInvestment } = useApp();

  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const investment = INVESTMENTS.find((i) => i.id === Number(id));
  if (!investment) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Ativo não encontrado</Text>
      </View>
    );
  }

  const inPortfolio = isInPortfolio(investment.id);
  const isPositive = investment.changePercent >= 0;
  const changeColor = isPositive ? "#2E7D32" : "#C62828";
  const relatedElements = ELEMENTS.filter((el) =>
    investment.relatedElements.some((re) => re.includes(el.name))
  );

  async function loadAnalysis() {
    if (aiLoading || aiAnalysis) return;
    setAiLoading(true);
    try {
      const text = await generateInvestmentAnalysis(
        investment.ticker,
        investment.title,
        investment.relatedElements
      );
      setAiAnalysis(text);
    } catch {
      setAiAnalysis("Não foi possível carregar a análise. Tente novamente.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.navBtn, { backgroundColor: colors.card }]}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            togglePortfolioInvestment(investment.id);
          }}
          style={[styles.navBtn, { backgroundColor: colors.card }]}
        >
          <Feather name="bookmark" size={20} color={inPortfolio ? colors.secondary : colors.foreground} />
        </TouchableOpacity>
      </View>

      {/* Main Info */}
      <View style={[styles.mainCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.tickerRow}>
          <Text style={[styles.ticker, { color: colors.primary }]}>{investment.ticker}</Text>
          <View style={[styles.exchangeBadge, { backgroundColor: colors.muted }]}>
            <Text style={[styles.exchangeText, { color: colors.mutedForeground }]}>{investment.exchange}</Text>
          </View>
          <View style={[styles.typeBadge, { backgroundColor: colors.primary + "18" }]}>
            <Text style={[styles.typeText, { color: colors.primary }]}>{investment.type}</Text>
          </View>
        </View>

        <Text style={[styles.fullTitle, { color: colors.foreground }]}>{investment.title}</Text>

        {investment.currentPrice > 0 ? (
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.foreground }]}>
              {investment.currency === "USD" ? "US$" : "R$"} {investment.currentPrice.toFixed(2)}
            </Text>
            <View style={[styles.changePill, { backgroundColor: isPositive ? "#E8F5E9" : "#FFEBEE" }]}>
              <Feather name={isPositive ? "trending-up" : "trending-down"} size={14} color={changeColor} />
              <Text style={[styles.changeText, { color: changeColor }]}>
                {isPositive ? "+" : ""}{investment.changePercent.toFixed(2)}%
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.privateTag, { backgroundColor: colors.muted }]}>
            <Text style={[styles.privateText, { color: colors.mutedForeground }]}>Ativo privado — preço não público</Text>
          </View>
        )}
      </View>

      {/* Description */}
      <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SOBRE O ATIVO</Text>
        <Text style={[styles.description, { color: colors.foreground }]}>{investment.description}</Text>
      </View>

      {/* Related Elements */}
      {relatedElements.length > 0 && (
        <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ELEMENTOS RELACIONADOS</Text>
          <View style={styles.elemChips}>
            {relatedElements.map((el) => (
              <TouchableOpacity
                key={el.id}
                style={[styles.elemChip, { backgroundColor: el.colorHex + "18", borderColor: el.colorHex + "40" }]}
                onPress={() => router.push(`/element/${el.id}`)}
              >
                <Text style={[styles.elemSymbol, { color: el.colorHex }]}>{el.symbol}</Text>
                <Text style={[styles.elemName, { color: el.colorHex }]}>{el.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* AI Analysis */}
      <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ANÁLISE IA</Text>
        <View style={[styles.aiCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {aiAnalysis ? (
            <Text style={[styles.aiText, { color: colors.foreground }]}>{aiAnalysis}</Text>
          ) : (
            <TouchableOpacity
              style={[styles.loadBtn, { backgroundColor: colors.primary }]}
              onPress={loadAnalysis}
              disabled={aiLoading}
            >
              {aiLoading ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <>
                  <Feather name="cpu" size={16} color="#FFF" />
                  <Text style={styles.loadBtnText}>Gerar análise de mercado</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Actions */}
      <View style={{ paddingHorizontal: 16, gap: 10 }}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            togglePortfolioInvestment(investment.id);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
        >
          <Feather name="bookmark" size={16} color="#FFF" />
          <Text style={styles.actionBtnText}>
            {inPortfolio ? "Remover do portfólio" : "Adicionar ao portfólio"}
          </Text>
        </TouchableOpacity>

        {investment.url && (
          <TouchableOpacity
            style={[styles.outlineBtn, { borderColor: colors.border }]}
            onPress={() => WebBrowser.openBrowserAsync(investment.url)}
          >
            <Feather name="external-link" size={16} color={colors.foreground} />
            <Text style={[styles.outlineBtnText, { color: colors.foreground }]}>Abrir site oficial</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  header: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 16 },
  navBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  mainCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginHorizontal: 16, marginBottom: 16 },
  tickerRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" },
  ticker: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  exchangeBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  exchangeText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  typeBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  fullTitle: { fontSize: 15, fontFamily: "Inter_500Medium", lineHeight: 22, marginBottom: 12 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  price: { fontSize: 26, fontFamily: "Poppins_700Bold" },
  changePill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  changeText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  privateTag: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, alignSelf: "flex-start" },
  privateText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionLabel: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  elemChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  elemChip: { flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6, gap: 6 },
  elemSymbol: { fontSize: 15, fontFamily: "Poppins_700Bold" },
  elemName: { fontSize: 12, fontFamily: "Inter_500Medium" },
  aiCard: { borderRadius: 14, borderWidth: 1, padding: 14 },
  aiText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  loadBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, padding: 14 },
  loadBtnText: { color: "#FFF", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, padding: 16 },
  actionBtnText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  outlineBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, borderWidth: 1, padding: 14 },
  outlineBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
