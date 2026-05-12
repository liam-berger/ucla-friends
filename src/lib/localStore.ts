import AsyncStorage from "@react-native-async-storage/async-storage";

const memoryStorage = new Map<string, string>();

function getBrowserStorage(): Storage | null {
  try {
    return typeof globalThis.localStorage === "undefined" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}

async function tryNativeStorage<T>(operation: () => Promise<T>): Promise<T | null> {
  try {
    return await operation();
  } catch {
    return null;
  }
}

export async function getLocalValue(key: string): Promise<string | null> {
  const nativeValue = await tryNativeStorage(() => AsyncStorage.getItem(key));
  if (nativeValue !== null) return nativeValue;

  const browserStorage = getBrowserStorage();
  const browserValue = browserStorage?.getItem(key) ?? null;
  return browserValue ?? memoryStorage.get(key) ?? null;
}

export async function setLocalValue(key: string, value: string): Promise<void> {
  memoryStorage.set(key, value);
  getBrowserStorage()?.setItem(key, value);
  await tryNativeStorage(() => AsyncStorage.setItem(key, value));
}

export async function getLocalJson<T>(key: string, fallback: T): Promise<T> {
  const value = await getLocalValue(key);
  if (!value) return fallback;

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export async function setLocalJson<T>(key: string, value: T): Promise<void> {
  await setLocalValue(key, JSON.stringify(value));
}
