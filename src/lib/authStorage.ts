import AsyncStorage from "@react-native-async-storage/async-storage";

type SupabaseAuthStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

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

export const authStorage: SupabaseAuthStorage = {
  async getItem(key) {
    const nativeValue = await tryNativeStorage(() => AsyncStorage.getItem(key));
    if (nativeValue !== null) return nativeValue;

    const browserStorage = getBrowserStorage();
    const browserValue = browserStorage?.getItem(key) ?? null;
    return browserValue ?? memoryStorage.get(key) ?? null;
  },
  async setItem(key, value) {
    memoryStorage.set(key, value);
    getBrowserStorage()?.setItem(key, value);
    await tryNativeStorage(() => AsyncStorage.setItem(key, value));
  },
  async removeItem(key) {
    memoryStorage.delete(key);
    getBrowserStorage()?.removeItem(key);
    await tryNativeStorage(() => AsyncStorage.removeItem(key));
  }
};
