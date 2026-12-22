import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View, ActivityIndicator } from "react-native";
import { Entypo, Ionicons } from "@expo/vector-icons";
import { sanitizeString } from "../../utils";
import { useTheme } from "../../ThemeContext";
import { API_URLS } from "../../api";

const collator = new Intl.Collator("fr");
const CONCURRENCY = 10;

async function mapWithConcurrency(items, limit, worker) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const results = [];
  let index = 0;

  async function runner() {
    while (index < items.length) {
      const currentIndex = index;
      index += 1;
      results[currentIndex] = await worker(items[currentIndex], currentIndex);
    }
  }

  const workersCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workersCount }, () => runner()));
  return results;
}

export default function Talents() {
  const { currentColors } = useTheme();
  const [talents, setTalents] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    const loadTalents = async () => {
      try {
        const listUrl = API_URLS.pokeapi.abilityList;
        const res = await fetch(listUrl, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const { results = [] } = await res.json();

        const localized = await mapWithConcurrency(results, CONCURRENCY, async (talent) => {
          try {
            const detailRes = await fetch(talent.url, { signal: controller.signal });
            if (!detailRes.ok) throw new Error(`HTTP ${detailRes.status}`);
            const details = await detailRes.json();
            const fr = details.names?.find((n) => n.language?.name === "fr")?.name;
            const displayName = fr ?? talent.name;
            return {
              ...talent,
              displayName,
              searchKey: sanitizeString(displayName),
            };
          } catch {
            return {
              ...talent,
              displayName: talent.name,
              searchKey: sanitizeString(talent.name),
            };
          }
        });

        localized.sort((a, b) => collator.compare(a.displayName, b.displayName));
        if (!controller.signal.aborted) {
          setTalents(localized);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadTalents();
    return () => controller.abort();
  }, []);

  const filteredTalents = useMemo(() => {
    const needle = sanitizeString(input);
    if (!needle) return talents;
    return talents.filter((item) => item.searchKey.includes(needle));
  }, [talents, input]);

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
      <View style={{ flexDirection: "row", alignItems: "center", margin: 5, gap: 5, padding: 3, borderColor: "#CACACA", borderWidth: 2, borderRadius: 10 }}>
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

      {loading && talents.length === 0 ? (
        <ActivityIndicator style={{ marginTop: 24 }} color={currentColors.text} />
      ) : (
        <FlatList
          data={filteredTalents}
          keyExtractor={(item) => item.name}
          contentContainerStyle={{ gap: 10, paddingBottom: 50 }}
          renderItem={renderItem}
          removeClippedSubviews
        />
      )}
    </View>
  );
}
