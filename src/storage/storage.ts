import AsyncStorage from "@react-native-async-storage/async-storage";
import { Result, SaveResult } from "../data/results";

export async function getJSON<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    try{
        return JSON.parse(raw) as T;
    } catch {
        await AsyncStorage.removeItem(key);
        return null;
    }
}

export async function setJSON(key: string, value: unknown): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function saveQuizResult(newResult: SaveResult): Promise<void> {
  const existing = await getJSON<SaveResult[]>('quiz.results') || [];
  existing.push(newResult);
  await setJSON('quiz.results', existing);
}

export async function getAllQuizResults(): Promise<Result[]> {
  return await getJSON<Result[]>('quiz.results') || [];
}