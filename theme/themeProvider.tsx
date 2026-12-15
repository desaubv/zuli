import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import { themes, type Theme, type ThemeName } from "./themes";
import {
    FONT_SCALES,
    getFontScale,
    getFontSize as calculateFontSize,
    type FontScaleKey,
} from "./fontScale";
import PreferencesStorage from "storage/PreferencesStorage";


export interface ThemeContextValue {
    theme: Theme;
    themeName: ThemeName;
    setTheme: (name: ThemeName) => Promise<void>;
    fontSize: FontScaleKey;
    setFontSize: (size: FontScaleKey) => Promise<void>;
    fontScale: number;
    getFontSize: (baseSize: number) => number;
    isConfigLoaded: boolean;
}

export interface ThemeProviderProps {
    children: ReactNode;
    initialTheme?: ThemeName;
    initialFontSize?: FontScaleKey;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
    children,
    initialTheme = "light",
    initialFontSize = "normal",
}: ThemeProviderProps) {
    const [themeName, setThemeName] = useState<ThemeName>(initialTheme);
    const [fontSize, setFontSizeState] = useState<FontScaleKey>(initialFontSize);
    const [isConfigLoaded, setIsConfigLoaded] = useState(false);

    useEffect(() => {
        let mounted = true;

        async function loadConfig() {
            const config = PreferencesStorage.getConfig();

            if (!mounted) return;

            if (config.theme && themes[config.theme]) {
                setThemeName(config.theme);
            }

            if (config.fontSize && config.fontSize in FONT_SCALES) {
                setFontSizeState(config.fontSize);
            }

            setIsConfigLoaded(true);
        }

        loadConfig().catch((error: unknown) => {
            console.error("Error al cargar la configuración:", error);

            if (mounted) {
                setIsConfigLoaded(true);
            }
        });

        return () => {
            mounted = false;
        };
    }, []);

    const theme = themes[themeName];
    const fontScale = getFontScale(fontSize);

    async function setTheme(name: ThemeName): Promise<void> {
        if (!themes[name]) {
            throw new Error(`Theme "${name}" does not exist`);
        }

        setThemeName(name);
        PreferencesStorage.setConfig({
            theme: name,
        });
    }

    async function setFontSize(size: FontScaleKey): Promise<void> {
        if (!(size in FONT_SCALES)) {
            throw new Error(`Font size "${size}" does not exist`);
        }

        setFontSizeState(size);
        PreferencesStorage.setConfig({
            fontSize: size,
        });
    }

    function getScaledFontSize(baseSize: number): number {
        return calculateFontSize(baseSize, fontSize);
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                themeName,
                setTheme,
                fontSize,
                setFontSize,
                fontScale,
                getFontSize: getScaledFontSize,
                isConfigLoaded,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useThemeContext(): ThemeContextValue {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useThemeContext must be used inside ThemeProvider"
        );
    }

    return context;
}
