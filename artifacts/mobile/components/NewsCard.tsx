import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { MarketNews } from "@/types";

interface NewsCardProps {
  news: MarketNews;
  onPress: () => void;
  compact?: boolean;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `há ${mins}min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `há ${hrs}h`;
  return `há ${Math.floor(hrs / 24)}d`;
}

export function NewsCard({ news, onPress, compact }: NewsCardProps) {
  const colors = useColors();

  if (compact) {
    return (
      <TouchableOpacity
        style={[styles.compact, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={[styles.sourceRow]}>
          <Text style={[styles.source, { color: colors.mutedForeground }]}>{news.source}</Text>
          <Text style={[styles.time, { color: colors.mutedForeground }]}>{timeAgo(news.publishedAt)}</Text>
        </View>
        <Text style={[styles.compactTitle, { color: colors.foreground }]} numberOfLines={2}>
          {news.title}
        </Text>
        {news.relatedElements.length > 0 && (
          <View style={[styles.chip, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.chipText, { color: colors.primary }]}>
              {news.relatedElements[0]}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
      testID={`news-card-${news.id}`}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + "15" }]}>
          <Feather name="file-text" size={20} color={colors.primary} />
        </View>
        <View style={styles.meta}>
          <Text style={[styles.source, { color: colors.primary }]}>{news.source}</Text>
          <Text style={[styles.time, { color: colors.mutedForeground }]}>{timeAgo(news.publishedAt)}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={3}>
        {news.title}
      </Text>
      <Text style={[styles.summary, { color: colors.mutedForeground }]} numberOfLines={2}>
        {news.summary}
      </Text>
      <View style={styles.tags}>
        {news.relatedElements.slice(0, 2).map((el) => (
          <View key={el} style={[styles.chip, { backgroundColor: colors.primary + "15" }]}>
            <Text style={[styles.chipText, { color: colors.primary }]}>{el}</Text>
          </View>
        ))}
        {news.tags.slice(0, 2).map((t) => (
          <View key={t} style={[styles.chip, { backgroundColor: colors.muted }]}>
            <Text style={[styles.chipText, { color: colors.mutedForeground }]}>{t}</Text>
          </View>
        ))}
      </View>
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
  header: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 10 },
  iconContainer: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  meta: { flex: 1 },
  source: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  time: { fontSize: 11, fontFamily: "Inter_400Regular" },
  title: { fontSize: 14, fontFamily: "Inter_600SemiBold", lineHeight: 20, marginBottom: 6 },
  summary: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 10 },
  tags: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  chip: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  chipText: { fontSize: 10, fontFamily: "Inter_500Medium" },
  compact: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  sourceRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  compactTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", lineHeight: 18, marginBottom: 6 },
});
