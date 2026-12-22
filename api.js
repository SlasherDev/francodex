// config/api.js
const BASE_TYRADEX_URL =
  process.env.EXPO_PUBLIC_TYRADEX_API_URL || 'https://tyradex.app/api/v1';

export const API_URLS = {
  tyradex: {
    base: BASE_TYRADEX_URL,
    allPokemons: `${BASE_TYRADEX_URL}/pokemon`,
    pokemonById: (id) => `${BASE_TYRADEX_URL}/pokemon/${id}`,
    types: `${BASE_TYRADEX_URL}/types`, 
    generation: `${BASE_TYRADEX_URL}/gen`,
    pokemonByRegion: (id, region) => `${BASE_TYRADEX_URL}/pokemon/${id}/${region}`,
  },
  // Exemple pour une future API perso ou auth :
  // backend: {
  //   base: process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com',
  // },
};