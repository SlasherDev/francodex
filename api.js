import { useState } from "react";

// config/api.js
const BASE_TYRADEX_URL =
  process.env.EXPO_PUBLIC_TYRADEX_API_URL || 'https://tyradex.app/api/v1';

const BASE_POKEAPI_URL =
  process.env.EXPO_PUBLIC_POKEAPI_URL || 'https://pokeapi.co/api/v2';

export const API_URLS = {
  tyradex: {
    base: BASE_TYRADEX_URL,
    allPokemons: `${BASE_TYRADEX_URL}/pokemon`,
    pokemonById: (id) => `${BASE_TYRADEX_URL}/pokemon/${id}`,
    types: `${BASE_TYRADEX_URL}/types`,
    generation: `${BASE_TYRADEX_URL}/gen`,
    pokemonByRegion: (id, region) => `${BASE_TYRADEX_URL}/pokemon/${id}/${region}`,
  },
  pokeapi: {
    base: BASE_POKEAPI_URL,
    abilityList: `${BASE_POKEAPI_URL}/ability?limit=400`,
    abilityById: (id) => `${BASE_POKEAPI_URL}/ability/${id}`,
    eggGroupList: `${BASE_POKEAPI_URL}/egg-group`,
    eggGroupById: (id) => `${BASE_POKEAPI_URL}/egg-group/${id}`,
  },
  // Exemple pour une future API perso ou auth :
  // backend: {
  //   base: process.env.EXPO_PUBLIC_API_URL || 'https://api.example.com',
  // },
};