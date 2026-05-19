import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ElementCard } from "@/components/ElementCard";
import { FilterChipRow } from "@/components/FilterChipRow";
import { ELEMENTS } from "@/data/elements";
import { useColors } from "@/hooks/useColors";
import { RareEarthElement } from "@/types";

const FILTERS = ["Todos", "Lantanídeo", "Estratégico"];

export default function ElementsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");

  const filtered = ELEMENTS.filter((el) => {
    const matchSearch =
      el.name.toLowerCase().includes(search.toLowerCase()) ||
      el.symbol.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "Todos" || el.category === filter;
    return matchSearch && matchFilter;
  });

  function renderItem({ item, index }: { item: RareEarthElement; index: number }) {
    return (
      <View style={[styles.cell, index % 2 === 0 ? { marginRight: 6 } : { marginLeft: 6 }]}>
        <ElementCard
          element={item}
          onPress={() => router.push(`/element/${item.id}`)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 12, backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Elementos</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {ELEMENTS.length} elementos disponíveis
        </Text>

        {/* Search */}
        <View style={[styles.searchBar, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Buscar por nome ou símbolo..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Feather
              name="x"
              size={16}
              color={colors.mutedForeground}
              onPress={() => setSearch("")}
            />
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={{ paddingTop: 12 }}>
        <FilterChipRow options={FILTERS} selected={filter} onSelect={setFilter} />
      </View>

      {/* Grid */}
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="search" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Nenhum elemento encontrado
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 26, fontFamily: "Poppins_700Bold", marginBottom: 2 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  grid: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 },
  cell: { flex: 1, marginBottom: 12 },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
