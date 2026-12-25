import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Plant } from './types';

const KEY = 'plants';

export async function loadPlants(): Promise<Plant[]> {
  const saved = await AsyncStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : [];
}

export async function savePlants(plants: Plant[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(plants));
}
