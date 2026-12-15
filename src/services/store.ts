import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";

class StoreClass {
    readonly name: string;

    constructor(name: string) {
        if (!name || typeof name !== "string") {
            throw new Error("Store name is required");
        }

        this.name = name;
    }

    async set(key: string, value: string): Promise<void> {
        const storageKey = this._keyConstructor(key);

        if (typeof value !== "string") {
            throw new TypeError("Store value must be a string");
        }

        if (isWeb) {
            localStorage.setItem(storageKey, value);
            return;
        }

        await SecureStore.setItemAsync(storageKey, value);
    }

    async get(key: string): Promise<string | null> {
        const storageKey = this._keyConstructor(key);

        if (isWeb) {
            return localStorage.getItem(storageKey);
        }

        return await SecureStore.getItemAsync(storageKey);
    }

    async remove(key: string): Promise<void> {
        const storageKey = this._keyConstructor(key);

        if (isWeb) {
            localStorage.removeItem(storageKey);
            return;
        }

        await SecureStore.deleteItemAsync(storageKey);
    }

    async has(key: string): Promise<boolean> {
        const value = await this.get(key);
        return value !== null;
    }

    private _keyConstructor(key: string): string {
        if (!key || typeof key !== "string") {
            throw new TypeError("Store key must be a non-empty string");
        }

        return `${this.name}-${key}`;
    }
}

export type StoreInstance = StoreClass;

export default function Store(name: string): StoreClass {
    return new StoreClass(name);
}
