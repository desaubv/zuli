export interface ThemeFonts {
    thin: string;
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
    extrabold: string;
    mono: string;
    monoBold: string;
    code: string;
}

export type ThemeFontKey = keyof ThemeFonts;

export interface Theme {
    name: ThemeName;
    text: {
        smallSize: number;
        baseSize: number;
        subheadingSize: number;
        subtitleSize: number;
        headingSize: number;
        big: number;
        fonts: ThemeFonts;
    };
    thicknesses: {
        none: number;
        xs: number;
        sm: number;
        md: number;
        lg: number;
    };
    spacing: {
        xs: number;
        sm: number;
        md: number;
        lg: number;
        xl: number;
    };
    size: {
        xs: string;
        sm: string;
        md: string;
        lg: string;
        xl: string;
        all: string;
    };
    radius: {
        sm: number;
        md: number;
        lg: number;
        full: number;
    };
    colors: {
        background: string;
        surface: string;
        surfaceSecondary: string;
        primary: string;
        secondary: string;
        accent: string;
        text: {
            heading: string;
            text: string;
            secondary: string;
            button: string;
            ghost: string;
            disabled: string;
            inverse: string;
        };
        border: string;
        modal: {
            success: string;
            successBackground: string;
            warning: string;
            warningBackground: string;
            warningText: string;
            error: string;
            errorBackground: string;
            info: string;
            infoBackground: string;
        };
        error: string;
        focus: string;
        overlay: string;
        shadow: string;
    };
}

export type ThemeName = "light" | "dark";

const baseTheme: Omit<Theme, "name"> = {
    text: {
        smallSize: 12,
        baseSize: 16,
        subheadingSize: 18,
        subtitleSize: 18,
        headingSize: 24,
        big: 30,

        fonts: {
            thin: "Outfil-Thin",
            regular: "Outfil-Regular",
            medium: "Outfil-Medium",
            semibold: "Outfil-SemiBold",
            bold: "Outfil-Bold",
            extrabold: "Outfil-ExtraBold",

            mono: "DM-Mono",
            monoBold: "DM-Mono-Bold",

            code: "Google-Sans-Code",
        },
    },

    thicknesses: {
        none: 0,
        xs: 1.5,
        sm: 2,
        md: 2.5,
        lg: 3,
    },

    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
    },

    size: {
        xs: "20%",
        sm: "25%",
        md: "50%",
        lg: "70%",
        xl: "85%",
        all: "90%",
    },

    radius: {
        sm: 6,
        md: 12,
        lg: 24,
        full: 100,
    },

    colors: {
        background: "#ffffff",
        surface: "#e2e8f0",
        surfaceSecondary: "#edf2f8",

        primary: "#0F766E",
        secondary: "#14B8A6",
        accent: "#22C55E",

        text: {
            heading: "#0F766E",
            text: "#0F172A",
            secondary: "#555555",
            button: "#f3f6fd",
            ghost: "#b9b4b4",
            disabled: "#9CA3AF",
            inverse: "#FFFFFF",
        },

        border: "#D8E1EA",

        modal: {
            success: "#6ac668",
            successBackground: "#EAF8E9",

            warning: "#dbec5e",
            warningBackground: "#F9FCE5",
            warningText: "#59620A",

            error: "#ec5e5e",
            errorBackground: "#FDECEC",

            info: "#549df1",
            infoBackground: "#EAF3FE",
        },
        error: "#ec5e5e",

        focus: "#087E8B",
        overlay: "#00000066",
        shadow: "#152D3B",
    },
};

export const themes: Record<ThemeName, Theme> = {
    light: {
        name: "light",
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
        },
    },

    dark: {
        name: "dark",
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            background: "#202b32",
            surface: "#131d27",
            text: {
                ...baseTheme.colors.text,
                text: "#F0FDF4",
                secondary: "#b7b7b7",
                button: "#f3f6fd",
                ghost: "#b9b4b4",
                disabled: "#9CA3AF",
                inverse: "#FFFFFF",
            },
        },
    },
};
