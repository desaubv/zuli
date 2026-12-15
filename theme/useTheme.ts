import { useThemeContext, type ThemeContextValue } from "./themeProvider";

export function useTheme(): ThemeContextValue {
    return useThemeContext();
}
