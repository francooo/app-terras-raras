import React, { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 32;

interface BannerItem {
  title: string;
  subtitle: string;
  accent: string;
}

const BANNERS: BannerItem[] = [
  {
    title: "Brasil — 2º Maior Reserva",
    subtitle: "21 milhões de toneladas de terras raras estimadas no país",
    accent: "#1B5E20",
  },
  {
    title: "Nióbio: 98% do Mundo",
    subtitle: "Brasil domina as reservas globais do mineral do futuro",
    accent: "#2E7D32",
  },
  {
    title: "Lítio & EV: Oportunidade",
    subtitle: "Demanda por lítio cresce 500% até 2040 com veículos elétricos",
    accent: "#1565C0",
  },
];

export function BannerCarousel() {
  const colors = useColors();
  const [active, setActive] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timer.current = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % BANNERS.length;
        scrollRef.current?.scrollTo({ x: next * CARD_WIDTH, animated: true });
        return next;
      });
    }, 4000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
          setActive(idx);
        }}
        style={{ width: CARD_WIDTH }}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH}
      >
        {BANNERS.map((banner, i) => (
          <View
            key={i}
            style={[styles.card, { backgroundColor: banner.accent, width: CARD_WIDTH }]}
          >
            <View style={styles.decorCircle} />
            <View style={styles.decorCircle2} />
            <Text style={styles.tag}>BRASIL</Text>
            <Text style={styles.title}>{banner.title}</Text>
            <Text style={styles.subtitle}>{banner.subtitle}</Text>
            <View style={[styles.accent, { backgroundColor: "#F9A825" }]} />
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {BANNERS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === active ? "#F9A825" : colors.mutedForeground + "60",
                width: i === active ? 20 : 6,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, marginBottom: 8 },
  card: {
    borderRadius: 18,
    padding: 22,
    overflow: "hidden",
    minHeight: 130,
    justifyContent: "flex-end",
  },
  decorCircle: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -40,
    right: -30,
  },
  decorCircle2: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.04)",
    bottom: -20,
    left: 20,
  },
  tag: { color: "#F9A825", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 2, marginBottom: 6 },
  title: { color: "#FFFFFF", fontSize: 20, fontFamily: "Poppins_700Bold", lineHeight: 26, marginBottom: 4 },
  subtitle: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  accent: { width: 40, height: 3, borderRadius: 2, marginTop: 12 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 12 },
  dot: { height: 6, borderRadius: 3 },
});
