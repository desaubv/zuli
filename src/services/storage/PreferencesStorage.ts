
import Storage from "expo-sqlite/kv-store";

import {
    DEFAULT_PREFERENCES,
    type AppPreferences,
} from "config/preferences";

const PREF_KEY = "preferences";

class PreferencesStorage {
    /**
     * Obtener las preferencias.
     * Si no existen, devuelve los valores predeterminados.
     */
    static getConfig(): AppPreferences {
        try {
            const stored = Storage.getItemSync(PREF_KEY);

            if (!stored) {
                return { ...DEFAULT_PREFERENCES };
            }

            const parsed = JSON.parse(stored) as Partial<AppPreferences>;

            return {
                ...DEFAULT_PREFERENCES,
                ...parsed,
            };
        } catch (error) {
            console.error("Error al leer las preferencias:", error);

            return { ...DEFAULT_PREFERENCES };
        }
    }

    /**
     * Actualizar las preferencias.
     * Combina los valores actuales con los nuevos.
     */
    static setConfig(config: Partial<AppPreferences>): AppPreferences {
        const current = this.getConfig();

        const updated: AppPreferences = {
            ...current,
            ...config,
        };

        Storage.setItemSync(PREF_KEY, JSON.stringify(updated));

        return updated;
    }

    /**
     * Restablecer las preferencias predeterminadas.
     */
    static resetConfig(): AppPreferences {
        Storage.removeItemSync(PREF_KEY);

        return { ...DEFAULT_PREFERENCES };
    }
}

export default PreferencesStorage;
