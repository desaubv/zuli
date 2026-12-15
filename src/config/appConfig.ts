import type { FontScaleKey } from "theme/fontScale";
import type { ThemeName } from "theme/themes";

export interface AppConfig {
    theme: ThemeName;
    fontSize?: FontScaleKey;
    tasks: {
        notifyBefore: number;
    };
}

export const DEFAULT_CONFIG: AppConfig = {
    theme: "light",
    tasks: {
        notifyBefore: 0,
    },
};

export const CONFIG_KEY = "@zuli:app-config";
