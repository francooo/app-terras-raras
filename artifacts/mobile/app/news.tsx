import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterChipRow } from "@/components/FilterChipRow";
import { NewsCard } from "@/components/NewsCard";
import { NEWS } from "@/data/news";
import { generateNewsSummary } from "@/services/groqService";
import { useColors } from "@/hooks/useColors";
import { MarketNews } from "@/types";

const ELEMENT_FILTERS = ["Todos", "Nióbio", "Lítio", "Neodímio", "Cobalto", "Cério"];

export default function NewsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [search, setSearch] = useState("");
  const [elementFilter, setElementFilter] = useState("Todos");
  const [selectedNews, setSelectedNews] = useState<MarketNews | null>(null);
  const [aiSummary, setAiSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  const filtered = NEWS.filter((n) => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.summary.toLowerCase().includes(search.toLowerCase());
    const matchFilter = elementFilter === "Todos" ||
      n.relatedElements.some((el) => el.includes(elementFilter));
    return matchSearch && matchFilter;
  });

  async function openNews(news: MarketNews) {
    setSelectedNews(news);
    setAiSummary("");
    setSummaryLoading(true);
    try {
      const summary = await generateNewsSummary(news.title);
      setAiSummary(summary);
    } catch {
      setAiSummary("Resumo não disponível. Abra a matéria completa para ler.");
    } finally {
      setSummaryLoading(false);
    }
  }

  function renderItem({ item }: { item: MarketNews }) {
    return <NewsCard news={item} onPress={() => openNews(item)} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 12, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Notícias</Text>
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar notícias..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={{ paddingTop: 12 }}>
        <FilterChipRow options={ELEMENT_FILTERS} selected={elementFilter} onSelect={setElementFilter} />
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Nenhuma notícia encontrada</Text>
          </View>
        }
      />

      {/* News Detail Modal */}
      <Modal
        visible={!!selectedNews}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedNews(null)}
      >
        {selectedNews && (
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={() => setSelectedNews(null)}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.modalHeaderTitle, { color: colors.foreground }]}>Notícia</Text>
              <TouchableOpacity
                onPress={() => WebBrowser.openBrowserAsync(selectedNews.url)}
              >
                <Feather name="external-link" size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1, padding: 16 }}>
              <View style={[styles.sourceBadge, { backgroundColor: colors.primary + "15" }]}>
                <Text style={[styles.sourceText, { color: colors.primary }]}>{selectedNews.source}</Text>
              </View>
              <Text style={[styles.newsTitle, { color: colors.foreground }]}>{selectedNews.title}</Text>
              <Text style={[styles.newsSummary, { color: colors.mutedForeground }]}>{selectedNews.summary}</Text>

              {/* AI Summary */}
              <View style={[styles.aiSummaryBox, { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" }]}>
                <View style={styles.aiSummaryHeader}>
                  <View style={[styles.aiDot, { backgroundColor: colors.primary }]}>
                    <Feather name="cpu" size={11} color="#FFF" />
                  </View>
                  <Text style={[styles.aiSummaryLabel, { color: colors.primary }]}>Resumo da IA</Text>
                </View>
                {summaryLoading ? (
                  <ActivityIndicator color={colors.primary} size="small" style={{ marginTop: 8 }} />
                ) : (
                  <Text style={[styles.aiSummaryText, { color: colors.foreground }]}>{aiSummary}</Text>
                )}
              </View>

              {selectedNews.relatedElements.length > 0 && (
                <View style={styles.tagsRow}>
                  {selectedNews.relatedElements.map((el) => (
                    <View key={el} style={[styles.tagChip, { backgroundColor: colors.primary + "15" }]}>
                      <Text style={[styles.tagText, { color: colors.primary }]}>{el}</Text>
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={[styles.readBtn, { backgroundColor: colors.primary }]}
                onPress={() => WebBrowser.openBrowserAsync(selectedNews.url)}
              >
                <Feather name="external-link" size={16} color="#FFF" />
                <Text style={styles.readBtnText}>Ler matéria completa</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 26, fontFamily: "Poppins_700Bold", marginBottom: 12 },
  searchBar: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  modal: { flex: 1 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderBottomWidth: 1 },
  modalHeaderTitle: { fontSize: 15, fontFamily: "Poppins_700Bold" },
  sourceBadge: { alignSelf: "flex-start", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  sourceText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  newsTitle: { fontSize: 18, fontFamily: "Poppins_700Bold", lineHeight: 26, marginBottom: 10 },
  newsSummary: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22, marginBottom: 16 },
  aiSummaryBox: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 16 },
  aiSummaryHeader: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  aiDot: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  aiSummaryLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  aiSummaryText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 20 },
  tagChip: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  readBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, padding: 16 },
  readBtnText: { color: "#FFF", fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
