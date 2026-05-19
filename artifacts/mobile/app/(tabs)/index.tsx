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

import { BannerCarousel } from "@/components/BannerCarousel";
import { ElementCard } from "@/components/ElementCard";
import { InvestmentCard } from "@/components/InvestmentCard";
import { NewsCard } from "@/components/NewsCard";
import { SectionHeader } from "@/components/SectionHeader";
import { ELEMENTS } from "@/data/elements";
import { INVESTMENTS } from "@/data/investments";
import { NEWS } from "@/data/news";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const featuredElements = ELEMENTS.filter((e) => e.isFeatured);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.appName, { color: colors.primary }]}>TerrasRaras BR</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            2º maior reserva mundial
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/news")}
        >
          <Feather name="bell" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {/* Banner Carousel */}
      <View style={{ marginBottom: 24 }}>
        <BannerCarousel />
      </View>

      {/* Elementos em Destaque */}
      <SectionHeader
        title="Elementos no Brasil"
        subtitle="Toque para explorar"
        onSeeAll={() => router.push("/(tabs)/elements")}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        style={{ marginBottom: 24 }}
      >
        {featuredElements.map((el) => (
          <View key={el.id} style={styles.smallCardWrapper}>
            <TouchableOpacity
              style={[styles.circleCard, { backgroundColor: el.colorHex + "18", borderColor: el.colorHex + "40" }]}
              onPress={() => router.push(`/element/${el.id}`)}
              activeOpacity={0.8}
            >
              <Text style={[styles.circleSymbol, { color: el.colorHex }]}>{el.symbol}</Text>
            </TouchableOpacity>
            <Text style={[styles.circleName, { color: colors.foreground }]} numberOfLines={1}>{el.name}</Text>
            {el.globalRank === 1 && (
              <View style={[styles.rankBadge, { backgroundColor: "#F9A825" }]}>
                <Text style={styles.rankText}>🏆 #1</Text>
              </View>
            )}
          </View>
        ))}
        <View style={styles.smallCardWrapper}>
          <TouchableOpacity
            style={[styles.circleCard, { backgroundColor: colors.muted, borderColor: colors.border }]}
            onPress={() => router.push("/(tabs)/elements")}
            activeOpacity={0.8}
          >
            <Feather name="grid" size={24} color={colors.mutedForeground} />
          </TouchableOpacity>
          <Text style={[styles.circleName, { color: colors.mutedForeground }]}>Ver todos</Text>
        </View>
      </ScrollView>

      {/* Mercado Hoje */}
      <SectionHeader
        title="Mercado Hoje"
        onSeeAll={() => router.push("/(tabs)/market")}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        style={{ marginBottom: 24 }}
      >
        {INVESTMENTS.filter((i) => i.currentPrice > 0).map((inv) => (
          <InvestmentCard
            key={inv.id}
            investment={inv}
            onPress={() => router.push(`/investment/${inv.id}`)}
            compact
          />
        ))}
      </ScrollView>

      {/* Últimas Notícias */}
      <SectionHeader
        title="Últimas Notícias"
        onSeeAll={() => router.push("/news")}
      />
      {NEWS.slice(0, 4).map((news) => (
        <NewsCard
          key={news.id}
          news={news}
          onPress={() => router.push(`/news?id=${news.id}`)}
          compact
        />
      ))}

      {/* CTA Banner IA */}
      <TouchableOpacity
        style={[styles.aiCta, { backgroundColor: colors.primary }]}
        onPress={() => router.push("/(tabs)/ai")}
        activeOpacity={0.85}
      >
        <View style={styles.aiCtaDecor} />
        <View>
          <Text style={styles.aiCtaTitle}>Assistente IA</Text>
          <Text style={styles.aiCtaSubtitle}>Pergunte sobre qualquer elemento ou investimento</Text>
        </View>
        <Feather name="cpu" size={28} color="rgba(255,255,255,0.6)" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {},
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  appName: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  tagline: { fontSize: 12, fontFamily: "Inter_400Regular" },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  horizontalList: { paddingHorizontal: 16, gap: 10 },
  smallCardWrapper: { alignItems: "center", width: 72, gap: 6 },
  circleCard: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  circleSymbol: { fontSize: 22, fontFamily: "Poppins_700Bold" },
  circleName: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  rankBadge: { borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
  rankText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#1A1A1A" },
  aiCta: {
    marginHorizontal: 16,
    marginTop: 4,
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  aiCtaDecor: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -30,
    right: 60,
  },
  aiCtaTitle: { color: "#FFFFFF", fontSize: 17, fontFamily: "Poppins_700Bold", marginBottom: 3 },
  aiCtaSubtitle: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_400Regular" },
});
