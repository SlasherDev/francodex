import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View, ActivityIndicator } from "react-native";
import { Entypo, Ionicons } from "@expo/vector-icons";
import { sanitizeString } from "../../utils";
import { useTheme } from "../../ThemeContext";
import { API_URLS } from "../../api";

const collator = new Intl.Collator("fr");

export default function Eggs() {
  const { currentColors } = useTheme();
  const [eggGroups, setEggGroups] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadEggGroups = async () => {
      try {
        const response = await fetch(API_URLS.pokeapi.eggGroupList, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { results = [] } = await response.json();

        const localized = await Promise.all(
          results.map(async (group) => {
            try {
              const detailsResponse = await fetch(group.url, {
                signal: controller.signal,
              });
              if (!detailsResponse.ok) throw new Error(`HTTP ${detailsResponse.status}`);
              const details = await detailsResponse.json();
              const frenchName = details.names?.find(
                (name) => name.language?.name === "fr"
              )?.name;
              const displayName = frenchName ?? group.name;

              return {
                ...group,
                displayName,
                searchKey: sanitizeString(displayName),
              };
            } catch (error) {
              if (!controller.signal.aborted) {
                console.error(`Failed to load French name for ${group.name}`, error);
              }
              return {
                ...group,
                displayName: group.name,
                searchKey: sanitizeString(group.name),
              };
            }
          })
        );

        localized.sort((a, b) => collator.compare(a.displayName, b.displayName));
        if (!controller.signal.aborted) {
          setEggGroups(localized);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEggGroups();
    return () => controller.abort();
  }, []);

  const filteredEggGroups = useMemo(() => {
    const needle = sanitizeString(input);
    if (!needle) return eggGroups;
    return eggGroups.filter((group) => group.searchKey.includes(needle));
  }, [eggGroups, input]);

  const renderItem = useCallback(
    ({ item }) => (
      <View style={{ flex: 1 }}>
        <Pressable
          style={{
            flex: 1,
            padding: 5,
            marginHorizontal: 5,
            borderColor: "#CACACA",
            borderWidth: 2,
            borderRadius: 10,
          }}
        >
          <Text style={{ textAlign: "center", fontSize: 20, color: currentColors.text }}>
            {item.displayName}
          </Text>
        </Pressable>
      </View>
    ),
    [currentColors.text]
  );

  return (
    <View style={{ flex: 1, backgroundColor: currentColors.background }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          margin: 5,
          gap: 5,
          padding: 3,
          borderColor: "#CACACA",
          borderWidth: 2,
          borderRadius: 10,
        }}
      >
        <Ionicons name="search" color={currentColors.text} size={18} />
        <TextInput
          value={input}
          color={currentColors.text}
          selectionColor={currentColors.text}
          style={{ flex: 1 }}
          onChangeText={setInput}
        />
        {Boolean(input) && (
          <Entypo name="cross" color={currentColors.text} size={25} onPress={() => setInput("")} />
        )}
      </View>

      {loading && eggGroups.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 24 }} color={currentColors.text} />
      ) : (
        <FlatList
          data={filteredEggGroups}
          keyExtractor={(item) => item.name}
          contentContainerStyle={{ gap: 10, paddingBottom: 50 }}
          renderItem={renderItem}
          removeClippedSubviews
        />
      )}
    </View>
  );
}
