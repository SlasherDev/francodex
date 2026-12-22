import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useTheme } from '../../ThemeContext';
import { useEffect, useRef, useState } from 'react';
import RandomButton from '../componants/buttons/randomButton';
import { API_URLS } from '../../api';

function shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function pickRandomPokemons(source, count) {
    const targetCount = Math.min(count, source.length);
    const chosenIndices = new Set();

    while (chosenIndices.size < targetCount) {
        const randomIndex = Math.floor(Math.random() * source.length);
        chosenIndices.add(randomIndex);
    }

    return Array.from(chosenIndices).map((index) => source[index]);
}

async function prefetchPokemonImages(pokemonList) {
    const urls = new Set();

    for (const poke of pokemonList) {
        if (poke?.sprites?.regular) {
            urls.add(poke.sprites.regular);
        }
        if (Array.isArray(poke?.types)) {
            for (const type of poke.types) {
                if (type?.image) {
                    urls.add(type.image);
                }
            }
        }
    }

    await Promise.allSettled(
        Array.from(urls).map((uri) => Image.prefetch(uri))
    );
}

export default function Randomizer() {
    const { currentColors } = useTheme();

    const [pokemons, setPokemons] = useState([]);
    const [selectedPokemon, setSelectedPokemon] = useState(null);
    const [isRandomizing, setIsRandomizing] = useState(false);

    const timeoutsRef = useRef([]);

    const clearRouletteTimeouts = () => {
        timeoutsRef.current.forEach(clearTimeout);
        timeoutsRef.current = [];
    };

    useEffect(() => {
        fetch(API_URLS.tyradex.allPokemons)
            .then((res) => res.json())
            .then((data) => {
                data.shift();
                setPokemons(data);
            })
            .catch(console.error);

        return () => {
            clearRouletteTimeouts();
        };
    }, []);

    const handleRandomize = async () => {
        if (isRandomizing || pokemons.length === 0) return;

        clearRouletteTimeouts();
        setIsRandomizing(true);

        // 1. Choisir aléatoirement 5 Pokémon
        const picked = pickRandomPokemons(pokemons, 5);

        // 2. Shuffle le tableau
        const shuffled = shuffleArray(picked);

        // 3. Précharger les images avant de lancer la roulette
        await prefetchPokemonImages(shuffled);

        // 4. Lancer la roulette sur les 5 Pokémon
        const stepDelay = 200; // Garde 500 comme avant, ou baisse à 300-350 pour plus de dynamisme
        shuffled.forEach((poke, index) => {
            const timeoutId = setTimeout(() => {
                setSelectedPokemon(poke);

                if (index === shuffled.length - 1) {
                    setIsRandomizing(false);
                }
            }, (index + 1) * stepDelay);

            timeoutsRef.current.push(timeoutId);
        });
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: currentColors.background }}>
            <View style={{ padding: 20 }}>
                <RandomButton
                    onPress={handleRandomize}
                    disabled={isRandomizing}
                />

                {selectedPokemon && (
                    <Link
                        asChild
                        href={{ pathname: 'details', params: { id: selectedPokemon.pokedex_id } }}
                    >
                        <Pressable
                            disabled={isRandomizing}
                            style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 20 }}
                        >
                            <View
                                style={{
                                    width: '100%',
                                    alignItems: 'center',
                                    borderWidth: 3,
                                    borderColor: '#cacaca',
                                    padding: 20,
                                    borderRadius: 10,
                                    gap: 15,
                                }}
                            >
                                <Text style={{ color: currentColors.text, fontSize: 30, fontWeight: 'bold' }}>
                                    {selectedPokemon.name?.fr}
                                </Text>
                                <Image
                                    source={{ uri: selectedPokemon.sprites?.regular }}
                                    style={{ width: 300, height: 300 }}
                                />
                                <View style={{ gap: 15, flexDirection: 'row', marginTop: 10 }}>
                                    {selectedPokemon.types?.map((type, index) => (
                                        <View key={index} style={{ gap: 10, alignItems: 'center' }}>
                                            <Image
                                                source={{ uri: type.image }}
                                                style={{ width: 50, height: 50, borderRadius: 25 }}
                                            />
                                            <Text style={{ color: currentColors.text }}>
                                                {type.name}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </Pressable>
                    </Link>
                )}
            </View>
        </ScrollView>
    );
}