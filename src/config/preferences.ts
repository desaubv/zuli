import type { FontScaleKey } from "theme/fontScale";
import type { ThemeName } from "theme/themes";

export interface AppPreferences {
    theme: ThemeName;
    fontSize?: FontScaleKey;
    tasks: {
        notifyBefore: number;
    };
}

export const DEFAULT_PREFERENCES: AppPreferences = {
    theme: "light",
    tasks: {
        notifyBefore: 0,
    },
};