import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { InvestmentCard } from "@/components/InvestmentCard";
import { SkeletonBlock } from "@/components/LoadingSkeleton";
import { useApp } from "@/contexts/AppContext";
import { ELEMENTS } from "@/data/elements";
import { INVESTMENTS } from "@/data/investments";
import { generateElementSummary } from "@/services/groqService";
import { useColors } from "@/hooks/useColors";

type Tab = "sobre" | "ia" | "investimentos";

function SkeletonLines() {
  return (
    <View style={{ gap: 8 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <SkeletonBlock
          key={i}
          width={i % 3 === 0 ? "70%" : "100%"}
          height={14}
          borderRadius={6}
        />
      ))}
    </View>
  );
}

export default function ElementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const { isElementFavorite, toggleFavoriteElement } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>("sobre");
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiLoaded, setAiLoaded] = useState(false);

  const heroScale = useRef(new Animated.Value(0.9)).current;
  const heroOpacity = useRef(new Animated.Value(0)).current;

  const element = ELEMENTS.find((e) => e.id === Number(id));

  const relatedInvestments = INVESTMENTS.filter((inv) =>
    inv.relatedElements.some((re) => element && re.includes(element.name))
  );

  useEffect(() => {
    Animated.parallel([
      Animated.spring(heroScale, { toValue: 1, useNativeDriver: true, tension: 80 }),
      Animated.timing(heroOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);

  async function loadAiContent() {
    if (aiLoaded || !element) return;
    setAiLoading(true);
    try {
      const text = await generateElementSummary(element.name, element.symbol);
      setAiText(text);
      setAiLoaded(true);
    } catch {
      setAiText("Não foi possível carregar a análise da IA. Tente novamente.");
      setAiLoaded(true);
    } finally {
      setAiLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === "ia") {
      loadAiContent();
    }
  }, [activeTab]);

  if (!element) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>
          Elemento não encontrado
        </Text>
      </View>
    );
  }

  const isFav = isElementFavorite(element.id);
  const categoryColor =
    element.category === "Estratégico" ? "#F9A825" : colors.primary;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Hero */}
      <View
        style={[
          styles.hero,
          { backgroundColor: element.colorHex + "15", paddingTop: topPad + 8 },
        ]}
      >
        <View style={styles.heroNav}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.navBtn, { backgroundColor: colors.card }]}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              toggleFavoriteElement(element.id);
            }}
            style={[styles.navBtn, { backgroundColor: colors.card }]}
          >
            <Feather
              name="heart"
              size={20}
              color={isFav ? "#E53935" : colors.foreground}
            />
          </TouchableOpacity>
        </View>

        <Animated.View
          style={[
            styles.heroContent,
            { opacity: heroOpacity, transform: [{ scale: heroScale }] },
          ]}
        >
          <View
            style={[
              styles.symbolBox,
              {
                borderColor: element.colorHex + "60",
                backgroundColor: element.colorHex + "10",
              },
            ]}
          >
            <Text style={[styles.atomicNum, { color: element.colorHex + "AA" }]}>
              {element.atomicNumber}
            </Text>
            <Text style={[styles.symbol, { color: element.colorHex }]}>
              {element.symbol}
            </Text>
            <Text style={[styles.atomicMass, { color: element.colorHex + "AA" }]}>
              {element.atomicMass.toFixed(2)}
            </Text>
          </View>

          <View style={styles.heroInfo}>
            <Text style={[styles.elementName, { color: colors.foreground }]}>
              {element.name}
            </Text>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: categoryColor + "20" },
              ]}
            >
              <Text style={[styles.categoryText, { color: categoryColor }]}>
                {element.category}
              </Text>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  #{element.globalRank}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  Ranking
                </Text>
              </View>
              <View
                style={[styles.statDivider, { backgroundColor: colors.border }]}
              />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {(element.brazilReservesTons / 1000).toFixed(0)}k
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  ton (BR)
                </Text>
              </View>
              <View
                style={[styles.statDivider, { backgroundColor: colors.border }]}
              />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {element.brazilStates.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                  estados
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Tab Bar */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        {(["sobre", "ia", "investimentos"] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && {
                borderBottomColor: element.colorHex,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === tab
                      ? element.colorHex
                      : colors.mutedForeground,
                },
              ]}
            >
              {tab === "sobre"
                ? "Sobre"
                : tab === "ia"
                ? "IA"
                : "Investimentos"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.tabContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "sobre" && (
          <View style={{ gap: 16 }}>
            <Text style={[styles.description, { color: colors.foreground }]}>
              {element.description}
            </Text>

            <View>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: colors.mutedForeground },
                ]}
              >
                APLICAÇÕES INDUSTRIAIS
              </Text>
              <View style={styles.chips}>
                {element.applications.map((app) => (
                  <View
                    key={app}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: element.colorHex + "18",
                        borderColor: element.colorHex + "30",
                      },
                    ]}
                  >
                    <Feather name="zap" size={11} color={element.colorHex} />
                    <Text
                      style={[styles.chipText, { color: element.colorHex }]}
                    >
                      {app}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="map-pin" size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.infoCardTitle, { color: colors.foreground }]}
                >
                  Estados com ocorrência
                </Text>
                <Text
                  style={[
                    styles.infoCardText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {element.brazilStates.join(" · ")}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="database" size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.infoCardTitle, { color: colors.foreground }]}
                >
                  Reservas estimadas no Brasil
                </Text>
                <Text
                  style={[styles.infoCardValue, { color: colors.primary }]}
                >
                  {element.brazilReservesTons.toLocaleString("pt-BR")} toneladas
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Feather name="globe" size={16} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.infoCardTitle, { color: colors.foreground }]}
                >
                  Posição do Brasil no ranking mundial
                </Text>
                <Text
                  style={[styles.infoCardValue, { color: colors.primary }]}
                >
                  #{element.globalRank} posição
                </Text>
              </View>
            </View>
          </View>
        )}

        {activeTab === "ia" && (
          <View style={{ gap: 12 }}>
            <View
              style={[
                styles.aiHeader,
                { backgroundColor: colors.primary + "12" },
              ]}
            >
              <View style={[styles.aiDot, { backgroundColor: colors.primary }]}>
                <Feather name="cpu" size={12} color="#FFF" />
              </View>
              <Text
                style={[styles.aiHeaderText, { color: colors.primary }]}
              >
                Análise gerada por GROQ · llama3-70b
              </Text>
            </View>

            {aiLoading ? (
              <SkeletonLines />
            ) : aiText ? (
              <Text style={[styles.aiText, { color: colors.foreground }]}>
                {aiText}
              </Text>
            ) : (
              <TouchableOpacity
                style={[styles.loadAiBtn, { backgroundColor: colors.primary }]}
                onPress={loadAiContent}
              >
                <Feather name="cpu" size={16} color="#FFF" />
                <Text style={styles.loadAiBtnText}>
                  Carregar análise da IA
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {activeTab === "investimentos" && (
          <View>
            {relatedInvestments.length > 0 ? (
              relatedInvestments.map((inv) => (
                <InvestmentCard
                  key={inv.id}
                  investment={inv}
                  onPress={() => router.push(`/investment/${inv.id}`)}
                />
              ))
            ) : (
              <View style={styles.emptyInvest}>
                <Feather
                  name="trending-up"
                  size={36}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.emptyInvestTitle,
                    { color: colors.foreground },
                  ]}
                >
                  Nenhum ativo direto
                </Text>
                <Text
                  style={[
                    styles.emptyInvestText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Explore o mercado para ativos relacionados a este elemento
                </Text>
                <TouchableOpacity
                  style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
                  onPress={() => router.push("/(tabs)/market")}
                >
                  <Text
                    style={{
                      color: "#FFF",
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 13,
                    }}
                  >
                    Ver mercado
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  hero: { paddingHorizontal: 16, paddingBottom: 20 },
  heroNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  heroContent: {
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
  },
  symbolBox: {
    width: 90,
    height: 100,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  atomicNum: { fontSize: 11, fontFamily: "Inter_500Medium" },
  symbol: { fontSize: 40, fontFamily: "Poppins_700Bold", lineHeight: 46 },
  atomicMass: { fontSize: 10, fontFamily: "Inter_400Regular" },
  heroInfo: { flex: 1, gap: 8 },
  elementName: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  categoryBadge: {
    alignSelf: "flex-start",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  statsRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  statItem: { alignItems: "center" },
  statValue: { fontSize: 16, fontFamily: "Poppins_700Bold" },
  statLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  statDivider: { width: 1, height: 30 },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  tabContent: { padding: 16, paddingBottom: 60 },
  description: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  chipText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  infoCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    alignItems: "center",
  },
  infoCardTitle: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 2 },
  infoCardText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  infoCardValue: { fontSize: 16, fontFamily: "Poppins_700Bold" },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    padding: 10,
  },
  aiDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  aiHeaderText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  aiText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  loadAiBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    padding: 14,
  },
  loadAiBtnText: { color: "#FFF", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  emptyInvest: { alignItems: "center", paddingTop: 40, gap: 8 },
  emptyInvestTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptyInvestText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: 12,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
